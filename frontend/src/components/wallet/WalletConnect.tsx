import React from "react";
import { Card, CardBody } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { motion } from "framer-motion";
import { DynamicWidget } from "@dynamic-labs/sdk-react-core";

interface WalletConnectProps {
  isAuthenticated: boolean;
  address: string | null;
  lineraInitialized: boolean;
  lineraLoading: boolean;
  chainId: string | null;
  owner: string | null;
  error: string | null;
}

export function WalletConnect({
  isAuthenticated,
  address,
  lineraInitialized,
  lineraLoading,
  chainId,
  owner,
  error,
}: WalletConnectProps) {
  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  if (!isAuthenticated) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-linera-secondary border border-gray-700">
          <CardBody className="p-6 text-center">
            <div className="text-4xl mb-4">🎮</div>
            <h3 className="text-lg font-semibold text-linera-light mb-2">
              Connect Your Wallet
            </h3>
            <p className="text-gray-400 mb-4">
              Connect your wallet to start playing Battleship on Linera.
            </p>
            <div className="flex justify-center">
              <DynamicWidget />
            </div>
          </CardBody>
        </Card>
      </motion.div>
    );
  }

  return (
    <Card className="bg-linera-secondary border border-gray-700">
      <CardBody className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0">
              <DynamicWidget />
            </div>
            <div>
              {address && (
                <p className="text-linera-light font-medium">
                  {formatAddress(address)}
                </p>
              )}
              <div className="flex items-center gap-2 mt-1">
                <Chip
                  size="sm"
                  color={lineraInitialized ? "success" : lineraLoading ? "warning" : "default"}
                  variant="flat"
                >
                  {lineraInitialized ? "Linera Connected" : lineraLoading ? "Connecting..." : "Pending"}
                </Chip>
                {chainId && (
                  <span className="text-xs text-gray-500">
                    Chain: {chainId.slice(0, 8)}...
                  </span>
                )}
              </div>
              {error && (
                <p className="text-red-400 text-xs mt-1">{error}</p>
              )}
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
