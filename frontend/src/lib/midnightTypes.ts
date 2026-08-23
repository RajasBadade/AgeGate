/**
 * Lightweight local re-exports of @midnight-ntwrk/dapp-connector-api types
 *
 * Rather than importing the full package here (which requires bundler config),
 * we declare the minimal subset of types we actually use.  These are 1-to-1
 * with the published api.d.ts and will be replaced by the real package import
 * once the bundler is wired up for the production build.
 */

export type MidnightInitialAPI = {
  rdns: string;
  name: string;
  icon: string;
  apiVersion: string;
  connect: (networkId: string) => Promise<MidnightConnectedAPI>;
};

export type MidnightConnectedAPI = {
  getShieldedAddresses(): Promise<{
    shieldedAddress: string;
    shieldedCoinPublicKey: string;
    shieldedEncryptionPublicKey: string;
  }>;
  getUnshieldedAddress(): Promise<{ unshieldedAddress: string }>;
  getShieldedBalances(): Promise<Record<string, bigint>>;
  getUnshieldedBalances(): Promise<Record<string, bigint>>;
  getDustBalance(): Promise<{ cap: bigint; balance: bigint }>;
  getConfiguration(): Promise<MidnightConfiguration>;
  getConnectionStatus(): Promise<MidnightConnectionStatus>;
  submitTransaction(tx: string): Promise<void>;
  hintUsage(methodNames: string[]): Promise<void>;
};

export type MidnightConfiguration = {
  indexerUri: string;
  indexerWsUri: string;
  substrateNodeUri: string;
  networkId: string;
  proverServerUri?: string;
};

export type MidnightConnectionStatus =
  | { status: 'connected'; networkId: string }
  | { status: 'disconnected' };

// Lace injects under window.midnight with key "mnLace" on Midnight networks
declare global {
  interface Window {
    midnight?: Record<string, MidnightInitialAPI>;
  }
}
