import React, { useCallback } from "react";
import { useAuth, useLinera, useBattleship } from "./hooks";
import { Header, LoadingScreen } from "./components/common";
import { WalletConnect } from "./components/wallet";
import {
  GameLobby,
  ShipPlacement,
  BattleView,
  WaitingRoom,
} from "./components/game";
import type { Ship } from "./types";

export function App() {
  const { isAuthenticated, address } = useAuth();

  const {
    isInitialized: lineraInitialized,
    chainId,
    owner,
    isLoading: lineraLoading,
    error: lineraError,
    isApplicationConnected,
  } = useLinera();

  const {
    availableGames,
    activeGame,
    playerStats,
    isLoadingGames,
    isLoadingActiveGame,
    createGame,
    joinGame,
    placeShips,
    attack,
    forfeit,
    isCreating,
    isJoining,
    isPlacing,
    isAttacking,
    isForfeiting,
    refetchAvailableGames,
  } = useBattleship({ owner, isInitialized: lineraInitialized && isApplicationConnected });

  const handlePlaceShips = useCallback(
    (ships: Ship[]) => {
      if (activeGame) {
        placeShips({ gameId: activeGame.gameId, ships });
      }
    },
    [activeGame, placeShips]
  );

  const handleAttack = useCallback(
    (x: number, y: number) => {
      if (activeGame) {
        attack({ gameId: activeGame.gameId, x, y });
      }
    },
    [activeGame, attack]
  );

  const handleForfeit = useCallback(() => {
    if (activeGame) {
      forfeit(activeGame.gameId);
    }
  }, [activeGame, forfeit]);

  const handlePlayAgain = useCallback(() => {
    refetchAvailableGames();
  }, [refetchAvailableGames]);

  // Determine game state and render appropriate view
  const renderGameContent = () => {
    // Not connected yet
    if (!isAuthenticated || !lineraInitialized) {
      return null;
    }

    // Loading states
    if (lineraLoading || isLoadingActiveGame) {
      return <LoadingScreen message="Connecting to Linera..." />;
    }

    // Application not connected
    if (!isApplicationConnected) {
      return (
        <div className="text-center p-8">
          <div className="text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-linera-light mb-2">
            Application Not Deployed
          </h2>
          <p className="text-gray-400 mb-4">
            The Battleship smart contract has not been deployed yet.
          </p>
          <p className="text-gray-500 text-sm">
            Deploy the contract and update BATTLESHIP_APP_ID in config/constants.ts
          </p>
        </div>
      );
    }

    // Error state
    if (lineraError) {
      return (
        <div className="text-center text-red-400 p-8">
          <p>Error: {lineraError}</p>
        </div>
      );
    }

    // No active game - show lobby
    if (!activeGame) {
      return (
        <GameLobby
          availableGames={availableGames}
          onCreateGame={createGame}
          onJoinGame={joinGame}
          isCreating={isCreating}
          isJoining={isJoining}
          onRefresh={refetchAvailableGames}
        />
      );
    }

    // Game state handling
    const isPlayer1 = activeGame.player1 === owner;
    const myBoard = isPlayer1 ? activeGame.player1Board : activeGame.player2Board;

    switch (activeGame.status) {
      case "WaitingForPlayer":
        return (
          <WaitingRoom
            game={activeGame}
            onCancel={handleForfeit}
          />
        );

      case "PlacingShips":
        // Check if I've already placed ships
        if (myBoard && myBoard.ships.length > 0) {
          return (
            <div className="text-center p-8">
              <div className="text-4xl mb-4">⏳</div>
              <h2 className="text-xl font-bold text-linera-light mb-2">
                Ships Placed!
              </h2>
              <p className="text-gray-400">
                Waiting for opponent to place their ships...
              </p>
            </div>
          );
        }
        return (
          <ShipPlacement
            onPlaceShips={handlePlaceShips}
            isSubmitting={isPlacing}
          />
        );

      case "InProgress":
      case "Completed":
        return (
          <BattleView
            game={activeGame}
            isPlayer1={isPlayer1}
            myOwner={owner!}
            onAttack={handleAttack}
            onForfeit={handleForfeit}
            isAttacking={isAttacking}
            isForfeiting={isForfeiting}
            onPlayAgain={handlePlayAgain}
          />
        );

      default:
        return <LoadingScreen message="Loading game..." />;
    }
  };

  return (
    <div className="min-h-screen bg-linera-dark text-linera-light">
      <Header playerStats={playerStats} />

      <main className="container mx-auto px-4 py-8">
        {/* Wallet Connection */}
        <div className="mb-8 max-w-xl mx-auto">
          <WalletConnect
            isAuthenticated={isAuthenticated}
            address={address}
            lineraInitialized={lineraInitialized}
            lineraLoading={lineraLoading}
            chainId={chainId}
            owner={owner}
            error={lineraError}
          />
        </div>

        {/* Game Content */}
        {renderGameContent()}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-4 mt-auto">
        <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
          Powered by Linera • Built with Dynamic Labs
        </div>
      </footer>
    </div>
  );
}
