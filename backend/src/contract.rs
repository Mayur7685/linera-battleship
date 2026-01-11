#![cfg_attr(target_arch = "wasm32", no_main)]

mod state;

use async_graphql::ComplexObject;
use linera_battleship::{
    game::{all_ships_sunk, process_attack, validate_ship_placement, BOARD_SIZE},
    BattleshipAbi, Board, GameSession, GameStatus, Message, Operation, Ship,
};
use linera_sdk::{
    linera_base_types::{AccountOwner, WithContractAbi},
    views::{RootView, View},
    Contract, ContractRuntime,
};

use state::BattleshipState;

pub struct BattleshipContract {
    state: BattleshipState,
    runtime: ContractRuntime<Self>,
}

linera_sdk::contract!(BattleshipContract);

impl WithContractAbi for BattleshipContract {
    type Abi = BattleshipAbi;
}

impl Contract for BattleshipContract {
    type Message = Message;
    type Parameters = ();
    type InstantiationArgument = ();
    type EventValue = ();

    async fn load(runtime: ContractRuntime<Self>) -> Self {
        let state = BattleshipState::load(runtime.root_view_storage_context())
            .await
            .expect("Failed to load state");
        Self { state, runtime }
    }

    async fn instantiate(&mut self, _argument: Self::InstantiationArgument) {
        log::trace!("Instantiating Battleship application");
        self.runtime.application_parameters();
    }

    async fn execute_operation(&mut self, operation: Operation) {
        log::trace!("Handling operation {:?}", operation);
        let owner = self
            .runtime
            .authenticated_signer()
            .expect("Operation must be signed");

        match operation {
            Operation::CreateGame { game_id } => {
                self.create_game(game_id, owner).await;
            }
            Operation::JoinGame { game_id } => {
                self.join_game(game_id, owner).await;
            }
            Operation::PlaceShips { game_id, ships } => {
                self.place_ships(game_id, owner, ships).await;
            }
            Operation::Attack { game_id, x, y } => {
                self.attack(game_id, owner, x, y).await;
            }
            Operation::Forfeit { game_id } => {
                self.forfeit(game_id, owner).await;
            }
        }
    }

    async fn execute_message(&mut self, message: Message) {
        log::trace!("Handling message {:?}", message);
        match message {
            Message::GameCreated { game_id, creator } => {
                log::info!("Game {} created by {:?}", game_id, creator);
            }
            Message::PlayerJoined { game_id, player } => {
                log::info!("Player {:?} joined game {}", player, game_id);
            }
            Message::AttackResult {
                game_id,
                x,
                y,
                is_hit,
                attacker,
            } => {
                log::info!(
                    "Attack at ({}, {}) in game {} by {:?}: {}",
                    x,
                    y,
                    game_id,
                    attacker,
                    if is_hit { "HIT" } else { "MISS" }
                );
            }
            Message::GameCompleted { game_id, winner } => {
                log::info!("Game {} completed, winner: {:?}", game_id, winner);
            }
        }
    }

    async fn store(mut self) {
        self.state.save().await.expect("Failed to save state");
    }
}

impl BattleshipContract {
    async fn create_game(&mut self, game_id: String, creator: AccountOwner) {
        // Check player isn't already in a game
        if self
            .state
            .player_active_game
            .get(&creator)
            .await
            .expect("Failed to read state")
            .is_some()
        {
            panic!("Player already in an active game");
        }

        // Check game doesn't already exist
        if self
            .state
            .games
            .get(&game_id)
            .await
            .expect("Failed to read state")
            .is_some()
        {
            panic!("Game already exists");
        }

        let game = GameSession {
            game_id: game_id.clone(),
            player1: creator,
            player2: None,
            player1_board: Board {
                size: BOARD_SIZE,
                ships: Vec::new(),
                attacks: Vec::new(),
            },
            player2_board: None,
            current_turn: creator,
            status: GameStatus::WaitingForPlayer,
            winner: None,
            created_at: self.runtime.system_time(),
        };

        self.state
            .games
            .insert(&game_id, game)
            .expect("Failed to insert game");
        self.state
            .player_active_game
            .insert(&creator, game_id.clone())
            .expect("Failed to update player active game");
    }

    async fn join_game(&mut self, game_id: String, player: AccountOwner) {
        // Check player isn't already in a game
        if self
            .state
            .player_active_game
            .get(&player)
            .await
            .expect("Failed to read state")
            .is_some()
        {
            panic!("Player already in an active game");
        }

        let mut game = self
            .state
            .games
            .get(&game_id)
            .await
            .expect("Failed to read state")
            .expect("Game not found");

        if game.status != GameStatus::WaitingForPlayer {
            panic!("Game is not waiting for players");
        }

        if game.player1 == player {
            panic!("Cannot join your own game");
        }

        game.player2 = Some(player);
        game.player2_board = Some(Board {
            size: BOARD_SIZE,
            ships: Vec::new(),
            attacks: Vec::new(),
        });
        game.status = GameStatus::PlacingShips;

        self.state
            .games
            .insert(&game_id, game)
            .expect("Failed to update game");
        self.state
            .player_active_game
            .insert(&player, game_id)
            .expect("Failed to update player active game");
    }

