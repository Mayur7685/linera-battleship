// Linera Configuration
export const LINERA_RPC_URL = "https://faucet.testnet-conway.linera.net/";
export const BATTLESHIP_APP_ID = "621f811cde97d4f815b53acbb1cd7d21f19f3f3b8a0a4d238b610aceab046e83";
export const PREVIOUS_APP_IDS: string[] = [];

// Dynamic Labs Configuration
export const DYNAMIC_ENVIRONMENT_ID = "fcfb242a-3661-4f52-a354-c00851d94b24";

// Board Configuration
export const BOARD_SIZE = 10;
export const CELL_SIZE = 40;
export const GRID_GAP = 1;

// Colors
export const COLORS = {
  water: '#1e3a5f',
  waterHover: '#2563eb',
  ship: '#374151',
  shipPlacing: '#4b5563',
  hit: '#dc2626',
  miss: '#9ca3af',
  sunk: '#7f1d1d',
  grid: '#334155',
  text: '#f8fafc',
} as const;

// Animation durations
export const ANIMATION = {
  attack: 500,
  shipPlace: 300,
  transition: 200,
} as const;
