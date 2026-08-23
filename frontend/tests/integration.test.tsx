/**
 * Integration tests for AgeGate frontend
 *
 * Tests the rendered component tree end-to-end, using the mock wallet
 * set up in tests/setup.ts.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../src/App';

describe('AgeGate — App renders correctly', () => {
  it('renders the app header', () => {
    render(<App />);
    expect(screen.getByText(/AgeGate/i)).toBeInTheDocument();
    expect(screen.getByText(/Private Age Verification on Midnight/i)).toBeInTheDocument();
  });

  it('shows Connect Lace Wallet button when wallet not connected', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: /Connect Lace Wallet/i })).toBeInTheDocument();
  });

  it('disables credential form inputs when wallet is not connected', () => {
    render(<App />);
    const fileInput = screen.getByLabelText(/Load Signed Credential/i);
    expect(fileInput).toBeDisabled();
  });

  it('disables Verify Age button when no credential loaded', () => {
    render(<App />);
    const btn = screen.getByRole('button', { name: /Verify Age/i });
    expect(btn).toBeDisabled();
  });

  it('shows the waiting result placeholder', () => {
    render(<App />);
    expect(screen.getByText(/Submit a credential to see the result/i)).toBeInTheDocument();
  });

  it('renders all four main sections', () => {
    render(<App />);
    expect(screen.getByText(/Wallet Connection/i)).toBeInTheDocument();
    // Use getAllBy when the text appears in multiple places (e.g., heading + form label)
    const ageVerificationEls = screen.getAllByText(/Age Verification/i);
    expect(ageVerificationEls.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Verification Result/i)).toBeInTheDocument();
    expect(screen.getByText(/Privacy Model/i)).toBeInTheDocument();
  });

  it('renders all threshold options', () => {
    render(<App />);
    // Use getAllBy — "18+" appears in both the <option> and the Privacy Panel
    expect(screen.getAllByText(/13\+/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/18\+/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/21\+/).length).toBeGreaterThanOrEqual(1);
  });

  it('shows Privacy Panel with correct private/public categories', () => {
    render(<App />);
    expect(screen.getByText(/What Stays Private/i)).toBeInTheDocument();
    expect(screen.getByText(/What Is Public/i)).toBeInTheDocument();
    // "Date of birth" appears in multiple places — just check at least one exists
    expect(screen.getAllByText(/Date of birth/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Minimum age threshold/i).length).toBeGreaterThanOrEqual(1);
  });
});
