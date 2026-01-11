import { useState, useEffect, useCallback } from "react";
import { useDynamicContext, useIsLoggedIn } from "@dynamic-labs/sdk-react-core";
import { lineraAdapter } from "../lib/linera";

interface LineraState {
  isInitialized: boolean;
  chainId: string | null;
  owner: string | null;
  isLoading: boolean;
  error: string | null;
}

export function useLinera() {
  const { primaryWallet, sdkHasLoaded } = useDynamicContext();
  const isLoggedIn = useIsLoggedIn();

  const [state, setState] = useState<LineraState>({
    isInitialized: false,
    chainId: null,
    owner: null,
    isLoading: false,
    error: null,
  });

  const initialize = useCallback(async () => {
    if (!primaryWallet || !isLoggedIn) {
      return;
    }

    if (state.isInitialized || state.isLoading) {
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // Pass the Dynamic wallet directly to the adapter
      await lineraAdapter.initialize(primaryWallet);

      const walletInfo = await lineraAdapter.getWalletInfo();

      setState({
        isInitialized: true,
        chainId: walletInfo?.chainId || null,
        owner: walletInfo?.owner || null,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error("Failed to initialize Linera:", error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : "Failed to initialize Linera",
      }));
    }
  }, [primaryWallet, isLoggedIn, state.isInitialized, state.isLoading]);

  const reset = useCallback(() => {
    lineraAdapter.reset();
    setState({
      isInitialized: false,
      chainId: null,
      owner: null,
      isLoading: false,
      error: null,
    });
  }, []);

  // Initialize when wallet is connected
  useEffect(() => {
    if (sdkHasLoaded && isLoggedIn && primaryWallet && !state.isInitialized && !state.isLoading) {
      initialize();
    }
  }, [sdkHasLoaded, isLoggedIn, primaryWallet, state.isInitialized, state.isLoading, initialize]);

  // Reset when wallet is disconnected
  useEffect(() => {
    if (sdkHasLoaded && !isLoggedIn && state.isInitialized) {
      reset();
    }
  }, [sdkHasLoaded, isLoggedIn, state.isInitialized, reset]);

  return {
    ...state,
    initialize,
    reset,
    isApplicationConnected: lineraAdapter.isApplicationConnected(),
  };
}
