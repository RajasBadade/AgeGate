/**
 * Privacy Panel Component
 * 
 * Displays what data stays private vs. what is public on-chain
 * This is a key requirement for demonstrating observable privacy behavior
 */

import React from 'react';
import { PrivacyInfo } from '../types';

interface PrivacyPanelProps {
  info?: PrivacyInfo;
}

const defaultPrivacyInfo: PrivacyInfo = {
  privateData: [
    'Date of birth (never transmitted)',
    'Exact age (never calculated publicly)',
    'Credential signature (zero-knowledge proof only)',
    'Credential ID (stays in private witness)'
  ],
  publicData: [
    'Minimum age threshold (e.g., 18+)',
    'Pass/Fail result (boolean only)',
    'Wallet address (standard blockchain data)',
    'Transaction timestamp'
  ],
  onChainVisible: [
    'Verification occurred: YES',
    'Result: PASS or FAIL',
    'Threshold checked: [number]',
    'User address: [wallet address]'
  ]
};

export const PrivacyPanel: React.FC<PrivacyPanelProps> = ({ info = defaultPrivacyInfo }) => {
  return (
    <div className="privacy-panel">
      <h2>🔒 Privacy Model</h2>
      
      <div className="privacy-section">
        <h3 className="privacy-heading private">
          ✅ What Stays Private (Zero-Knowledge)
        </h3>
        <ul className="privacy-list">
          {info.privateData.map((item, index) => (
            <li key={index} className="private-item">
              <span className="bullet">🔐</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="privacy-section">
        <h3 className="privacy-heading public">
          ⚠️ What Is Public
        </h3>
        <ul className="privacy-list">
          {info.publicData.map((item, index) => (
            <li key={index} className="public-item">
              <span className="bullet">👁️</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="privacy-section">
        <h3 className="privacy-heading onchain">
          ⛓️ On-Chain Observer Can See
        </h3>
        <ul className="privacy-list">
          {info.onChainVisible.map((item, index) => (
            <li key={index} className="onchain-item">
              <span className="bullet">🔍</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="privacy-guarantee">
        <strong>Privacy Guarantee:</strong>
        <p>
          An observer monitoring the blockchain can see that you passed age verification
          for a specific threshold, but they <strong>cannot</strong> determine your actual
          date of birth, exact age, or any other credential details. This is cryptographically
          enforced by zero-knowledge proofs.
        </p>
      </div>
    </div>
  );
};
