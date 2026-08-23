/**
 * ResultDisplay — shows PASS/FAIL and transaction metadata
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
        <p>Submit a credential to see the result.</p>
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
              <p>Age meets the {result.threshold}+ threshold</p>
            </div>
          </>
        ) : (
          <>
            <div className="status-icon">❌</div>
            <div className="status-text">
              <strong>FAIL</strong>
              <p>Age does not meet the {result.threshold}+ threshold</p>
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
            <span className="label">Tx hash:</span>
            <code className="value tx-hash">{result.transactionHash}</code>
          </div>
        )}
        {result.contractAddress && result.contractAddress !== 'not-yet-deployed' && (
          <div className="metadata-row">
            <span className="label">Contract:</span>
            <code className="value">{result.contractAddress}</code>
          </div>
        )}
      </div>

      <div className="result-note">
        <strong>Privacy note:</strong> Your date of birth was used only inside
        the zero-knowledge proof. It was never included in the transaction payload
        or stored on-chain.
      </div>
    </div>
  );
};
