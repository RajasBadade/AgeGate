/**
 * Type definitions for AgeGate frontend
 */

export interface Credential {
  credentialId: string;
  dateOfBirth: string;
  issuedAt: string;
  issuerPublicKey: string;
  signature: string;
}

export interface VerificationResult {
  meetsThreshold: boolean;
  threshold: number;
  timestamp: string;
  transactionHash?: string;
}

export interface WalletState {
  connected: boolean;
  address: string | null;
  network: string | null;
  balance: string | null;
}

export interface PrivacyInfo {
  privateData: string[];
  publicData: string[];
  onChainVisible: string[];
}
