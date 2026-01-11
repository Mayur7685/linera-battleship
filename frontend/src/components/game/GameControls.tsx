import React from "react";
import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Progress } from "@heroui/progress";
import type { GameSession, Ship } from "../../types";
import { countRemainingShips, isShipSunk } from "../../lib/battleship";
import { SHIP_COLORS, REQUIRED_SHIPS } from "../../types";

interface GameControlsProps {
  game: GameSession;
  isMyTurn: boolean;
  myShips: Ship[];
  onForfeit: () => void;
  isForfeiting?: boolean;
}

export function GameControls({
  game,
  isMyTurn,
  myShips,
  onForfeit,
  isForfeiting = false,
}: GameControlsProps) {
  const myRemainingShips = countRemainingShips(myShips);
  const totalShips = REQUIRED_SHIPS.length;
  const myShipsHealth = (myRemainingShips / totalShips) * 100;

  return (
    <Card className="bg-linera-secondary border border-gray-700">
      <CardBody className="p-6">
        <h3 className="text-lg font-semibold mb-4 text-linera-light">Game Status</h3>

        {/* Turn indicator */}
        <div className="mb-6">
          <Chip
            size="lg"
            color={isMyTurn ? "success" : "warning"}
            variant="flat"
            className="w-full justify-center py-4"
          >
            {isMyTurn ? "Your Turn - Fire!" : "Opponent's Turn..."}
          </Chip>
        </div>

        {/* Fleet status */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-400 mb-2">Your Fleet</h4>
          <Progress
            value={myShipsHealth}
            color={myShipsHealth > 60 ? "success" : myShipsHealth > 30 ? "warning" : "danger"}
            className="mb-2"
          />
          <p className="text-sm text-gray-400">
            {myRemainingShips} of {totalShips} ships remaining
          </p>
        </div>

        {/* Ship status list */}
        <div className="space-y-2 mb-6">
          {myShips.map((ship) => {
            const isSunk = isShipSunk(ship);
            const hitsCount = ship.hits.filter(Boolean).length;

            return (
              <div
                key={ship.shipType}
                className={`flex items-center justify-between p-2 rounded ${
                  isSunk ? "bg-red-900/30" : "bg-gray-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`w-3 h-3 rounded ${isSunk ? "bg-gray-500" : ""}`}
                    style={{ backgroundColor: isSunk ? undefined : SHIP_COLORS[ship.shipType] }}
                  />
                  <span className={`text-sm ${isSunk ? "text-gray-500 line-through" : "text-linera-light"}`}>
                    {ship.shipType}
                  </span>
                </div>
                <div className="flex gap-1">
                  {ship.hits.map((hit, i) => (
                    <div
                      key={i}
                      className={`w-4 h-4 rounded ${
                        hit ? "bg-red-500" : "bg-gray-600"
                      }`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Forfeit button */}
        <Button
          color="danger"
          variant="bordered"
          className="w-full"
          onPress={onForfeit}
          isLoading={isForfeiting}
        >
          Forfeit Game
        </Button>
      </CardBody>
    </Card>
  );
}
