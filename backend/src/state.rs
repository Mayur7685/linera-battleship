use async_graphql::SimpleObject;
use linera_sdk::{
    linera_base_types::AccountOwner,
    views::{linera_views, MapView, RootView, ViewStorageContext},
};

use linera_battleship::GameSession;

/// The application state stored on-chain
#[derive(RootView, SimpleObject)]
#[graphql(complex)]
#[view(context = ViewStorageContext)]
pub struct BattleshipState {
    /// Active games indexed by game_id
    pub games: MapView<String, GameSession>,
    /// Player statistics: wins count
    pub player_wins: MapView<AccountOwner, u32>,
    /// Player statistics: games played
    pub player_games: MapView<AccountOwner, u32>,
    /// Active game for each player (player can only be in one game at a time)
    pub player_active_game: MapView<AccountOwner, String>,
}
