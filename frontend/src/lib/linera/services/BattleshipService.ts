import { lineraAdapter } from "../lib/linera-adapter";
import type {
  GameSession,
  Ship,
  PlayerStats,
  BoardView,
} from "../../../types";

/**
 * Service layer for Battleship game operations
 * Provides high-level API for game interactions
 */
export class BattleshipService {
  private static instance: BattleshipService | null = null;

  private constructor() {}

  static getInstance(): BattleshipService {
    if (!BattleshipService.instance) {
      BattleshipService.instance = new BattleshipService();
    }
    return BattleshipService.instance;
  }

  /**
   * Introspect the GraphQL schema to see available mutations
   */
  async introspectMutations(): Promise<void> {
    const query = {
      query: `
        query IntrospectMutations {
          __schema {
            mutationType {
              name
              fields {
                name
                args {
                  name
                  type {
                    name
                    kind
                    ofType {
                      name
                      kind
                    }
                  }
                }
              }
            }
          }
        }
      `,
      variables: {}
    };

    const result = await lineraAdapter.queryApplication<any>(query);
    console.log("Schema introspection - Mutations:", JSON.stringify(result, null, 2));
  }

  /**
   * Create a new game
   */
  async createGame(gameId: string): Promise<void> {
    // First, introspect to see available mutations
    await this.introspectMutations();

    const mutation = {
      query: `
        mutation CreateGame($gameId: String!) {
          createGame(gameId: $gameId)
        }
      `,
      variables: { gameId }
    };

    console.log("CreateGame mutation:", JSON.stringify(mutation, null, 2));
    const result = await lineraAdapter.queryApplication<any>(mutation);
    console.log("CreateGame full result:", JSON.stringify(result, null, 2));

    if (result.errors) {
      console.error("CreateGame errors:", JSON.stringify(result.errors, null, 2));
      throw new Error(`Failed to create game: ${JSON.stringify(result.errors)}`);
    }

    console.log("✅ Game created successfully:", gameId);
  }

  /**
   * Join an existing game
   */
  async joinGame(gameId: string): Promise<void> {
    const mutation = {
      query: `
        mutation JoinGame($gameId: String!) {
          joinGame(gameId: $gameId)
        }
      `,
      variables: { gameId }
    };

    const result = await lineraAdapter.queryApplication<any>(mutation);

    if (result.errors) {
      console.error("JoinGame errors:", result.errors);
      throw new Error(`Failed to join game: ${JSON.stringify(result.errors)}`);
    }

    console.log("✅ Joined game successfully:", gameId);
  }

  /**
   * Place ships on the board
   */
  async placeShips(gameId: string, ships: Ship[]): Promise<void> {
    // Format ships for GraphQL input (camelCase)
    const formattedShips = ships.map(ship => ({
      shipType: ship.shipType,
      startX: ship.startX,
      startY: ship.startY,
      isHorizontal: ship.isHorizontal,
      hits: ship.hits,
    }));

    const mutation = {
      query: `
        mutation PlaceShips($gameId: String!, $ships: [ShipInput!]!) {
          placeShips(gameId: $gameId, ships: $ships)
        }
      `,
      variables: { gameId, ships: formattedShips }
    };

    const result = await lineraAdapter.queryApplication<any>(mutation);

    if (result.errors) {
      console.error("PlaceShips errors:", result.errors);
      throw new Error(`Failed to place ships: ${JSON.stringify(result.errors)}`);
    }

    console.log("✅ Ships placed successfully");
  }

  /**
   * Make an attack
   */
  async attack(gameId: string, x: number, y: number): Promise<void> {
    const mutation = {
      query: `
        mutation Attack($gameId: String!, $x: Int!, $y: Int!) {
          attack(gameId: $gameId, x: $x, y: $y)
        }
      `,
      variables: { gameId, x, y }
    };

    const result = await lineraAdapter.queryApplication<any>(mutation);

    if (result.errors) {
      console.error("Attack errors:", result.errors);
      throw new Error(`Failed to attack: ${JSON.stringify(result.errors)}`);
    }

    console.log("✅ Attack executed successfully");
  }

  /**
   * Forfeit the game
   */
  async forfeit(gameId: string): Promise<void> {
    const mutation = {
      query: `
        mutation Forfeit($gameId: String!) {
          forfeit(gameId: $gameId)
        }
      `,
      variables: { gameId }
    };

    const result = await lineraAdapter.queryApplication<any>(mutation);

    if (result.errors) {
      console.error("Forfeit errors:", result.errors);
      throw new Error(`Failed to forfeit: ${JSON.stringify(result.errors)}`);
    }

    console.log("✅ Game forfeited");
  }

