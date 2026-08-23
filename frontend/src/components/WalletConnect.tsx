/**
 * WalletConnect component
 *
 * Handles Lace wallet (or any CAIP-372 Midnight wallet) connection.
 * Uses the real window.midnight DApp Connector API v4.
 */

import React from 'react';
import { useWallet } from '../hooks/useWallet';

export const WalletConnect: React.FC = () => {
  const { walletState, connect, disconnect, isConnecting, error } = useWallet();

  return (
    <div className="wallet-connect">
      <h2>Wallet Connection</h2>

      {!walletState.walletInstalled && (
        <div className="error-message">
          Lace wallet not detected.{' '}
          <a href="https://www.lace.io" target="_blank" rel="noreferrer">
            Install Lace
          </a>{' '}
          and enable the Midnight network, then refresh.
        </div>
      )}

      {!walletState.connected ? (
        <div className="wallet-disconnected">
          <p>Connect your Lace wallet to begin private age verification.</p>
          <button
            onClick={connect}
            disabled={isConnecting || !walletState.walletInstalled}
            className="connect-button"
          >
            {isConnecting ? 'Connecting…' : 'Connect Lace Wallet'}
          </button>

          {error && (
            <div className="error-message">
              <strong>Error:</strong> {error}
            </div>
          )}
        </div>
      ) : (
        <div className="wallet-connected">
          <div className="connection-status">✅ <strong>Connected</strong></div>

          <div className="wallet-info">
            <div className="info-row">
              <span className="label">Shielded address:</span>
              <code className="address">{truncate(walletState.shieldedAddress)}</code>
            </div>
            <div className="info-row">
              <span className="label">Unshielded address:</span>
              <code className="address">{truncate(walletState.unshieldedAddress)}</code>
            </div>
            <div className="info-row">
              <span className="label">Network:</span>
              <span className="value">{walletState.network}</span>
            </div>
            {walletState.dustBalance && (
              <div className="info-row">
                <span className="label">Dust balance:</span>
                <span className="value">{walletState.dustBalance} DUST</span>
              </div>
            )}
          </div>

          <button onClick={disconnect} className="disconnect-button">
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
};

function truncate(addr: string | null): string {
  if (!addr) return '—';
  if (addr.length <= 24) return addr;
  return addr.slice(0, 12) + '…' + addr.slice(-8);
}
