import React from "react";
import { Chip } from "@heroui/chip";

interface HeaderProps {
  playerStats?: {
    wins: number;
    gamesPlayed: number;
  };
}

export function Header({ playerStats }: HeaderProps) {
  return (
    <header className="bg-linera-secondary border-b border-gray-800">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-linera-light flex items-center gap-2">
              <span className="text-3xl">⚓</span>
              Linera Battleship
            </h1>
            <Chip size="sm" color="primary" variant="flat">
              Powered by Linera
            </Chip>
          </div>

          {playerStats && (
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-gray-400">Wins</p>
                <p className="text-xl font-bold text-green-400">{playerStats.wins}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-400">Games</p>
                <p className="text-xl font-bold text-linera-light">{playerStats.gamesPlayed}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
