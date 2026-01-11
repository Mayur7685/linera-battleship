pub mod game;

use async_graphql::{InputObject, Request, Response, SimpleObject};
use linera_sdk::{
    graphql::GraphQLMutationRoot,
    linera_base_types::{AccountOwner, ContractAbi, ServiceAbi, Timestamp},
};
use serde::{Deserialize, Serialize};

/// The ABI for the Battleship application
pub struct BattleshipAbi;

impl ContractAbi for BattleshipAbi {
    type Operation = Operation;
    type Response = ();
}

impl ServiceAbi for BattleshipAbi {
    type Query = Request;
    type QueryResponse = Response;
}

/// A Battleship game session
#[derive(Debug, Clone, Serialize, Deserialize, SimpleObject, InputObject)]
#[graphql(input_name = "GameSessionInput")]
pub struct GameSession {
    pub game_id: String,
    pub player1: AccountOwner,
    pub player2: Option<AccountOwner>,
    pub player1_board: Board,
    pub player2_board: Option<Board>,
    pub current_turn: AccountOwner,
    pub status: GameStatus,
    pub winner: Option<AccountOwner>,
    pub created_at: Timestamp,
}

/// Game board representing a player's grid
#[derive(Debug, Clone, Serialize, Deserialize, SimpleObject, InputObject, Default)]
#[graphql(input_name = "BoardInput")]
pub struct Board {
    pub size: u8,
    pub ships: Vec<Ship>,
    pub attacks: Vec<Attack>,
}

/// A ship on the board
#[derive(Debug, Clone, Serialize, Deserialize, SimpleObject, InputObject)]
#[graphql(input_name = "ShipInput")]
pub struct Ship {
    pub ship_type: ShipType,
    pub start_x: u8,
    pub start_y: u8,
    pub is_horizontal: bool,
    pub hits: Vec<bool>,
}

/// Attack record
#[derive(Debug, Clone, Serialize, Deserialize, SimpleObject, InputObject)]
#[graphql(input_name = "AttackInput")]
pub struct Attack {
    pub x: u8,
    pub y: u8,
    pub is_hit: bool,
}

/// Types of ships in Battleship
#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum ShipType {
    Carrier,    // 5 cells
    Battleship, // 4 cells
    Cruiser,    // 3 cells
    Submarine,  // 3 cells
    Destroyer,  // 2 cells
}

async_graphql::scalar!(ShipType);

impl ShipType {
    pub fn length(&self) -> u8 {
        match self {
            ShipType::Carrier => 5,
            ShipType::Battleship => 4,
            ShipType::Cruiser => 3,
            ShipType::Submarine => 3,
            ShipType::Destroyer => 2,
        }
    }

    pub fn name(&self) -> &'static str {
        match self {
            ShipType::Carrier => "Carrier",
            ShipType::Battleship => "Battleship",
            ShipType::Cruiser => "Cruiser",
            ShipType::Submarine => "Submarine",
            ShipType::Destroyer => "Destroyer",
        }
    }
}

/// Game status
#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq, Default)]
pub enum GameStatus {
    #[default]
    WaitingForPlayer,
    PlacingShips,
    InProgress,
    Completed,
}

async_graphql::scalar!(GameStatus);

/// Operations that can be executed by the application
#[derive(Debug, Deserialize, Serialize, GraphQLMutationRoot)]
pub enum Operation {
    /// Create a new game
    CreateGame { game_id: String },
    /// Join an existing game
    JoinGame { game_id: String },
    /// Place ships on the board
    PlaceShips { game_id: String, ships: Vec<Ship> },
    /// Make an attack
    Attack { game_id: String, x: u8, y: u8 },
    /// Forfeit the game
    Forfeit { game_id: String },
}

/// Messages that can be sent between chains
#[derive(Debug, Deserialize, Serialize)]
pub enum Message {
    /// Notify about game creation
    GameCreated { game_id: String, creator: AccountOwner },
    /// Notify about player joining
    PlayerJoined { game_id: String, player: AccountOwner },
    /// Notify about an attack
    AttackResult { game_id: String, x: u8, y: u8, is_hit: bool, attacker: AccountOwner },
    /// Notify about game completion
    GameCompleted { game_id: String, winner: AccountOwner },
}
