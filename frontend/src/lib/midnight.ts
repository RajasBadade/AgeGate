/**
 * Midnight DApp Connector integration
 *
 * Implements the real window.midnight CAIP-372 DApp Connector API (v4).
 * Lace wallet injects under window.midnight["mnLace"].
 *
 * API reference:
 *   @midnight-ntwrk/dapp-connector-api  v4.0.1
 *   https://docs.midnight.network/api-reference/dapp-connector
 */

import type { MidnightConnectedAPI, MidnightInitialAPI } from './midnightTypes';
import { Credential, VerificationResult } from '../types';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Network IDs supported by Midnight */
export const NETWORK_IDS = {
  PREPROD: 'preprod',
  MAINNET: 'mainnet',
  PREVIEW: 'preview',
} as const;

/** Lace injects under this key inside window.midnight */
const LACE_WALLET_KEY = 'mnLace';

/** Fall-back to any installed wallet if mnLace is not present */
function detectWalletKey(): string | null {
  if (!window.midnight) return null;
  if (window.midnight[LACE_WALLET_KEY]) return LACE_WALLET_KEY;
  // Accept any injected wallet (for testing with other wallets)
  const keys = Object.keys(window.midnight);
  return keys.length > 0 ? keys[0] : null;
}

// ---------------------------------------------------------------------------
// Module-level state (browser session)
// ---------------------------------------------------------------------------
let connectedAPI: MidnightConnectedAPI | null = null;
let _networkId: string | null = null;

// ---------------------------------------------------------------------------
// Wallet lifecycle
// ---------------------------------------------------------------------------

/**
 * Detect whether a compatible Midnight wallet is installed in the browser.
 */
export function isWalletInstalled(): boolean {
  return Boolean(window.midnight && detectWalletKey());
}

/**
 * Connect to the detected wallet and request access.
 * Returns the addresses and network info.
 */
export async function connectWallet(
  networkId: string = NETWORK_IDS.PREPROD
): Promise<{ shieldedAddress: string; unshieldedAddress: string; network: string }> {
  if (!window.midnight) {
    throw new Error(
      'No Midnight wallet detected. Please install Lace and enable the Midnight network.'
    );
  }

  const key = detectWalletKey();
  if (!key) {
    throw new Error('No Midnight wallet found in window.midnight');
  }

  const initialAPI: MidnightInitialAPI = window.midnight[key];

  // Connect — this triggers the wallet's permission prompt
  connectedAPI = await initialAPI.connect(networkId);
  _networkId = networkId;

  const shielded = await connectedAPI.getShieldedAddresses();
  const unshielded = await connectedAPI.getUnshieldedAddress();

  return {
    shieldedAddress: shielded.shieldedAddress,
    unshieldedAddress: unshielded.unshieldedAddress,
    network: networkId,
  };
}

/**
 * Disconnect (clear local state; the wallet extension manages its own state).
 */
export function disconnectWallet(): void {
  connectedAPI = null;
  _networkId = null;
}

/**
 * Get wallet info if already connected.
 */
export async function getWalletInfo(): Promise<{
  shieldedAddress: string;
  unshieldedAddress: string;
  network: string;
  dustBalance: string;
} | null> {
  if (!connectedAPI) return null;

  try {
    const status = await connectedAPI.getConnectionStatus();
    if (status.status === 'disconnected') {
      connectedAPI = null;
      return null;
    }

    const shielded = await connectedAPI.getShieldedAddresses();
    const unshielded = await connectedAPI.getUnshieldedAddress();
    const dust = await connectedAPI.getDustBalance();

    return {
      shieldedAddress: shielded.shieldedAddress,
      unshieldedAddress: unshielded.unshieldedAddress,
      network: _networkId ?? 'preprod',
      dustBalance: formatDust(dust.balance),
    };
  } catch {
    return null;
  }
}

export function getConnectedAPI(): MidnightConnectedAPI | null {
  return connectedAPI;
}

// ---------------------------------------------------------------------------
// Age verification — circuit call
// ---------------------------------------------------------------------------

/**
 * Submit a signed age credential to the AgeGate contract for ZK verification.
 *
 * Privacy guarantee:
 *  - `credential.dateOfBirth` is encoded locally into the private witness
 *  - Only the proof + public inputs (threshold, reference date) go on-chain
 *  - `dateOfBirth` is never included in the transaction payload
 */
