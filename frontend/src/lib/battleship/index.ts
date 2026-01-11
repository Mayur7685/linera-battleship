import type { Ship, ShipType, Attack, Board } from "../../types";
import { SHIP_LENGTHS, BOARD_SIZE, REQUIRED_SHIPS } from "../../types";

/**
 * Get all positions occupied by a ship
 */
export function getShipPositions(ship: Ship): [number, number][] {
  const positions: [number, number][] = [];
  const length = SHIP_LENGTHS[ship.shipType];

  for (let i = 0; i < length; i++) {
    const x = ship.isHorizontal ? ship.startX + i : ship.startX;
    const y = ship.isHorizontal ? ship.startY : ship.startY + i;
    positions.push([x, y]);
  }

  return positions;
}

/**
 * Check if a position is occupied by any ship
 */
export function isPositionOccupied(
  ships: Ship[],
  x: number,
  y: number
): boolean {
  for (const ship of ships) {
    const positions = getShipPositions(ship);
    if (positions.some(([sx, sy]) => sx === x && sy === y)) {
      return true;
    }
  }
  return false;
}

/**
 * Check if a ship placement is valid
 */
export function isValidPlacement(
  ships: Ship[],
  newShip: Ship
): boolean {
  const positions = getShipPositions(newShip);

  // Check bounds
  for (const [x, y] of positions) {
    if (x < 0 || x >= BOARD_SIZE || y < 0 || y >= BOARD_SIZE) {
      return false;
    }
  }

  // Check overlap with existing ships
  for (const [x, y] of positions) {
    if (isPositionOccupied(ships, x, y)) {
      return false;
    }
  }

  return true;
}

/**
 * Create a new ship
 */
export function createShip(
  shipType: ShipType,
  startX: number,
  startY: number,
  isHorizontal: boolean
): Ship {
  const length = SHIP_LENGTHS[shipType];
  return {
    shipType,
    startX,
    startY,
    isHorizontal,
    hits: new Array(length).fill(false),
  };
}

/**
 * Check if a position has been attacked
 */
export function isPositionAttacked(attacks: Attack[], x: number, y: number): boolean {
  return attacks.some(attack => attack.x === x && attack.y === y);
}

/**
 * Get attack result at position
 */
export function getAttackAt(attacks: Attack[], x: number, y: number): Attack | undefined {
  return attacks.find(attack => attack.x === x && attack.y === y);
}

/**
 * Check if a ship is sunk
 */
export function isShipSunk(ship: Ship): boolean {
  return ship.hits.every(hit => hit);
}

/**
 * Check if all ships are sunk
 */
export function allShipsSunk(ships: Ship[]): boolean {
  return ships.every(isShipSunk);
}

/**
 * Count remaining ships (not fully sunk)
 */
export function countRemainingShips(ships: Ship[]): number {
  return ships.filter(ship => !isShipSunk(ship)).length;
}

/**
 * Get which ship was hit at a position
 */
export function getShipAtPosition(ships: Ship[], x: number, y: number): Ship | undefined {
  for (const ship of ships) {
    const positions = getShipPositions(ship);
    if (positions.some(([sx, sy]) => sx === x && sy === y)) {
      return ship;
    }
  }
  return undefined;
}

/**
 * Process an attack on the board
 */
export function processAttack(board: Board, x: number, y: number): Attack {
  // Check if hit
  const ship = getShipAtPosition(board.ships, x, y);
  const isHit = ship !== undefined;

  const attack: Attack = { x, y, isHit };

  return attack;
}

/**
 * Generate a random ship placement
 */
export function generateRandomPlacement(): Ship[] {
  const ships: Ship[] = [];

  for (const shipType of REQUIRED_SHIPS) {
    let placed = false;
    let attempts = 0;

    while (!placed && attempts < 100) {
      const isHorizontal = Math.random() > 0.5;
      const length = SHIP_LENGTHS[shipType];

      const maxX = isHorizontal ? BOARD_SIZE - length : BOARD_SIZE - 1;
      const maxY = isHorizontal ? BOARD_SIZE - 1 : BOARD_SIZE - length;

      const startX = Math.floor(Math.random() * (maxX + 1));
      const startY = Math.floor(Math.random() * (maxY + 1));

      const newShip = createShip(shipType, startX, startY, isHorizontal);

      if (isValidPlacement(ships, newShip)) {
        ships.push(newShip);
        placed = true;
      }

      attempts++;
    }

    if (!placed) {
      // Reset and try again
      return generateRandomPlacement();
    }
  }

  return ships;
}

/**
 * Convert board coordinates to pixel position
 */
export function coordsToPixel(x: number, y: number, cellSize: number): [number, number] {
  return [x * cellSize, y * cellSize];
}

/**
 * Convert pixel position to board coordinates
 */
export function pixelToCoords(px: number, py: number, cellSize: number): [number, number] {
  return [Math.floor(px / cellSize), Math.floor(py / cellSize)];
}
