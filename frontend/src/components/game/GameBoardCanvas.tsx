import React, { useRef, useEffect, useCallback, memo } from "react";
import type { Ship, Attack } from "../../types";
import { BOARD_SIZE, SHIP_COLORS } from "../../types";
import { CELL_SIZE, COLORS } from "../../config/constants";
import { getShipPositions, isShipSunk } from "../../lib/battleship";

interface GameBoardCanvasProps {
  ships?: Ship[];
  attacks?: Attack[];
  showShips?: boolean;
  isMyBoard?: boolean;
  hoveredCell?: { x: number; y: number } | null;
  placingShip?: Ship | null;
  onCellClick?: (x: number, y: number) => void;
  onCellHover?: (x: number, y: number) => void;
  onCellLeave?: () => void;
  disabled?: boolean;
}

export const GameBoardCanvas = memo(function GameBoardCanvas({
  ships = [],
  attacks = [],
  showShips = false,
  isMyBoard = false,
  hoveredCell = null,
  placingShip = null,
  onCellClick,
  onCellHover,
  onCellLeave,
  disabled = false,
}: GameBoardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boardSize = BOARD_SIZE * CELL_SIZE;

  const drawBoard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, boardSize, boardSize);

    // Draw water background
    ctx.fillStyle = COLORS.water;
    ctx.fillRect(0, 0, boardSize, boardSize);

    // Draw grid
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;

    for (let i = 0; i <= BOARD_SIZE; i++) {
      // Vertical lines
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, boardSize);
      ctx.stroke();

      // Horizontal lines
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(boardSize, i * CELL_SIZE);
      ctx.stroke();
    }

    // Draw ships if visible
    if (showShips && ships.length > 0) {
      for (const ship of ships) {
        const positions = getShipPositions(ship);
        const isSunk = isShipSunk(ship);
        const shipColor = isSunk ? COLORS.sunk : SHIP_COLORS[ship.shipType];

        ctx.fillStyle = shipColor;

        for (let i = 0; i < positions.length; i++) {
          const [x, y] = positions[i];
          const isHit = ship.hits[i];

          // Draw ship cell
          ctx.fillRect(
            x * CELL_SIZE + 2,
            y * CELL_SIZE + 2,
            CELL_SIZE - 4,
            CELL_SIZE - 4
          );

          // Draw hit marker on ship
          if (isHit) {
            ctx.fillStyle = COLORS.hit;
            ctx.beginPath();
            ctx.arc(
              x * CELL_SIZE + CELL_SIZE / 2,
              y * CELL_SIZE + CELL_SIZE / 2,
              CELL_SIZE / 4,
              0,
              Math.PI * 2
            );
            ctx.fill();
            ctx.fillStyle = shipColor;
          }
        }
      }
    }

    // Draw attacks
    for (const attack of attacks) {
      const centerX = attack.x * CELL_SIZE + CELL_SIZE / 2;
      const centerY = attack.y * CELL_SIZE + CELL_SIZE / 2;

      if (attack.isHit) {
        // Hit marker (red X)
        ctx.strokeStyle = COLORS.hit;
        ctx.lineWidth = 3;
        const offset = CELL_SIZE / 4;

        ctx.beginPath();
        ctx.moveTo(centerX - offset, centerY - offset);
        ctx.lineTo(centerX + offset, centerY + offset);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(centerX + offset, centerY - offset);
        ctx.lineTo(centerX - offset, centerY + offset);
        ctx.stroke();
      } else {
        // Miss marker (gray circle)
        ctx.fillStyle = COLORS.miss;
        ctx.beginPath();
        ctx.arc(centerX, centerY, CELL_SIZE / 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw placing ship preview
    if (placingShip) {
      const positions = getShipPositions(placingShip);
      const isValid = positions.every(
        ([x, y]) => x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE
      );

      ctx.fillStyle = isValid ? "rgba(59, 130, 246, 0.5)" : "rgba(220, 38, 38, 0.5)";

      for (const [x, y] of positions) {
        if (x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE) {
          ctx.fillRect(
            x * CELL_SIZE + 2,
            y * CELL_SIZE + 2,
            CELL_SIZE - 4,
            CELL_SIZE - 4
          );
        }
      }
    }

    // Draw hover effect
    if (hoveredCell && !disabled) {
      ctx.fillStyle = "rgba(59, 130, 246, 0.3)";
      ctx.fillRect(
        hoveredCell.x * CELL_SIZE,
        hoveredCell.y * CELL_SIZE,
        CELL_SIZE,
        CELL_SIZE
      );
    }
  }, [ships, attacks, showShips, hoveredCell, placingShip, disabled, boardSize]);

  useEffect(() => {
    drawBoard();
  }, [drawBoard]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!onCellHover || disabled) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const x = Math.floor((e.clientX - rect.left) / CELL_SIZE);
      const y = Math.floor((e.clientY - rect.top) / CELL_SIZE);

      if (x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE) {
        onCellHover(x, y);
      }
    },
    [onCellHover, disabled]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!onCellClick || disabled) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const x = Math.floor((e.clientX - rect.left) / CELL_SIZE);
      const y = Math.floor((e.clientY - rect.top) / CELL_SIZE);

      if (x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE) {
        onCellClick(x, y);
      }
    },
    [onCellClick, disabled]
  );

  return (
    <canvas
      ref={canvasRef}
      width={boardSize}
      height={boardSize}
      className={`rounded-lg ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={onCellLeave}
      onClick={handleClick}
    />
  );
});
