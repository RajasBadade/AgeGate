/**
 * Mock Credential Issuer
 * 
 * Simulates a trusted authority (government ID system, KYC provider, etc.)
 * that signs age credentials using Ed25519 cryptographic signatures.
 * 
 * In production, this would be replaced by a real identity provider.
 */

import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

export interface Credential {
  credentialId: string;
  dateOfBirth: string; // Format: YYYY-MM-DD
  issuedAt: string;    // ISO 8601 timestamp
  issuerPublicKey: string;
  signature: string;
}

export interface IssuerKeyPair {
  publicKey: string;
  privateKey: string;
}

/**
 * Generate Ed25519 keypair for the issuer
 */
export function generateIssuerKeyPair(): IssuerKeyPair {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519', {
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
  });

  return {
    publicKey: publicKey,
    privateKey: privateKey
  };
}

/**
 * Load existing keypair from files or generate new one
 */
export function loadOrGenerateKeyPair(keyDir: string): IssuerKeyPair {
  const pubKeyPath = path.join(keyDir, 'issuer_public.pem');
  const privKeyPath = path.join(keyDir, 'issuer_private.pem');

  // Check if keys already exist
  if (fs.existsSync(pubKeyPath) && fs.existsSync(privKeyPath)) {
    console.log('Loading existing issuer keypair...');
    return {
      publicKey: fs.readFileSync(pubKeyPath, 'utf-8'),
      privateKey: fs.readFileSync(privKeyPath, 'utf-8')
    };
  }

  // Generate new keypair
  console.log('Generating new issuer keypair...');
  const keyPair = generateIssuerKeyPair();

  // Save keys
  if (!fs.existsSync(keyDir)) {
    fs.mkdirSync(keyDir, { recursive: true });
  }

  fs.writeFileSync(pubKeyPath, keyPair.publicKey);
  fs.writeFileSync(privKeyPath, keyPair.privateKey);
  console.log(`Keys saved to ${keyDir}/`);

  return keyPair;
}

/**
 * Convert date string to YYYYMMDD integer format
 */
export function dateToInteger(dateString: string): number {
  // Parse YYYY-MM-DD
  const parts = dateString.split('-');
  if (parts.length !== 3) {
    throw new Error('Invalid date format. Use YYYY-MM-DD');
  }

  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);

  // Validate
  if (year < 1900 || year > 2100) {
    throw new Error('Year must be between 1900 and 2100');
  }
  if (month < 1 || month > 12) {
    throw new Error('Month must be between 1 and 12');
  }
  if (day < 1 || day > 31) {
    throw new Error('Day must be between 1 and 31');
  }

  return year * 10000 + month * 100 + day;
}

/**
 * Generate a unique credential ID
 */
export function generateCredentialId(): string {
  return crypto.randomBytes(16).toString('hex');
}

/**
 * Sign a credential using the issuer's private key
 */
export function signCredential(
  dateOfBirth: string,
  credentialId: string,
  privateKey: string
): string {
  // Convert date to integer format (YYYYMMDD)
  const dobInteger = dateToInteger(dateOfBirth);

  // Create message to sign: credentialId || dateOfBirth
  // This matches the format expected by the Compact circuit
  const message = Buffer.concat([
    Buffer.from(credentialId, 'hex'),
    Buffer.alloc(8) // 64-bit integer for dobInteger
  ]);
  
  // Write dobInteger as big-endian 64-bit
  message.writeBigUInt64BE(BigInt(dobInteger), 16);

  // Sign the message
  const sign = crypto.createSign('SHA256');
  sign.update(message);
  sign.end();

  const signature = sign.sign(privateKey, 'base64');
  return signature;
}

/**
 * Issue a new credential for a given date of birth
 */
export function issueCredential(
  dateOfBirth: string,
  keyPair: IssuerKeyPair
): Credential {
  const credentialId = generateCredentialId();
  const signature = signCredential(dateOfBirth, credentialId, keyPair.privateKey);

  return {
    credentialId,
    dateOfBirth,
    issuedAt: new Date().toISOString(),
    issuerPublicKey: keyPair.publicKey,
    signature
  };
}

/**
 * Verify a credential signature
 */
export function verifyCredential(credential: Credential): boolean {
  try {
    const dobInteger = dateToInteger(credential.dateOfBirth);

    // Reconstruct message
    const message = Buffer.concat([
      Buffer.from(credential.credentialId, 'hex'),
      Buffer.alloc(8)
    ]);
    message.writeBigUInt64BE(BigInt(dobInteger), 16);

    // Verify signature
    const verify = crypto.createVerify('SHA256');
    verify.update(message);
    verify.end();

    return verify.verify(
      credential.issuerPublicKey,
      Buffer.from(credential.signature, 'base64')
    );
  } catch (error) {
    console.error('Verification failed:', error);
    return false;
  }
}

/**
 * Save credential to JSON file
 */
export function saveCredential(credential: Credential, outputPath: string): void {
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(
    outputPath,
    JSON.stringify(credential, null, 2),
    'utf-8'
  );
  console.log(`Credential saved to ${outputPath}`);
}

/**
 * Load credential from JSON file
 */
export function loadCredential(filePath: string): Credential {
  const data = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(data) as Credential;
}
