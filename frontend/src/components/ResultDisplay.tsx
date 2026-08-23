/**
 * Result Display Component
 * 
 * Shows the verification result (pass/fail) clearly
 */

import React from 'react';
import { VerificationResult } from '../types';

interface ResultDisplayProps {
  result: VerificationResult | null;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ result }) => {
  if (!result) {
    return (
      <div className="result-display result-waiting">
        <h2>Verification Result</h2>
        <p>Submit a credential to see the result</p>
      </div>
    );
  }

  return (
    <div className={`result-display ${result.meetsThreshold ? 'result-pass' : 'result-fail'}`}>
      <h2>Verification Result</h2>
      
      <div className="result-status">
        {result.meetsThreshold ? (
          <>
            <div className="status-icon">✅</div>
            <div className="status-text">
              <strong>PASS</strong>
              <p>Age meets or exceeds threshold of {result.threshold}+</p>
            </div>
          </>
        ) : (
          <>
            <div className="status-icon">❌</div>
            <div className="status-text">
              <strong>FAIL</strong>
              <p>Age does not meet threshold of {result.threshold}+</p>
            </div>
          </>
        )}
      </div>

      <div className="result-metadata">
        <div className="metadata-row">
          <span className="label">Verified at:</span>
          <span className="value">{new Date(result.timestamp).toLocaleString()}</span>
        </div>
        
        {result.transactionHash && (
          <div className="metadata-row">
            <span className="label">Transaction:</span>
            <code className="value tx-hash">{result.transactionHash}</code>
          </div>
        )}
      </div>

      <div className="result-note">
        <strong>Note:</strong> This result was computed using zero-knowledge proofs.
        Your date of birth was never revealed.
      </div>
    </div>
  );
};
