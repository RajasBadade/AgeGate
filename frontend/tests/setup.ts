/**
 * Vitest setup file
 *
 * Runs before every test file. Sets up:
 *  - @testing-library/jest-dom matchers
 *  - Mock of window.midnight (CAIP-372 DApp Connector API v4)
 */

import '@testing-library/jest-dom';
import { vi } from 'vitest';

// ---------------------------------------------------------------------------
// window.midnight mock — mirrors the real DApp Connector API v4 shape
// ---------------------------------------------------------------------------
const mockConnectedAPI = {
  getShieldedAddresses: vi.fn().mockResolvedValue({
    shieldedAddress: 'mn1shield_testaddr_abcdef1234567890',
    shieldedCoinPublicKey: 'coinpub_test',
    shieldedEncryptionPublicKey: 'encpub_test',
  }),
  getUnshieldedAddress: vi.fn().mockResolvedValue({
    unshieldedAddress: 'mn1unshield_testaddr_abcdef1234567890',
  }),
  getShieldedBalances: vi.fn().mockResolvedValue({}),
  getUnshieldedBalances: vi.fn().mockResolvedValue({}),
  getDustBalance: vi.fn().mockResolvedValue({ cap: BigInt(1_000_000), balance: BigInt(500_000) }),
  getConfiguration: vi.fn().mockResolvedValue({
    indexerUri: 'https://indexer.preprod.midnight.network',
    indexerWsUri: 'wss://indexer.preprod.midnight.network',
    substrateNodeUri: 'wss://rpc.preprod.midnight.network',
    networkId: 'preprod',
  }),
  getConnectionStatus: vi.fn().mockResolvedValue({ status: 'connected', networkId: 'preprod' }),
  submitTransaction: vi.fn().mockResolvedValue(undefined),
  hintUsage: vi.fn().mockResolvedValue(undefined),
};

const mockInitialAPI = {
  rdns: 'io.lace',
  name: 'Lace',
  icon: 'data:image/svg+xml,<svg/>',
  apiVersion: '4.0.1',
  connect: vi.fn().mockResolvedValue(mockConnectedAPI),
};

// Inject into global window
Object.assign(globalThis, {
  window: Object.assign(
    typeof globalThis.window === 'object' ? globalThis.window : {},
    {
      midnight: { mnLace: mockInitialAPI },
    }
  ),
});

// Also set directly on globalThis for environments where window === globalThis
if (!globalThis.midnight) {
  (globalThis as Record<string, unknown>).midnight = { mnLace: mockInitialAPI };
}