  /**
   * Get a game by ID
   */
  async getGame(gameId: string): Promise<GameSession | null> {
    const query = {
      query: `
        query GetGame($gameId: String!) {
          game(gameId: $gameId) {
            gameId
            player1
            player2
            player1Board {
              size
              ships { shipType startX startY isHorizontal hits }
              attacks { x y isHit }
            }
            player2Board {
              size
              ships { shipType startX startY isHorizontal hits }
              attacks { x y isHit }
            }
            currentTurn
            status
            winner
            createdAt
          }
        }
      `,
      variables: { gameId }
    };

    const result = await lineraAdapter.queryApplication<any>(query);

    if (result.errors) {
      console.error("GetGame errors:", result.errors);
      return null;
    }

    return result.data?.game || null;
  }

  /**
   * Get all available games (waiting for players)
   */
  async getAvailableGames(): Promise<GameSession[]> {
    const query = {
      query: `
        query {
          availableGames {
            gameId
            player1
            status
            createdAt
          }
        }
      `,
      variables: {}
    };

    const result = await lineraAdapter.queryApplication<any>(query);
    console.log("GetAvailableGames full result:", JSON.stringify(result, null, 2));

    if (result.errors) {
      console.error("GetAvailableGames errors:", JSON.stringify(result.errors, null, 2));
      return [];
    }

    return result.data?.availableGames || [];
  }

  /**
   * Get player's active game
   */
  async getPlayerActiveGame(player: string): Promise<GameSession | null> {
    const query = {
      query: `
        query GetPlayerActiveGame($player: AccountOwner!) {
          playerActiveGame(player: $player) {
            gameId
            player1
            player2
            player1Board {
              size
              ships { shipType startX startY isHorizontal hits }
              attacks { x y isHit }
            }
            player2Board {
              size
              ships { shipType startX startY isHorizontal hits }
              attacks { x y isHit }
            }
            currentTurn
            status
            winner
            createdAt
          }
        }
      `,
      variables: { player }
    };

    const result = await lineraAdapter.queryApplication<any>(query);

    if (result.errors) {
      console.error("GetPlayerActiveGame errors:", result.errors);
      return null;
    }

    return result.data?.playerActiveGame || null;
  }

  /**
   * Get player statistics
   */
  async getPlayerStats(player: string): Promise<PlayerStats> {
    const query = {
      query: `
        query GetPlayerStats($player: AccountOwner!) {
          playerStats(player: $player) {
            wins
            gamesPlayed
          }
        }
      `,
      variables: { player }
    };

    console.log("GetPlayerStats query with player:", player);
    const result = await lineraAdapter.queryApplication<any>(query);
    console.log("GetPlayerStats full result:", JSON.stringify(result, null, 2));

    if (result.errors) {
      console.error("GetPlayerStats errors:", JSON.stringify(result.errors, null, 2));
      return { wins: 0, gamesPlayed: 0 };
    }

    return result.data?.playerStats || { wins: 0, gamesPlayed: 0 };
  }

  /**
   * Validate ship placement (client-side check)
   */
  async validateShips(ships: Ship[]): Promise<{ valid: boolean; error?: string }> {
    const formattedShips = ships.map(ship => ({
      shipType: ship.shipType,
      startX: ship.startX,
      startY: ship.startY,
      isHorizontal: ship.isHorizontal,
      hits: ship.hits,
    }));

    const query = {
      query: `
        query ValidateShips($ships: [ShipInput!]!) {
          validateShips(ships: $ships) {
            valid
            error
          }
        }
      `,
      variables: { ships: formattedShips }
    };

    const result = await lineraAdapter.queryApplication<any>(query);

    if (result.errors) {
      console.error("ValidateShips errors:", result.errors);
      return { valid: false, error: "Validation query failed" };
    }

    return {
      valid: result.data?.validateShips?.valid ?? false,
      error: result.data?.validateShips?.error || undefined,
    };
  }

  /**
   * Get opponent's board view (hides ship positions)
   */
  async getOpponentBoardView(gameId: string, player: string): Promise<BoardView | null> {
    const query = {
      query: `
        query GetOpponentBoardView($gameId: String!, $player: AccountOwner!) {
          opponentBoardView(gameId: $gameId, player: $player) {
            size
            attacks { x y isHit }
            sunkShips { shipType startX startY isHorizontal }
          }
        }
      `,
      variables: { gameId, player }
    };

    const result = await lineraAdapter.queryApplication<any>(query);

    if (result.errors) {
      console.error("GetOpponentBoardView errors:", result.errors);
      return null;
    }

    return result.data?.opponentBoardView || null;
  }
}

export const battleshipService = BattleshipService.getInstance();
