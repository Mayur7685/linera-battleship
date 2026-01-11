export type ShipType = 'Carrier' | 'Battleship' | 'Cruiser' | 'Submarine' | 'Destroyer';

export interface Ship {
  shipType: ShipType;
  startX: number;
  startY: number;
  isHorizontal: boolean;
  hits: boolean[];
}

export interface Attack {
  x: number;
  y: number;
  isHit: boolean;
}

export interface Board {
  size: number;
  ships: Ship[];
  attacks: Attack[];
}

export type GameStatus = 'WaitingForPlayer' | 'PlacingShips' | 'InProgress' | 'Completed';

export interface GameSession {
  gameId: string;
  player1: string;
  player2: string | null;
  player1Board: Board;
  player2Board: Board | null;
  currentTurn: string;
  status: GameStatus;
  winner: string | null;
  createdAt: number;
}

export interface PlayerStats {
  wins: number;
  gamesPlayed: number;
}

export interface SunkShip {
  shipType: ShipType;
  startX: number;
  startY: number;
  isHorizontal: boolean;
}

export interface BoardView {
  size: number;
  attacks: Attack[];
  sunkShips: SunkShip[];
}

export const SHIP_LENGTHS: Record<ShipType, number> = {
  Carrier: 5,
  Battleship: 4,
  Cruiser: 3,
  Submarine: 3,
  Destroyer: 2,
};

export const SHIP_COLORS: Record<ShipType, string> = {
  Carrier: '#6366f1',
  Battleship: '#8b5cf6',
  Cruiser: '#a855f7',
  Submarine: '#d946ef',
  Destroyer: '#ec4899',
};

export const REQUIRED_SHIPS: ShipType[] = [
  'Carrier',
  'Battleship',
  'Cruiser',
  'Submarine',
  'Destroyer',
];

export const BOARD_SIZE = 10;
