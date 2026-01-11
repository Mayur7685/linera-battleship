import React, { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { GameBoard } from "./GameBoard";
import { GameControls } from "./GameControls";
import { GameResult } from "./GameResult";
import type { GameSession, Ship, Attack } from "../../types";

interface BattleViewProps {
  game: GameSession;
  isPlayer1: boolean;
  myOwner: string;
  onAttack: (x: number, y: number) => void;
  onForfeit: () => void;
  isAttacking: boolean;
  isForfeiting: boolean;
  onPlayAgain: () => void;
}

export function BattleView({
  game,
  isPlayer1,
  myOwner,
  onAttack,
  onForfeit,
  isAttacking,
  isForfeiting,
  onPlayAgain,
}: BattleViewProps) {
  const [hoveredCell, setHoveredCell] = useState<{ x: number; y: number } | null>(null);

  const isMyTurn = game.currentTurn === myOwner;
  const myBoard = isPlayer1 ? game.player1Board : game.player2Board!;
  const opponentBoard = isPlayer1 ? game.player2Board! : game.player1Board;

  // Get attacks I've made on opponent's board
  const myAttacks = opponentBoard.attacks;

  // Get attacks opponent made on my board
  const opponentAttacks = myBoard.attacks;

  const handleAttack = useCallback(
    (x: number, y: number) => {
      if (!isMyTurn || isAttacking) return;

      // Check if already attacked
      const alreadyAttacked = myAttacks.some(a => a.x === x && a.y === y);
      if (alreadyAttacked) return;

      onAttack(x, y);
    },
    [isMyTurn, isAttacking, myAttacks, onAttack]
  );

  const isGameOver = game.status === "Completed";
  const isWinner = game.winner === myOwner;

  return (
    <div className="relative">
      {isGameOver && (
        <GameResult isWinner={isWinner} onPlayAgain={onPlayAgain} />
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col lg:flex-row gap-8 items-start justify-center"
      >
        {/* My Board */}
        <div className="flex flex-col items-center">
          <GameBoard
            title="Your Fleet"
            ships={myBoard.ships}
            attacks={opponentAttacks}
            showShips={true}
            isMyBoard={true}
            disabled={true}
          />
        </div>

        {/* Game Controls */}
        <GameControls
          game={game}
          isMyTurn={isMyTurn}
          myShips={myBoard.ships}
          onForfeit={onForfeit}
          isForfeiting={isForfeiting}
        />

        {/* Opponent's Board */}
        <div className="flex flex-col items-center">
          <GameBoard
            title="Enemy Waters"
            attacks={myAttacks}
            showShips={false}
            isMyBoard={false}
            onCellClick={handleAttack}
            disabled={!isMyTurn || isAttacking || isGameOver}
          />
          {!isMyTurn && !isGameOver && (
            <p className="mt-4 text-yellow-400 animate-pulse">
              Waiting for opponent's move...
            </p>
          )}
          {isMyTurn && !isGameOver && (
            <p className="mt-4 text-green-400">
              Click on the enemy grid to attack!
            </p>
          )}
        </div>
      </motion.div>

      {/* Attack indicator */}
      {isAttacking && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-40">
          <div className="text-white text-xl font-bold animate-pulse">
            Firing...
          </div>
        </div>
      )}
    </div>
  );
}
