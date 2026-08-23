/**
 * Wallet Connect Component
 * 
 * Handles Lace wallet connection/disconnection and displays connection status
 */

import React from 'react';
import { useWallet } from '../hooks/useWallet';

export const WalletConnect: React.FC = () => {
  const { walletState, connect, disconnect, isConnecting, error } = useWallet();

  return (
    <div className="wallet-connect">
      <h2>Wallet Connection</h2>
      
      {!walletState.connected ? (
        <div className="wallet-disconnected">
          <p>Connect your Lace wallet to verify your age privately</p>
          <button 
            onClick={connect}
            disabled={isConnecting}
            className="connect-button"
          >
            {isConnecting ? 'Connecting...' : 'Connect Lace Wallet'}
          </button>
          
          {error && (
            <div className="error-message">
              <strong>Error:</strong> {error}
            </div>
          )}
        </div>
      ) : (
        <div className="wallet-connected">
          <div className="connection-status">
            ✅ <strong>Connected</strong>
          </div>
          
          <div className="wallet-info">
            <div className="info-row">
              <span className="label">Address:</span>
              <code className="address">{walletState.address}</code>
            </div>
            
            <div className="info-row">
              <span className="label">Network:</span>
              <span className="value">{walletState.network || 'Midnight Preprod'}</span>
            </div>
            
            {walletState.balance && (
              <div className="info-row">
                <span className="label">Balance:</span>
                <span className="value">{walletState.balance} MIDNIGHT</span>
              </div>
            )}
          </div>
          
          <button 
            onClick={disconnect}
            className="disconnect-button"
          >
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
};
