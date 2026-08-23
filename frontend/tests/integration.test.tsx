/**
 * Integration tests for AgeGate frontend
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';

describe('AgeGate Integration Tests', () => {
  it('renders the app header', () => {
    render(<App />);
    expect(screen.getByText(/AgeGate/i)).toBeInTheDocument();
    expect(screen.getByText(/Private Age Verification/i)).toBeInTheDocument();
  });

  it('shows wallet connect button when disconnected', () => {
    render(<App />);
    expect(screen.getByText(/Connect Lace Wallet/i)).toBeInTheDocument();
  });

  it('shows privacy panel with privacy guarantees', () => {
    render(<App />);
    
    expect(screen.getByText(/Privacy Model/i)).toBeInTheDocument();
    expect(screen.getByText(/What Stays Private/i)).toBeInTheDocument();
    expect(screen.getByText(/What Is Public/i)).toBeInTheDocument();
    expect(screen.getByText(/Date of birth/i)).toBeInTheDocument();
  });

  it('disables credential form when wallet is not connected', () => {
    render(<App />);
    
    const fileInput = screen.getByLabelText(/Load Signed Credential/i);
    expect(fileInput).toBeDisabled();
    
    const submitButton = screen.getByText(/Verify Age/i);
    expect(submitButton).toBeDisabled();
  });

  it('displays waiting state for result before verification', () => {
    render(<App />);
    expect(screen.getByText(/Submit a credential to see the result/i)).toBeInTheDocument();
  });

  it('renders all required components', () => {
    render(<App />);
    
    // Check all main sections exist
    expect(screen.getByText(/Wallet Connection/i)).toBeInTheDocument();
    expect(screen.getByText(/Age Verification/i)).toBeInTheDocument();
    expect(screen.getByText(/Verification Result/i)).toBeInTheDocument();
    expect(screen.getByText(/Privacy Model/i)).toBeInTheDocument();
  });

  it('shows minimum age threshold selector', () => {
    render(<App />);
    
    const select = screen.getByLabelText(/Minimum Age Threshold/i) as HTMLSelectElement;
    expect(select).toBeInTheDocument();
    
    // Check options
    expect(screen.getByText(/18\+/)).toBeInTheDocument();
    expect(screen.getByText(/21\+/)).toBeInTheDocument();
  });
});
