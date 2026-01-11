import { initialize, Faucet, Client, Wallet, Application } from "@linera/client";
import type { Wallet as DynamicWallet } from "@dynamic-labs/sdk-react-core";
import { DynamicSigner } from "./dynamic-signer";
import { LINERA_RPC_URL, BATTLESHIP_APP_ID, PREVIOUS_APP_IDS } from "../../../config/constants";

export interface LineraProvider {
  client: Client;
  wallet: Wallet;
  faucet: Faucet;
  address: string;
  chainId: string;
}

type NotifyCallback = () => void;

/**
 * Singleton adapter for managing Linera connection
 * Handles WASM module initialization, wallet management, and application queries
 */
export class LineraAdapter {
  private static instance: LineraAdapter | null = null;

  private provider: LineraProvider | null = null;
  private application: Application | null = null;
  private wasmInitPromise: Promise<unknown> | null = null;
  private connectPromise: Promise<LineraProvider> | null = null;
  private notifyCallbacks: Set<NotifyCallback> = new Set();
  private onConnectionChange?: () => void;

  private constructor() {}

  /**
   * Get the singleton instance
   */
  static getInstance(): LineraAdapter {
    if (!LineraAdapter.instance) {
      LineraAdapter.instance = new LineraAdapter();
    }
    return LineraAdapter.instance;
  }

  /**
   * Initialize the Linera adapter with a Dynamic wallet
   */
  async initialize(dynamicWallet: DynamicWallet): Promise<void> {
    if (this.provider) return;
    if (this.connectPromise) {
      await this.connectPromise;
      return;
    }

    if (!dynamicWallet) {
      throw new Error("Dynamic wallet is required for Linera connection");
    }

    try {
      this.connectPromise = (async () => {
        const { address } = dynamicWallet;
        console.log("🔗 Connecting with Dynamic wallet:", address);

        // Initialize WASM modules
        try {
          if (!this.wasmInitPromise) {
            this.wasmInitPromise = initialize();
          }
          await this.wasmInitPromise;
          console.log("✅ Linera WASM modules initialized successfully");
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          if (msg.includes("storage is already initialized")) {
            console.warn("⚠️ Linera storage already initialized; continuing without re-init");
          } else {
            throw e;
          }
        }

        // Create faucet and wallet
        const faucet = await new Faucet(LINERA_RPC_URL);
        const wallet = await faucet.createWallet();
        const chainId = await faucet.claimChain(wallet, address);

        // Create signer and client
        const signer = new DynamicSigner(dynamicWallet);
        const client = await new Client(wallet, signer, false);
        console.log("✅ Using Linera chain:", chainId);

        // Set up notifications
        client.onNotification((notification: unknown) => {
          const notif = notification as { reason?: { NewBlock?: unknown } };
          const newBlock = notif?.reason?.NewBlock;
          if (!newBlock) return;

          this.notifyCallbacks.forEach(callback => {
            try {
              callback();
            } catch (error) {
              console.error("Error in notification callback:", error);
            }
          });
        });

        this.provider = {
          client,
          wallet,
          faucet,
          chainId,
          address: dynamicWallet.address,
        };

        // Connect to application if APP_ID is configured
        await this.connectToApplication();

        console.log("🔄 Notifying connection state change (chain connected)");
        this.onConnectionChange?.();
        return this.provider;
      })();

      await this.connectPromise;
    } catch (error) {
      console.error("Failed to connect to Linera:", error);
      throw new Error(
        `Failed to connect to Linera network: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      this.connectPromise = null;
    }
  }

  /**
   * Connect to the Battleship application
   */
  private async connectToApplication(): Promise<void> {
    if (!this.provider) {
      throw new Error("Provider not initialized");
    }

    // Try current app ID first
    if (BATTLESHIP_APP_ID && (BATTLESHIP_APP_ID as string) !== "YOUR_DEPLOYED_APP_ID_HERE") {
      try {
        this.application = await this.provider.client.application(BATTLESHIP_APP_ID);
        console.log("✅ Connected to Battleship application:", BATTLESHIP_APP_ID);
        return;
      } catch (e) {
        console.warn("Failed to connect to current app, trying previous versions");
      }
    }

    // Try previous app IDs
    for (const appId of PREVIOUS_APP_IDS) {
      try {
        this.application = await this.provider.client.application(appId);
        console.log("✅ Connected to previous app version:", appId);
        return;
      } catch (e) {
        continue;
      }
    }

    // If no app ID configured, just log warning
    console.warn("⚠️ No Battleship application ID configured. Running in demo mode.");
  }

  /**
   * Query the application via GraphQL
   */
  async queryApplication<T>(query: object): Promise<T> {
    if (!this.application) {
      throw new Error("Application not connected");
    }

    const result = await this.application.query(JSON.stringify(query));
    const response = JSON.parse(result);
    console.log("✅ Linera application queried successfully:", response);
    return response;
  }


  /**
   * Subscribe to new block notifications
   */
  onNewBlock(callback: NotifyCallback): () => void {
    this.notifyCallbacks.add(callback);
    return () => {
      this.notifyCallbacks.delete(callback);
    };
  }

  /**
   * Get wallet info
   */
  async getWalletInfo(): Promise<{ chainId: string; owner: string } | null> {
    if (!this.provider) {
      return null;
    }
    return {
      chainId: this.provider.chainId,
      owner: this.provider.address,
    };
  }

  /**
   * Check if the adapter is initialized
   */
  isInitialized(): boolean {
    return this.provider !== null;
  }

  /**
   * Check if application is connected
   */
  isApplicationConnected(): boolean {
    return this.application !== null;
  }

  /**
   * Get the application instance
   */
  getApplication(): Application | null {
    return this.application;
  }

  /**
   * Set connection state change callback
   */
  onConnectionStateChange(callback: () => void): void {
    this.onConnectionChange = callback;
  }

  /**
   * Remove connection state change callback
   */
  offConnectionStateChange(): void {
    this.onConnectionChange = undefined;
  }

  /**
   * Reset the adapter (for logout)
   */
  reset(): void {
    this.application = null;
    this.provider = null;
    this.connectPromise = null;
    this.onConnectionChange?.();
  }
}

export const lineraAdapter = LineraAdapter.getInstance();
