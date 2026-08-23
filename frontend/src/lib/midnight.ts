/**
 * Midnight.js Integration
 * 
 * Handles all interactions with the Midnight blockchain and Lace wallet
 */

import { Credential, VerificationResult } from '../types';

// Mock implementation for now - will be replaced with actual Midnight.js SDK calls
// once we have the deployed contract address and ABI

let walletInstance: any = null;
let contractInstance: any = null;

// Contract configuration (to be updated after deployment)
const CONTRACT_CONFIG = {
  address: process.env.VITE_CONTRACT_ADDRESS || 'TBD',
  network: 'preprod'
};

/**
 * Initialize Lace wallet connection
 */
export async function initializeLaceWallet(): Promise<void> {
  // Check if Lace is installed
  if (typeof window === 'undefined' || !(window as any).lace) {
    throw new Error('Lace wallet not found. Please install Lace extension.');
  }

  try {
    // Initialize Lace wallet API
    walletInstance = (window as any).lace;
    console.log('Lace wallet initialized');
  } catch (error) {
    console.error('Failed to initialize Lace wallet:', error);
    throw error;
  }
}

/**
 * Connect to Lace wallet
 */
export async function connectWallet(): Promise<{
  address: string;
  network: string;
  balance: string;
}> {
  if (!walletInstance) {
    await initializeLaceWallet();
  }

  try {
    // Request wallet connection
    const accounts = await walletInstance.enable();
    
    if (!accounts || accounts.length === 0) {
      throw new Error('No accounts found in wallet');
    }

    const address = accounts[0];
    
    // Get network info
    const networkId = await walletInstance.getNetworkId();
    const network = networkId === 0 ? 'Midnight Preprod' : 'Midnight Mainnet';
    
    // Get balance
    const balance = await walletInstance.getBalance();
    
    return {
      address,
      network,
      balance: formatBalance(balance)
    };
  } catch (error) {
    console.error('Failed to connect wallet:', error);
    throw new Error('Failed to connect to Lace wallet. Please try again.');
  }
}

/**
 * Disconnect wallet
 */
export async function disconnectWallet(): Promise<void> {
  walletInstance = null;
  contractInstance = null;
}

/**
 * Get current wallet info
 */
export async function getWalletInfo(): Promise<{
  address: string;
  network: string;
  balance: string;
} | null> {
  if (!walletInstance) {
    return null;
  }

  try {
    const accounts = await walletInstance.getAccounts();
    if (!accounts || accounts.length === 0) {
      return null;
    }

    const address = accounts[0];
    const networkId = await walletInstance.getNetworkId();
    const network = networkId === 0 ? 'Midnight Preprod' : 'Midnight Mainnet';
    const balance = await walletInstance.getBalance();

    return {
      address,
      network,
      balance: formatBalance(balance)
    };
  } catch (error) {
    console.error('Failed to get wallet info:', error);
    return null;
  }
}

/**
 * Submit credential for age verification
 */
export async function verifyAge(
  credential: Credential,
  threshold: number
): Promise<VerificationResult> {
  if (!walletInstance) {
    throw new Error('Wallet not connected');
  }

  try {
    // Parse date of birth to YYYYMMDD integer
    const dobInteger = dateToInteger(credential.dateOfBirth);
    
    // Get current date as reference
    const referenceDate = getCurrentDateInteger();
    
    // Prepare circuit inputs
    const privateInputs = {
      date_of_birth: dobInteger,
      credential_id: BigInt('0x' + credential.credentialId),
      issuer_signature: credential.signature
    };
    
    const publicInputs = {
      min_age_threshold: threshold,
      reference_date: referenceDate
    };

    // Call the contract's verify_age function
    // This will generate a zero-knowledge proof client-side
    // and submit only the proof + public inputs to the blockchain
    
    // TODO: Replace with actual Midnight.js contract call
    // const tx = await contractInstance.verify_age(privateInputs, publicInputs);
    // const receipt = await tx.wait();
    
    // MOCK IMPLEMENTATION FOR DEVELOPMENT
    const meetsThreshold = await mockVerifyAge(
      credential.dateOfBirth,
      threshold
    );
    
    const result: VerificationResult = {
      meetsThreshold,
      threshold,
      timestamp: new Date().toISOString(),
      transactionHash: '0x' + generateMockTxHash()
    };

    return result;
  } catch (error) {
    console.error('Age verification failed:', error);
    throw new Error('Failed to verify age. Please try again.');
  }
}

// ======================
// HELPER FUNCTIONS
// ======================

/**
 * Convert date string to YYYYMMDD integer
 */
function dateToInteger(dateString: string): number {
  const parts = dateString.split('-');
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);
  
  return year * 10000 + month * 100 + day;
}

/**
 * Get current date as YYYYMMDD integer
 */
function getCurrentDateInteger(): number {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  
  return year * 10000 + month * 100 + day;
}

/**
 * Format balance for display
 */
function formatBalance(balance: bigint | string): string {
  if (typeof balance === 'string') {
    return balance;
  }
  
  // Convert from smallest unit to MIDNIGHT tokens
  // Assuming 6 decimal places (adjust based on actual Midnight token decimals)
  const midnight = Number(balance) / 1_000_000;
  return midnight.toFixed(2);
}

/**
 * Generate mock transaction hash for development
 */
function generateMockTxHash(): string {
  return Array.from({ length: 64 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
}

/**
 * Mock age verification for development/testing
 */
async function mockVerifyAge(
  dateOfBirth: string,
  threshold: number
): Promise<boolean> {
  // Calculate actual age
  const dob = new Date(dateOfBirth);
  const today = new Date();
  
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  
  // Simulate blockchain delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  return age >= threshold;
}

/**
 * Load contract instance (to be called after deployment)
 */
export async function loadContract(address: string): Promise<void> {
  if (!walletInstance) {
    throw new Error('Wallet not connected');
  }

  try {
    // TODO: Load contract ABI and create instance
    // const abi = await fetch('/contract-abi.json').then(r => r.json());
    // contractInstance = new MidnightContract(address, abi, walletInstance);
    
    CONTRACT_CONFIG.address = address;
    console.log(`Contract loaded at ${address}`);
  } catch (error) {
    console.error('Failed to load contract:', error);
    throw error;
  }
}
