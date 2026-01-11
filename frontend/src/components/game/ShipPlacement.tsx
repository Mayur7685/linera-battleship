import React, { useState, useCallback } from "react";
import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { GameBoard } from "./GameBoard";
import type { Ship, ShipType } from "../../types";
import { REQUIRED_SHIPS, SHIP_LENGTHS, SHIP_COLORS, BOARD_SIZE } from "../../types";
import { createShip, isValidPlacement, generateRandomPlacement } from "../../lib/battleship";

interface ShipPlacementProps {
  onPlaceShips: (ships: Ship[]) => void;
  isSubmitting?: boolean;
}

export function ShipPlacement({ onPlaceShips, isSubmitting = false }: ShipPlacementProps) {
  const [ships, setShips] = useState<Ship[]>([]);
  const [selectedShipType, setSelectedShipType] = useState<ShipType | null>(null);
  const [isHorizontal, setIsHorizontal] = useState(true);
  const [hoveredPosition, setHoveredPosition] = useState<{ x: number; y: number } | null>(null);

  const placedShipTypes = ships.map(s => s.shipType);
  const remainingShipTypes = REQUIRED_SHIPS.filter(st => !placedShipTypes.includes(st));

  const handleCellClick = useCallback((x: number, y: number) => {
    if (!selectedShipType) return;

    const newShip = createShip(selectedShipType, x, y, isHorizontal);

    if (isValidPlacement(ships, newShip)) {
      setShips(prev => [...prev, newShip]);
      setSelectedShipType(null);

      // Auto-select next ship
      const nextRemaining = remainingShipTypes.filter(st => st !== selectedShipType);
      if (nextRemaining.length > 0) {
        setSelectedShipType(nextRemaining[0]);
      }
    }
  }, [selectedShipType, isHorizontal, ships, remainingShipTypes]);

  const handleCellHover = useCallback((x: number, y: number) => {
    setHoveredPosition({ x, y });
  }, []);

  const placingShip = selectedShipType && hoveredPosition
    ? createShip(selectedShipType, hoveredPosition.x, hoveredPosition.y, isHorizontal)
    : null;

  const handleRandomize = useCallback(() => {
    const randomShips = generateRandomPlacement();
    setShips(randomShips);
    setSelectedShipType(null);
  }, []);

  const handleClear = useCallback(() => {
    setShips([]);
    setSelectedShipType(REQUIRED_SHIPS[0]);
  }, []);

  const handleRemoveShip = useCallback((shipType: ShipType) => {
    setShips(prev => prev.filter(s => s.shipType !== shipType));
    setSelectedShipType(shipType);
  }, []);

  const handleSubmit = useCallback(() => {
    if (ships.length === REQUIRED_SHIPS.length) {
      onPlaceShips(ships);
    }
  }, [ships, onPlaceShips]);

  const allShipsPlaced = ships.length === REQUIRED_SHIPS.length;

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start">
      {/* Ship Selection Panel */}
      <Card className="bg-linera-secondary border border-gray-700">
        <CardBody className="p-6">
          <h3 className="text-lg font-semibold mb-4 text-linera-light">Place Your Ships</h3>

          {/* Ship list */}
          <div className="space-y-3 mb-6">
            {REQUIRED_SHIPS.map((shipType) => {
              const isPlaced = placedShipTypes.includes(shipType);
              const isSelected = selectedShipType === shipType;

              return (
                <div
                  key={shipType}
                  className={`p-3 rounded-lg cursor-pointer transition-all ${
                    isSelected
                      ? "bg-battleship-hover/30 border-2 border-battleship-hover"
                      : isPlaced
                      ? "bg-gray-700/50 border border-gray-600"
                      : "bg-gray-800 border border-gray-700 hover:bg-gray-700"
                  }`}
                  onClick={() => {
                    if (isPlaced) {
                      handleRemoveShip(shipType);
                    } else {
                      setSelectedShipType(shipType);
                    }
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: SHIP_COLORS[shipType] }}
                      />
                      <span className="text-linera-light font-medium">{shipType}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-400">
                        {SHIP_LENGTHS[shipType]} cells
                      </span>
                      {isPlaced && (
                        <Chip size="sm" color="success" variant="flat">
                          Placed
                        </Chip>
                      )}
                    </div>
                  </div>

                  {/* Ship preview */}
                  <div className="flex gap-1 mt-2">
                    {Array.from({ length: SHIP_LENGTHS[shipType] }).map((_, i) => (
                      <div
                        key={i}
                        className="w-6 h-6 rounded"
                        style={{
                          backgroundColor: isPlaced
                            ? SHIP_COLORS[shipType]
                            : `${SHIP_COLORS[shipType]}80`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Orientation toggle */}
          <div className="flex items-center gap-4 mb-6">
            <span className="text-gray-400">Orientation:</span>
            <Button
              size="sm"
              variant={isHorizontal ? "solid" : "bordered"}
              color="primary"
              onPress={() => setIsHorizontal(true)}
            >
              Horizontal
            </Button>
            <Button
              size="sm"
              variant={!isHorizontal ? "solid" : "bordered"}
              color="primary"
              onPress={() => setIsHorizontal(false)}
            >
              Vertical
            </Button>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <Button
              variant="bordered"
              color="primary"
              onPress={handleRandomize}
            >
              Randomize
            </Button>
            <Button
              variant="bordered"
              color="danger"
              onPress={handleClear}
              isDisabled={ships.length === 0}
            >
              Clear
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* Game Board */}
      <div className="flex flex-col items-center">
        <GameBoard
          title="Your Board"
          ships={ships}
          showShips={true}
          isMyBoard={true}
          placingShip={placingShip}
          onCellClick={handleCellClick}
        />

        {/* Submit button */}
        <Button
          className="mt-6"
          color="success"
          size="lg"
          isDisabled={!allShipsPlaced || isSubmitting}
          isLoading={isSubmitting}
          onPress={handleSubmit}
        >
          {allShipsPlaced ? "Ready to Battle!" : `Place ${remainingShipTypes.length} more ship(s)`}
        </Button>
      </div>
    </div>
  );
}
