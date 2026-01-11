import React, { useState, useCallback } from "react";
import { GameBoardCanvas } from "./GameBoardCanvas";
import type { Ship, Attack } from "../../types";
import { BOARD_SIZE } from "../../types";

interface GameBoardProps {
  title: string;
  ships?: Ship[];
  attacks?: Attack[];
  showShips?: boolean;
  isMyBoard?: boolean;
  placingShip?: Ship | null;
  onCellClick?: (x: number, y: number) => void;
  disabled?: boolean;
}

export function GameBoard({
  title,
  ships = [],
  attacks = [],
  showShips = false,
  isMyBoard = false,
  placingShip = null,
  onCellClick,
  disabled = false,
}: GameBoardProps) {
  const [hoveredCell, setHoveredCell] = useState<{ x: number; y: number } | null>(null);

  const handleCellHover = useCallback((x: number, y: number) => {
    setHoveredCell({ x, y });
  }, []);

  const handleCellLeave = useCallback(() => {
    setHoveredCell(null);
  }, []);

  // Column labels (A-J)
  const columnLabels = Array.from({ length: BOARD_SIZE }, (_, i) =>
    String.fromCharCode(65 + i)
  );

  // Row labels (1-10)
  const rowLabels = Array.from({ length: BOARD_SIZE }, (_, i) => i + 1);

  return (
    <div className="flex flex-col items-center">
      <h3 className="text-lg font-semibold mb-2 text-linera-light">{title}</h3>

      <div className="flex">
        {/* Row labels */}
        <div className="flex flex-col justify-around pr-2 pt-6">
          {rowLabels.map((label) => (
            <div
              key={label}
              className="h-10 flex items-center justify-center text-sm text-gray-400 font-mono"
            >
              {label}
            </div>
          ))}
        </div>

        <div className="flex flex-col">
          {/* Column labels */}
          <div className="flex justify-around pb-1 pl-0">
            {columnLabels.map((label) => (
              <div
                key={label}
                className="w-10 text-center text-sm text-gray-400 font-mono"
              >
                {label}
              </div>
            ))}
          </div>

          {/* Game board canvas */}
          <GameBoardCanvas
            ships={ships}
            attacks={attacks}
            showShips={showShips}
            isMyBoard={isMyBoard}
            hoveredCell={hoveredCell}
            placingShip={placingShip}
            onCellClick={onCellClick}
            onCellHover={handleCellHover}
            onCellLeave={handleCellLeave}
            disabled={disabled}
          />
        </div>
      </div>

      {/* Coordinates display */}
      <div className="mt-2 h-6 text-sm text-gray-400 font-mono">
        {hoveredCell && (
          <span>
            {String.fromCharCode(65 + hoveredCell.x)}{hoveredCell.y + 1}
          </span>
        )}
      </div>
    </div>
  );
}
