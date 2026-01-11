import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { battleshipService } from "../lib/linera";
import type { Ship, GameSession, GameStatus } from "../types";
import { generateRandomPlacement } from "../lib/battleship";

interface UseBattleshipOptions {
  owner: string | null;
  isInitialized: boolean;
}

export function useBattleship({ owner, isInitialized }: UseBattleshipOptions) {
  const queryClient = useQueryClient();
  const [placingShips, setPlacingShips] = useState<Ship[]>([]);
  const [selectedShipType, setSelectedShipType] = useState<string | null>(null);
  const [isHorizontal, setIsHorizontal] = useState(true);

  // Query: Get available games
  const availableGamesQuery = useQuery({
    queryKey: ["availableGames"],
    queryFn: () => battleshipService.getAvailableGames(),
    enabled: isInitialized,
    staleTime: 10000,
    refetchInterval: 30000,
  });

  // Query: Get player's active game
  const activeGameQuery = useQuery({
    queryKey: ["activeGame", owner],
    queryFn: () => owner ? battleshipService.getPlayerActiveGame(owner) : null,
    enabled: isInitialized && !!owner,
    staleTime: 5000,
    refetchInterval: 5000,
  });

  // Query: Get player stats
  const playerStatsQuery = useQuery({
    queryKey: ["playerStats", owner],
    queryFn: () => owner ? battleshipService.getPlayerStats(owner) : { wins: 0, gamesPlayed: 0 },
    enabled: isInitialized && !!owner,
    staleTime: 60000,
  });

  // Mutation: Create game
  const createGameMutation = useMutation({
    mutationFn: (gameId: string) => battleshipService.createGame(gameId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeGame"] });
      queryClient.invalidateQueries({ queryKey: ["availableGames"] });
    },
  });

  // Mutation: Join game
  const joinGameMutation = useMutation({
    mutationFn: (gameId: string) => battleshipService.joinGame(gameId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeGame"] });
      queryClient.invalidateQueries({ queryKey: ["availableGames"] });
    },
  });

  // Mutation: Place ships
  const placeShipsMutation = useMutation({
    mutationFn: ({ gameId, ships }: { gameId: string; ships: Ship[] }) =>
      battleshipService.placeShips(gameId, ships),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeGame"] });
      setPlacingShips([]);
    },
  });

  // Mutation: Attack
  const attackMutation = useMutation({
    mutationFn: ({ gameId, x, y }: { gameId: string; x: number; y: number }) =>
      battleshipService.attack(gameId, x, y),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeGame"] });
    },
  });

  // Mutation: Forfeit
  const forfeitMutation = useMutation({
    mutationFn: (gameId: string) => battleshipService.forfeit(gameId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeGame"] });
      queryClient.invalidateQueries({ queryKey: ["playerStats"] });
    },
  });

  // Ship placement helpers
  const randomizePlacement = useCallback(() => {
    const ships = generateRandomPlacement();
    setPlacingShips(ships);
  }, []);

  const clearPlacement = useCallback(() => {
    setPlacingShips([]);
  }, []);

  const toggleOrientation = useCallback(() => {
    setIsHorizontal(prev => !prev);
  }, []);

  return {
    // Queries
    availableGames: availableGamesQuery.data || [],
    activeGame: activeGameQuery.data,
    playerStats: playerStatsQuery.data,
    isLoadingGames: availableGamesQuery.isLoading,
    isLoadingActiveGame: activeGameQuery.isLoading,

    // Mutations
    createGame: createGameMutation.mutate,
    joinGame: joinGameMutation.mutate,
    placeShips: placeShipsMutation.mutate,
    attack: attackMutation.mutate,
    forfeit: forfeitMutation.mutate,

    // Mutation states
    isCreating: createGameMutation.isPending,
    isJoining: joinGameMutation.isPending,
    isPlacing: placeShipsMutation.isPending,
    isAttacking: attackMutation.isPending,
    isForfeiting: forfeitMutation.isPending,

    // Ship placement
    placingShips,
    setPlacingShips,
    selectedShipType,
    setSelectedShipType,
    isHorizontal,
    setIsHorizontal,
    randomizePlacement,
    clearPlacement,
    toggleOrientation,

    // Refresh
    refetchActiveGame: activeGameQuery.refetch,
    refetchAvailableGames: availableGamesQuery.refetch,
  };
}
