import React from "react";
import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { motion } from "framer-motion";

interface GameResultProps {
  isWinner: boolean;
  onPlayAgain: () => void;
}

export function GameResult({ isWinner, onPlayAgain }: GameResultProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 flex items-center justify-center bg-black/70 z-50"
    >
      <Card className="bg-linera-secondary border border-gray-700 max-w-md mx-4">
        <CardBody className="p-8 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className={`text-6xl mb-4 ${isWinner ? "text-green-500" : "text-red-500"}`}
          >
            {isWinner ? "🎉" : "💀"}
          </motion.div>

          <h2 className={`text-3xl font-bold mb-2 ${isWinner ? "text-green-400" : "text-red-400"}`}>
            {isWinner ? "Victory!" : "Defeat"}
          </h2>

          <p className="text-gray-400 mb-6">
            {isWinner
              ? "Congratulations! You've sunk all enemy ships!"
              : "Your fleet has been destroyed. Better luck next time!"}
          </p>

          <div className="flex flex-col gap-3">
            <Button
              color="primary"
              size="lg"
              onPress={onPlayAgain}
            >
              Play Again
            </Button>
          </div>
        </CardBody>
      </Card>
    </motion.div>
  );
}
