/**
 * Wallet Hook
 * 
 * Manages Lace wallet connection state and interactions
 */

import { useState, useEffect, useCallback } from 'react';
import { WalletState } from '../types';
import { initializeLaceWallet, connectWallet, disconnectWallet, getWalletInfo } from '../lib/midnight';

export const useWallet = () => {
  const [walletState, setWalletState] = useState<WalletState>({
    connected: false,
    address: null,
    network: null,
    balance: null
  });
  
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Initialize wallet on mount
    const init = async () => {
      try {
        await initializeLaceWallet();
        
        // Check if already connected
        const info = await getWalletInfo();
        if (info) {
          setWalletState({
            connected: true,
            address: info.address,
            network: info.network,
            balance: info.balance
          });
        }
      } catch (err) {
        console.error('Failed to initialize wallet:', err);
      }
    };

    init();
  }, []);

  const connect = useCallback(async () => {
    setIsConnecting(true);
    setError(null);

    try {
      const info = await connectWallet();
      
      setWalletState({
        connected: true,
        address: info.address,
        network: info.network,
        balance: info.balance
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to connect wallet';
      setError(message);
      console.error('Wallet connection error:', err);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    try {
      await disconnectWallet();
      
      setWalletState({
        connected: false,
        address: null,
        network: null,
        balance: null
      });
      
      setError(null);
    } catch (err) {
      console.error('Wallet disconnection error:', err);
    }
  }, []);

  return {
    walletState,
    connect,
    disconnect,
    isConnecting,
    error
  };
};
