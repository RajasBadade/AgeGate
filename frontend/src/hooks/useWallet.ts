/**
 * useWallet hook
 *
 * Manages Midnight DApp Connector wallet state (Lace + any CAIP-372 wallet).
 * Uses the real window.midnight API (dapp-connector-api v4).
 */

import { useState, useEffect, useCallback } from 'react';
import { WalletState } from '../types';
import {
  isWalletInstalled,
  connectWallet as doConnect,
  disconnectWallet as doDisconnect,
  getWalletInfo,
  NETWORK_IDS,
} from '../lib/midnight';

export const useWallet = () => {
  const [walletState, setWalletState] = useState<WalletState>({
    connected: false,
    shieldedAddress: null,
    unshieldedAddress: null,
    network: null,
    dustBalance: null,
    walletInstalled: false,
  });
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // On mount: detect wallet and restore session if already connected
  useEffect(() => {
    const installed = isWalletInstalled();
    setWalletState((s) => ({ ...s, walletInstalled: installed }));

    if (!installed) return;

    getWalletInfo()
      .then((info) => {
        if (info) {
          setWalletState({
            connected: true,
            shieldedAddress: info.shieldedAddress,
            unshieldedAddress: info.unshieldedAddress,
            network: info.network,
            dustBalance: info.dustBalance,
            walletInstalled: true,
          });
        }
      })
      .catch(() => {
        /* wallet not yet connected — silent */
      });
  }, []);

  const connect = useCallback(async () => {
    setIsConnecting(true);
    setError(null);

    try {
      const info = await doConnect(NETWORK_IDS.PREPROD);

      // Fetch dust balance after connecting
      const full = await getWalletInfo();

      setWalletState({
        connected: true,
        shieldedAddress: info.shieldedAddress,
        unshieldedAddress: info.unshieldedAddress,
        network: info.network,
        dustBalance: full?.dustBalance ?? null,
        walletInstalled: true,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    doDisconnect();
    setWalletState((s) => ({
      connected: false,
      shieldedAddress: null,
      unshieldedAddress: null,
      network: null,
      dustBalance: null,
      walletInstalled: s.walletInstalled,
    }));
    setError(null);
  }, []);

  return { walletState, connect, disconnect, isConnecting, error };
};
