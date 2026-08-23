/**
 * Main App Component
 * 
 * Orchestrates the entire age verification flow
 */

import React, { useState } from 'react';
import { WalletConnect } from './components/WalletConnect';
import { CredentialForm } from './components/CredentialForm';
import { ResultDisplay } from './components/ResultDisplay';
import { PrivacyPanel } from './components/PrivacyPanel';
import { useWallet } from './hooks/useWallet';
import { verifyAge } from './lib/midnight';
import { Credential, VerificationResult } from './types';
import './App.css';

function App() {
  const { walletState } = useWallet();
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerification = async (credential: Credential, threshold: number) => {
    setIsVerifying(true);
    
    try {
      const verificationResult = await verifyAge(credential, threshold);
      setResult(verificationResult);
    } catch (error) {
      console.error('Verification error:', error);
      throw error;
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🔒 AgeGate</h1>
        <p className="tagline">Private Age Verification on Midnight</p>
      </header>

      <main className="app-main">
        <section className="left-column">
          <WalletConnect />
          
          <CredentialForm
            onSubmit={handleVerification}
            isSubmitting={isVerifying}
            disabled={!walletState.connected}
          />
          
          <ResultDisplay result={result} />
        </section>

        <section className="right-column">
          <PrivacyPanel />
        </section>
      </main>

      <footer className="app-footer">
        <p>
          Built on <strong>Midnight</strong> blockchain • 
          Powered by <strong>Zero-Knowledge Proofs</strong>
        </p>
        <p className="footer-note">
          Demo for Midnight "New Moon to Full: Monthly Moonshots" Builder Program
        </p>
      </footer>
    </div>
  );
}

export default App;
