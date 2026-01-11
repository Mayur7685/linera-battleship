import React from "react";
import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Spinner } from "@heroui/spinner";
import { motion } from "framer-motion";
import type { GameSession } from "../../types";

interface WaitingRoomProps {
  game: GameSession;
  onCancel: () => void;
}

export function WaitingRoom({ game, onCancel }: WaitingRoomProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md mx-auto"
    >
      <Card className="bg-linera-secondary border border-gray-700">
        <CardBody className="p-8 text-center">
          <div className="mb-6">
            <Spinner size="lg" color="primary" />
          </div>

          <h2 className="text-2xl font-bold text-linera-light mb-2">
            Waiting for Opponent
          </h2>

          <p className="text-gray-400 mb-6">
            Share this game ID with a friend:
          </p>

          <div className="bg-gray-800 rounded-lg p-4 mb-6">
            <p className="text-xl font-mono text-linera-primary break-all">
              {game.gameId}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <Button
              variant="bordered"
              onPress={() => {
                navigator.clipboard.writeText(game.gameId);
              }}
            >
              Copy Game ID
            </Button>
            <Button
              color="danger"
              variant="bordered"
              onPress={onCancel}
            >
              Cancel Game
            </Button>
          </div>

          <motion.div
            className="mt-8 flex justify-center gap-2"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <span className="text-2xl">🚢</span>
            <span className="text-2xl">🌊</span>
            <span className="text-2xl">🚢</span>
          </motion.div>
        </CardBody>
      </Card>
    </motion.div>
  );
}
