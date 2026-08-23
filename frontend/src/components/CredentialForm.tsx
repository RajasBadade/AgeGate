/**
 * Credential Form Component
 * 
 * Allows users to load a signed credential and submit it for age verification
 */

import React, { useState } from 'react';
import { Credential } from '../types';

interface CredentialFormProps {
  onSubmit: (credential: Credential, threshold: number) => Promise<void>;
  isSubmitting: boolean;
  disabled?: boolean;
}

export const CredentialForm: React.FC<CredentialFormProps> = ({
  onSubmit,
  isSubmitting,
  disabled = false
}) => {
  const [credential, setCredential] = useState<Credential | null>(null);
  const [threshold, setThreshold] = useState<number>(18);
  const [error, setError] = useState<string>('');

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        
        // Validate credential structure
        if (!json.credentialId || !json.dateOfBirth || !json.signature) {
          throw new Error('Invalid credential format');
        }
        
        setCredential(json);
        setError('');
      } catch (err) {
        setError('Failed to parse credential file. Please check the format.');
        setCredential(null);
      }
    };
    
    reader.readAsText(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!credential) {
      setError('Please load a credential first');
      return;
    }

    if (threshold < 1 || threshold > 100) {
      setError('Threshold must be between 1 and 100');
      return;
    }

    try {
      await onSubmit(credential, threshold);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    }
  };

  return (
    <div className="credential-form">
      <h2>Age Verification</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="credential-file">
            Load Signed Credential:
          </label>
          <input
            id="credential-file"
            type="file"
            accept=".json"
            onChange={handleFileUpload}
            disabled={disabled || isSubmitting}
          />
          
          {credential && (
            <div className="credential-preview">
              <strong>✓ Credential loaded</strong>
              <div className="credential-details">
                <div>ID: {credential.credentialId.substring(0, 16)}...</div>
                <div>Issued: {new Date(credential.issuedAt).toLocaleDateString()}</div>
              </div>
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="threshold">
            Minimum Age Threshold:
          </label>
          <select
            id="threshold"
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            disabled={disabled || isSubmitting}
          >
            <option value={13}>13+ (Teen platforms)</option>
            <option value={16}>16+ (EU data consent)</option>
            <option value={18}>18+ (Adult content)</option>
            <option value={21}>21+ (Alcohol/gambling)</option>
            <option value={25}>25+ (Car rental)</option>
          </select>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={disabled || isSubmitting || !credential}
          className="submit-button"
        >
          {isSubmitting ? 'Verifying...' : 'Verify Age (Private)'}
        </button>
      </form>

      <div className="info-box">
        <strong>🔒 Privacy Guarantee:</strong>
        <p>
          Your date of birth will never leave this device as plaintext.
          Only a zero-knowledge proof will be submitted to the blockchain.
        </p>
      </div>
    </div>
  );
};