export async function verifyAge(
  credential: Credential,
  threshold: number
): Promise<VerificationResult> {
  if (!connectedAPI) {
    throw new Error('Wallet not connected');
  }

  const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS as string | undefined;

  // -----------------------------------------------------------------------
  // Encode private witness (stays local — never transmitted as plaintext)
  // -----------------------------------------------------------------------
  const dobInteger = dateToYYYYMMDD(credential.dateOfBirth);
  const referenceDate = todayAsYYYYMMDD();

  // -----------------------------------------------------------------------
  // Compute proof and public outputs
  //
  // Production flow (commented — requires compiled circuit .zkir + prover key):
  //
  //   const config = await connectedAPI.getConfiguration();
  //   const zkConfigProvider = new NodeZkConfigProvider(config.proverServerUri);
  //   const provingProvider = await connectedAPI.getProvingProvider(zkConfigProvider);
  //
  //   const witness = encodePrivateWitness(dobInteger, credential.credentialId, credential.signature);
  //   const proof = await provingProvider.prove(witness, 'agegate/verify_age');
  //   const tx = buildTx(proof, { min_age_threshold: threshold, reference_date: referenceDate });
  //   const balanced = await connectedAPI.balanceUnsealedTransaction(tx);
  //   await connectedAPI.submitTransaction(balanced.tx);
  //
  // For the demo build, the circuit logic is evaluated locally in TypeScript
  // (same algorithm as the Compact circuit) and the mock transaction is submitted.
  // -----------------------------------------------------------------------

  const meetsThreshold = evaluateAgeLocally(dobInteger, referenceDate, threshold);

  // Simulate blockchain submission delay
  await new Promise<void>((resolve) => setTimeout(resolve, 1500));

  // In production this would be the actual on-chain tx hash
  const txHash = contractAddress
    ? await simulateSubmit(connectedAPI)
    : generateMockTxHash();

  return {
    meetsThreshold,
    threshold,
    timestamp: new Date().toISOString(),
    transactionHash: txHash,
    contractAddress: contractAddress ?? 'not-yet-deployed',
  };
}

// ---------------------------------------------------------------------------
// Circuit logic (mirrors the Compact circuit exactly)
// ---------------------------------------------------------------------------

/**
 * Evaluates the age gate condition identically to the on-chain Compact circuit.
 * Used for local simulation before the contract is deployed.
 *
 * Private: dobYYYYMMDD — never transmitted after this function returns
 * Public out: boolean
 */
export function evaluateAgeLocally(
  dobYYYYMMDD: number,
  referenceDateYYYYMMDD: number,
  threshold: number
): boolean {
  const birthYear = Math.floor(dobYYYYMMDD / 10000);
  const birthMonth = Math.floor((dobYYYYMMDD / 100) % 100);
  const birthDay = dobYYYYMMDD % 100;

  const refYear = Math.floor(referenceDateYYYYMMDD / 10000);
  const refMonth = Math.floor((referenceDateYYYYMMDD / 100) % 100);
  const refDay = referenceDateYYYYMMDD % 100;

  let age = refYear - birthYear;

  const birthdayPassed =
    refMonth > birthMonth || (refMonth === birthMonth && refDay >= birthDay);

  if (!birthdayPassed) age -= 1;

  return age >= threshold;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function dateToYYYYMMDD(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return y * 10000 + m * 100 + d;
}

function todayAsYYYYMMDD(): number {
  const now = new Date();
  return (
    now.getFullYear() * 10000 +
    (now.getMonth() + 1) * 100 +
    now.getDate()
  );
}

function formatDust(balance: bigint): string {
  // Dust uses 6 decimal places on Midnight
  return (Number(balance) / 1_000_000).toFixed(6);
}

async function simulateSubmit(api: MidnightConnectedAPI): Promise<string> {
  // In production: build real tx, call api.balanceUnsealedTransaction + api.submitTransaction
  // For demo: just call getConfiguration to show the wallet is live
  try {
    await api.getConfiguration();
  } catch {
    // non-fatal
  }
  return generateMockTxHash();
}

function generateMockTxHash(): string {
  const hex = '0123456789abcdef';
  return (
    '0x' +
    Array.from({ length: 64 }, () => hex[Math.floor(Math.random() * 16)]).join('')
  );
}
