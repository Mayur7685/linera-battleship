import React, { useState, useCallback } from "react";
import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Input } from "@heroui/input";
import { motion } from "framer-motion";
import type { GameSession } from "../../types";

interface GameLobbyProps {
  availableGames: GameSession[];
  onCreateGame: (gameId: string) => void;
  onJoinGame: (gameId: string) => void;
  isCreating: boolean;
  isJoining: boolean;
  onRefresh: () => void;
}

export function GameLobby({
  availableGames,
  onCreateGame,
  onJoinGame,
  isCreating,
  isJoining,
  onRefresh,
}: GameLobbyProps) {
  const [newGameId, setNewGameId] = useState("");

  const handleCreateGame = useCallback(() => {
    const gameId = newGameId.trim() || `game-${Date.now()}`;
    onCreateGame(gameId);
    setNewGameId("");
  }, [newGameId, onCreateGame]);

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Create Game Section */}
        <Card className="bg-linera-secondary border border-gray-700 mb-8">
          <CardBody className="p-6">
            <h2 className="text-xl font-bold text-linera-light mb-4">Create New Game</h2>
            <div className="flex gap-4">
              <Input
                placeholder="Enter game name (optional)"
                value={newGameId}
                onChange={(e) => setNewGameId(e.target.value)}
                classNames={{
                  input: "text-linera-light",
                  inputWrapper: "bg-gray-800 border-gray-700",
                }}
              />
              <Button
                color="primary"
                size="lg"
                isLoading={isCreating}
                onPress={handleCreateGame}
              >
                Create Game
              </Button>
            </div>
          </CardBody>
        </Card>

        {/* Available Games Section */}
        <Card className="bg-linera-secondary border border-gray-700">
          <CardBody className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-linera-light">Available Games</h2>
              <Button
                size="sm"
                variant="bordered"
                onPress={onRefresh}
              >
                Refresh
              </Button>
            </div>

            {availableGames.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-5xl mb-4">🌊</div>
                <p className="text-gray-400 mb-2">No games available</p>
                <p className="text-gray-500 text-sm">Create a new game or wait for someone to host one</p>
              </div>
            ) : (
              <div className="space-y-3">
                {availableGames.map((game) => (
                  <motion.div
                    key={game.gameId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-700 hover:border-gray-600 transition-colors"
                  >
                    <div>
                      <p className="text-linera-light font-medium">{game.gameId}</p>
                      <p className="text-gray-500 text-sm">
                        Host: {game.player1.slice(0, 8)}...
                      </p>
                    </div>
                    <Button
                      color="success"
                      isLoading={isJoining}
                      onPress={() => onJoinGame(game.gameId)}
                    >
                      Join Game
                    </Button>
                  </motion.div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        {/* How to Play */}
        <Card className="bg-linera-secondary border border-gray-700 mt-8">
          <CardBody className="p-6">
            <h2 className="text-xl font-bold text-linera-light mb-4">How to Play</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-4xl mb-2">1️⃣</div>
                <h3 className="text-linera-light font-medium mb-1">Create or Join</h3>
                <p className="text-gray-400 text-sm">
                  Create a new game or join an existing one
                </p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-2">2️⃣</div>
                <h3 className="text-linera-light font-medium mb-1">Place Ships</h3>
                <p className="text-gray-400 text-sm">
                  Strategically place your 5 ships on the board
                </p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-2">3️⃣</div>
                <h3 className="text-linera-light font-medium mb-1">Battle!</h3>
                <p className="text-gray-400 text-sm">
                  Take turns attacking to sink your opponent's fleet
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      </motion.div>
    </div>
  );
}
