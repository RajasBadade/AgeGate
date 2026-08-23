/**
 * Shared type definitions for AgeGate frontend
 */

export interface Credential {
  credentialId: string;
  dateOfBirth: string; // YYYY-MM-DD — private, never sent on-chain
  issuedAt: string;
  issuerPublicKey: string;
  signature: string;
}

export interface VerificationResult {
  meetsThreshold: boolean;
  threshold: number;
  timestamp: string;
  transactionHash?: string;
  contractAddress?: string;
}

export interface WalletState {
  connected: boolean;
  shieldedAddress: string | null;
  unshieldedAddress: string | null;
  network: string | null;
  dustBalance: string | null;
  walletInstalled: boolean;
}

export interface PrivacyInfo {
  privateData: string[];
  publicData: string[];
  onChainVisible: string[];
}
