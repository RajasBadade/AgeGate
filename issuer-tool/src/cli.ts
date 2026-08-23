#!/usr/bin/env node

/**
 * CLI for the mock credential issuer
 * 
 * Usage:
 *   npm run generate -- --dob 1990-05-15 --output credentials/adult.json
 *   npm run verify -- --credential credentials/adult.json
 */

import * as path from 'path';
import {
  loadOrGenerateKeyPair,
  issueCredential,
  saveCredential,
  loadCredential,
  verifyCredential,
  dateToInteger
} from './issuer';

function printUsage() {
  console.log(`
AgeGate Credential Issuer CLI

Commands:
  generate    Issue a new age credential
  verify      Verify an existing credential
  keygen      Generate a new issuer keypair

Generate Options:
  --dob <YYYY-MM-DD>    Date of birth (required)
  --output <path>       Output file path (default: credentials/credential.json)

Verify Options:
  --credential <path>   Path to credential JSON file (required)

Examples:
  node cli.js generate --dob 1990-05-15 --output credentials/adult.json
  node cli.js verify --credential credentials/adult.json
  node cli.js keygen
  `);
}

function parseArgs(): { command: string; args: Record<string, string> } {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    return { command: '', args: {} };
  }

  const command = args[0];
  const parsedArgs: Record<string, string> = {};

  for (let i = 1; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      const key = args[i].substring(2);
      const value = args[i + 1];
      parsedArgs[key] = value;
      i++; // Skip next arg since we consumed it as value
    }
  }

  return { command, args: parsedArgs };
}

async function main() {
  const { command, args } = parseArgs();

  // Default key directory (relative to project root)
  const keyDir = path.join(process.cwd(), '..', 'keys');

  switch (command) {
    case 'generate': {
      if (!args.dob) {
        console.error('Error: --dob is required');
        console.log('Usage: generate --dob 1990-05-15 --output credentials/adult.json');
        process.exit(1);
      }

      const outputPath = args.output || path.join(process.cwd(), '..', 'credentials', 'credential.json');

      console.log('=== AgeGate Credential Issuer ===\n');
      console.log(`Issuing credential for date of birth: ${args.dob}`);
      console.log(`Output: ${outputPath}\n`);

      try {
        // Load or generate issuer keypair
        const keyPair = loadOrGenerateKeyPair(keyDir);

        // Issue credential
        const credential = issueCredential(args.dob, keyPair);

        // Save to file
        saveCredential(credential, outputPath);

        console.log('\n✅ Credential issued successfully!');
        console.log(`Credential ID: ${credential.credentialId}`);
        console.log(`Date of Birth (YYYYMMDD): ${dateToInteger(args.dob)}`);
        console.log(`Issued At: ${credential.issuedAt}`);

        // Verify it works
        const isValid = verifyCredential(credential);
        console.log(`Signature Valid: ${isValid ? '✓' : '✗'}`);
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        console.error(`\n❌ Error: ${message}`);
        process.exit(1);
      }
      break;
    }

    case 'verify': {
      if (!args.credential) {
        console.error('Error: --credential is required');
        console.log('Usage: verify --credential credentials/adult.json');
        process.exit(1);
      }

      console.log('=== AgeGate Credential Verifier ===\n');
      console.log(`Verifying credential: ${args.credential}\n`);

      try {
        const credential = loadCredential(args.credential);

        console.log(`Credential ID: ${credential.credentialId}`);
        console.log(`Date of Birth: ${credential.dateOfBirth}`);
        console.log(`Issued At: ${credential.issuedAt}`);

        const isValid = verifyCredential(credential);
        console.log(`\nSignature Valid: ${isValid ? '✅ YES' : '❌ NO'}`);

        process.exit(isValid ? 0 : 1);
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        console.error(`\n❌ Error: ${message}`);
        process.exit(1);
      }
      break;
    }

    case 'keygen': {
      console.log('=== AgeGate Keypair Generator ===\n');
      try {
        const keyPair = loadOrGenerateKeyPair(keyDir);
        console.log('\n✅ Keypair ready!');
        console.log(`\nPublic Key Preview:\n${keyPair.publicKey.substring(0, 100)}...`);
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        console.error(`\n❌ Error: ${message}`);
        process.exit(1);
      }
      break;
    }

    default:
      printUsage();
      break;
  }
}

main().catch(console.error);