    async fn place_ships(&mut self, game_id: String, player: AccountOwner, ships: Vec<Ship>) {
        // Validate ship placement
        validate_ship_placement(&ships).expect("Invalid ship placement");

        let mut game = self
            .state
            .games
            .get(&game_id)
            .await
            .expect("Failed to read state")
            .expect("Game not found");

        if game.status != GameStatus::PlacingShips {
            panic!("Game is not in ship placement phase");
        }

        let board = if game.player1 == player {
            &mut game.player1_board
        } else if game.player2 == Some(player) {
            game.player2_board.as_mut().expect("Player 2 board missing")
        } else {
            panic!("Player not in this game");
        };

        if !board.ships.is_empty() {
            panic!("Ships already placed");
        }

        board.ships = ships;

        // Check if both players have placed ships
        let p1_ready = !game.player1_board.ships.is_empty();
        let p2_ready = game
            .player2_board
            .as_ref()
            .map(|b| !b.ships.is_empty())
            .unwrap_or(false);

        if p1_ready && p2_ready {
            game.status = GameStatus::InProgress;
            game.current_turn = game.player1;
        }

        self.state
            .games
            .insert(&game_id, game)
            .expect("Failed to update game");
    }

    async fn attack(&mut self, game_id: String, attacker: AccountOwner, x: u8, y: u8) {
        let mut game = self
            .state
            .games
            .get(&game_id)
            .await
            .expect("Failed to read state")
            .expect("Game not found");

        if game.status != GameStatus::InProgress {
            panic!("Game is not in progress");
        }

        if game.current_turn != attacker {
            panic!("Not your turn");
        }

        // Get the opponent's board
        let opponent_board = if game.player1 == attacker {
            game.player2_board.as_mut().expect("Player 2 board missing")
        } else if game.player2 == Some(attacker) {
            &mut game.player1_board
        } else {
            panic!("Player not in this game");
        };

        // Process the attack
        let attack = process_attack(opponent_board, x, y).expect("Invalid attack");

        // Check for victory
        if all_ships_sunk(opponent_board) {
            game.status = GameStatus::Completed;
            game.winner = Some(attacker);

            // Update statistics
            let wins = self
                .state
                .player_wins
                .get(&attacker)
                .await
                .expect("Failed to read state")
                .unwrap_or(0);
            self.state
                .player_wins
                .insert(&attacker, wins + 1)
                .expect("Failed to update wins");

            // Clear active games
            self.state
                .player_active_game
                .remove(&game.player1)
                .expect("Failed to clear active game");
            if let Some(p2) = game.player2 {
                self.state
                    .player_active_game
                    .remove(&p2)
                    .expect("Failed to clear active game");
            }
        } else if !attack.is_hit {
            // Switch turns only on miss
            game.current_turn = if game.player1 == attacker {
                game.player2.expect("Player 2 missing")
            } else {
                game.player1
            };
        }

        self.state
            .games
            .insert(&game_id, game)
            .expect("Failed to update game");
    }

    async fn forfeit(&mut self, game_id: String, player: AccountOwner) {
        let mut game = self
            .state
            .games
            .get(&game_id)
            .await
            .expect("Failed to read state")
            .expect("Game not found");

        if game.player1 != player && game.player2 != Some(player) {
            panic!("Player not in this game");
        }

        let winner = if game.player1 == player {
            game.player2
        } else {
            Some(game.player1)
        };

        game.status = GameStatus::Completed;
        game.winner = winner;

        // Update statistics for winner
        if let Some(w) = winner {
            let wins = self
                .state
                .player_wins
                .get(&w)
                .await
                .expect("Failed to read state")
                .unwrap_or(0);
            self.state
                .player_wins
                .insert(&w, wins + 1)
                .expect("Failed to update wins");
        }

        // Clear active games
        self.state
            .player_active_game
            .remove(&game.player1)
            .expect("Failed to clear active game");
        if let Some(p2) = game.player2 {
            self.state
                .player_active_game
                .remove(&p2)
                .expect("Failed to clear active game");
        }

        self.state
            .games
            .insert(&game_id, game)
            .expect("Failed to update game");
    }
}

/// Empty ComplexObject implementation for state (queries are in service)
#[ComplexObject]
impl BattleshipState {}
