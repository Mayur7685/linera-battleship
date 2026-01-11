#![cfg_attr(target_arch = "wasm32", no_main)]

mod state;

use std::sync::Arc;

use async_graphql::{ComplexObject, EmptySubscription, Object, Request, Response, Schema};
use linera_battleship::{
    Attack, BattleshipAbi, GameSession, GameStatus, Operation, Ship, ShipType,
};
use linera_sdk::{
    graphql::GraphQLMutationRoot,
    linera_base_types::{AccountOwner, WithServiceAbi},
    views::View,
    Service, ServiceRuntime,
};

use state::BattleshipState;

#[derive(Clone)]
pub struct BattleshipService {
    runtime: Arc<ServiceRuntime<BattleshipService>>,
    state: Arc<BattleshipState>,
}

linera_sdk::service!(BattleshipService);

impl WithServiceAbi for BattleshipService {
    type Abi = BattleshipAbi;
}

impl Service for BattleshipService {
    type Parameters = ();

    async fn new(runtime: ServiceRuntime<Self>) -> Self {
        let state = BattleshipState::load(runtime.root_view_storage_context())
            .await
            .expect("Failed to load state");
        BattleshipService {
            runtime: Arc::new(runtime),
            state: Arc::new(state),
        }
    }

    async fn handle_query(&self, request: Request) -> Response {
        let schema = Schema::build(
            QueryRoot {
                state: self.state.clone(),
            },
            Operation::mutation_root(self.runtime.clone()),
            EmptySubscription,
        )
        .data(self.runtime.clone())
        .finish();
        schema.execute(request).await
    }
}

struct QueryRoot {
    state: Arc<BattleshipState>,
}

#[Object]
impl QueryRoot {
    /// Get a game by ID
    async fn game(&self, game_id: String) -> Option<GameSession> {
        self.state
            .games
            .get(&game_id)
            .await
            .expect("Failed to read state")
    }

    /// Get all active games (waiting for players)
    async fn available_games(&self) -> Vec<GameSession> {
        let mut games = Vec::new();
        self.state
            .games
            .for_each_index_value(|_, game| {
                if game.status == GameStatus::WaitingForPlayer {
                    games.push(game.into_owned());
                }
                Ok(())
            })
            .await
            .expect("Failed to iterate games");
        games
    }

    /// Get player's active game
    async fn player_active_game(&self, player: AccountOwner) -> Option<GameSession> {
        let game_id = self
            .state
            .player_active_game
            .get(&player)
            .await
            .expect("Failed to read state")?;
        self.state
            .games
            .get(&game_id)
            .await
            .expect("Failed to read state")
    }

    /// Get player statistics
    async fn player_stats(&self, player: AccountOwner) -> PlayerStats {
        let wins = self
            .state
            .player_wins
            .get(&player)
            .await
            .expect("Failed to read state")
            .unwrap_or(0);
        let games_played = self
            .state
            .player_games
            .get(&player)
            .await
            .expect("Failed to read state")
            .unwrap_or(0);
        PlayerStats { wins, games_played }
    }

    /// Validate ship placement (without saving)
    async fn validate_ships(&self, ships: Vec<Ship>) -> ValidationResult {
        match linera_battleship::game::validate_ship_placement(&ships) {
            Ok(()) => ValidationResult {
                valid: true,
                error: None,
            },
            Err(e) => ValidationResult {
                valid: false,
                error: Some(e.to_string()),
            },
        }
    }

    /// Get the opponent's board view (hides ship positions, shows only attacks)
    async fn opponent_board_view(&self, game_id: String, player: AccountOwner) -> Option<BoardView> {
        let game = self
            .state
            .games
            .get(&game_id)
            .await
            .expect("Failed to read state")?;

        let opponent_board = if game.player1 == player {
            game.player2_board.as_ref()?
        } else if game.player2 == Some(player) {
            &game.player1_board
        } else {
            return None;
        };

        Some(BoardView {
            size: opponent_board.size,
            attacks: opponent_board.attacks.clone(),
            // Calculate sunk ships
            sunk_ships: opponent_board
                .ships
                .iter()
                .filter(|ship| ship.hits.iter().all(|&h| h))
                .map(|ship| SunkShip {
                    ship_type: ship.ship_type,
                    start_x: ship.start_x,
                    start_y: ship.start_y,
                    is_horizontal: ship.is_horizontal,
                })
                .collect(),
        })
    }
}

struct MutationRoot;

#[Object]
impl MutationRoot {
    /// Placeholder for mutations (operations are handled via contract)
    async fn placeholder(&self) -> bool {
        true
    }
}

#[derive(async_graphql::SimpleObject)]
struct PlayerStats {
    wins: u32,
    games_played: u32,
}

#[derive(async_graphql::SimpleObject)]
struct ValidationResult {
    valid: bool,
    error: Option<String>,
}

#[derive(async_graphql::SimpleObject)]
struct BoardView {
    size: u8,
    attacks: Vec<Attack>,
    sunk_ships: Vec<SunkShip>,
}

#[derive(async_graphql::SimpleObject)]
struct SunkShip {
    ship_type: ShipType,
    start_x: u8,
    start_y: u8,
    is_horizontal: bool,
}

/// Empty ComplexObject implementation for state
#[ComplexObject]
impl BattleshipState {}
