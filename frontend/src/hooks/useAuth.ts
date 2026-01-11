import { useCallback } from "react";
import { useDynamicContext, useIsLoggedIn } from "@dynamic-labs/sdk-react-core";

export function useAuth() {
  const {
    sdkHasLoaded,
    primaryWallet,
    handleLogOut,
    setShowAuthFlow,
  } = useDynamicContext();

  const isLoggedIn = useIsLoggedIn();

  const showConnectWallet = useCallback(() => {
    setShowAuthFlow(true);
  }, [setShowAuthFlow]);

  return {
    sdkHasLoaded,
    primaryWallet,
    isLoggedIn,
    isAuthenticated: isLoggedIn && !!primaryWallet,
    address: primaryWallet?.address || null,
    handleLogOut,
    showConnectWallet,
  };
}
