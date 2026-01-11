import React from "react";
import { Spinner } from "@heroui/spinner";
import { motion } from "framer-motion";

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message = "Loading..." }: LoadingScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center min-h-[400px]"
    >
      <div className="relative mb-6">
        <div className="text-6xl mb-4">⚓</div>
        <Spinner size="lg" color="primary" />
      </div>
      <p className="text-gray-400 text-lg">{message}</p>
    </motion.div>
  );
}
