/**
 * Contract Tests for AgeGate Circuit
 * 
 * These tests verify the core circuit logic:
 * 1. Valid credential + age >= threshold → PASS
 * 2. Valid credential + age < threshold → FAIL
 * 3. Invalid/unsigned credential → REJECTED
 * 4. Replay attack prevention
 */

import { describe, it, expect, beforeAll } from '@jest/globals';

// Mock types for Compact runtime
// In production, these would come from @midnight-ntwrk/compact-runtime
type U64 = bigint;
type U8 = number;
type PublicKey = string;
type Signature = string;
type Bool = boolean;

// Mock contract state
class MockAgeGateContract {
  private ISSUER_PUBLIC_KEY: PublicKey = '';
  private used_credentials: Map<U64, Bool> = new Map();

  init(issuer_pubkey: PublicKey): void {
    this.ISSUER_PUBLIC_KEY = issuer_pubkey;
    this.used_credentials = new Map();
  }

  verify_age(
    date_of_birth: U64,
    credential_id: U64,
    issuer_signature: Signature,
    min_age_threshold: U8,
    reference_date: U64
  ): Bool {
    // Check replay attack
    if (this.used_credentials.get(credential_id)) {
      throw new Error('Credential already used');
    }
    this.used_credentials.set(credential_id, true);

    // Verify signature (mocked)
    if (!this.mockVerifySignature(issuer_signature)) {
      throw new Error('Invalid issuer signature');
    }

    // Calculate age
    const birth_year = Number(date_of_birth / BigInt(10000));
    const birth_month = Number((date_of_birth / BigInt(100)) % BigInt(100));
    const birth_day = Number(date_of_birth % BigInt(100));

    const ref_year = Number(reference_date / BigInt(10000));
    const ref_month = Number((reference_date / BigInt(100)) % BigInt(100));
    const ref_day = Number(reference_date % BigInt(100));

    let age = ref_year - birth_year;

    const birthday_passed = ref_month > birth_month || 
                            (ref_month === birth_month && ref_day >= birth_day);

    if (!birthday_passed) {
      age = age - 1;
    }

    return age >= min_age_threshold;
  }

  is_credential_used(credential_id: U64): Bool {
    return this.used_credentials.get(credential_id) || false;
  }

  private mockVerifySignature(signature: Signature): boolean {
    // For testing, accept any signature that's not "invalid"
    return signature !== 'invalid';
  }
}

describe('AgeGate Contract Tests', () => {
  let contract: MockAgeGateContract;
  const issuerPubKey = 'mock_issuer_public_key';
  const validSignature = 'valid_mock_signature';
  const invalidSignature = 'invalid';

  beforeAll(() => {
    contract = new MockAgeGateContract();
    contract.init(issuerPubKey);
  });

  describe('Test Case 1: Valid credential + age >= threshold → PASS', () => {
    it('should return true for adult with threshold 18', () => {
      // Date of birth: 1990-05-15 (33 years old in 2024)
      const dob = BigInt(19900515);
      const credentialId = BigInt(1001);
      const threshold = 18;
      const referenceDate = BigInt(20240101); // January 1, 2024

      const result = contract.verify_age(
        dob,
        credentialId,
        validSignature,
        threshold,
        referenceDate
      );

      expect(result).toBe(true);
    });

    it('should return true for 21+ verification with age 25', () => {
      // Date of birth: 1998-12-31 (25 years old in 2024)
      const dob = BigInt(19981231);
      const credentialId = BigInt(1002);
      const threshold = 21;
      const referenceDate = BigInt(20240101);

      const result = contract.verify_age(
        dob,
        credentialId,
        validSignature,
        threshold,
        referenceDate
      );

      expect(result).toBe(true);
    });

    it('should return true for exact threshold age', () => {
      // Date of birth: 2006-01-01 (exactly 18 in 2024)
      const dob = BigInt(20060101);
      const credentialId = BigInt(1003);
      const threshold = 18;
      const referenceDate = BigInt(20240101);

      const result = contract.verify_age(
        dob,
        credentialId,
        validSignature,
        threshold,
        referenceDate
      );

      expect(result).toBe(true);
    });
  });

  describe('Test Case 2: Valid credential + age < threshold → FAIL', () => {
    it('should return false for minor with threshold 18', () => {
      // Date of birth: 2010-08-20 (13 years old in 2024)
      const dob = BigInt(20100820);
      const credentialId = BigInt(2001);
      const threshold = 18;
      const referenceDate = BigInt(20240101);

      const result = contract.verify_age(
        dob,
        credentialId,
        validSignature,
        threshold,
        referenceDate
      );

      expect(result).toBe(false);
    });

    it('should return false when one day short of threshold', () => {
      // Date of birth: 2006-01-02 (17 years, 364 days old on 2024-01-01)
      const dob = BigInt(20060102);
      const credentialId = BigInt(2002);
      const threshold = 18;
      const referenceDate = BigInt(20240101);

      const result = contract.verify_age(
        dob,
        credentialId,
        validSignature,
        threshold,
        referenceDate
      );

      expect(result).toBe(false);
    });

    it('should return false for 19-year-old with 21+ threshold', () => {
      // Date of birth: 2004-06-15 (19 years old in 2024)
      const dob = BigInt(20040615);
      const credentialId = BigInt(2003);
      const threshold = 21;
      const referenceDate = BigInt(20240101);

      const result = contract.verify_age(
        dob,
        credentialId,
        validSignature,
        threshold,
        referenceDate
      );

      expect(result).toBe(false);
    });
  });

  describe('Test Case 3: Invalid/unsigned credential → REJECTED', () => {
    it('should reject credential with invalid signature', () => {
      const dob = BigInt(19900515);
      const credentialId = BigInt(3001);
      const threshold = 18;
      const referenceDate = BigInt(20240101);

      expect(() => {
        contract.verify_age(
          dob,
          credentialId,
          invalidSignature,
          threshold,
          referenceDate
        );
      }).toThrow('Invalid issuer signature');
    });
  });

  describe('Test Case 4: Replay Attack Prevention', () => {
    it('should reject reused credential', () => {
      const dob = BigInt(19900515);
      const credentialId = BigInt(4001);
      const threshold = 18;
      const referenceDate = BigInt(20240101);

      // First use should succeed
      const firstResult = contract.verify_age(
        dob,
        credentialId,
        validSignature,
        threshold,
        referenceDate
      );
      expect(firstResult).toBe(true);

      // Second use with same credential ID should fail
      expect(() => {
        contract.verify_age(
          dob,
          credentialId,
          validSignature,
          threshold,
          referenceDate
        );
      }).toThrow('Credential already used');
    });

    it('should track credential usage', () => {
      const credentialId = BigInt(4002);

      // Initially not used
      expect(contract.is_credential_used(credentialId)).toBe(false);

      // Use the credential
      const dob = BigInt(19900515);
      contract.verify_age(
        dob,
        credentialId,
        validSignature,
        18,
        BigInt(20240101)
      );

      // Now should be marked as used
      expect(contract.is_credential_used(credentialId)).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('should handle birthday not yet occurred this year', () => {
      // Date of birth: 2005-12-31
      // Reference date: 2024-06-01 (before birthday)
      // Should be 18 years old
      const dob = BigInt(20051231);
      const credentialId = BigInt(5001);
      const threshold = 18;
      const referenceDate = BigInt(20240601);

      const result = contract.verify_age(
        dob,
        credentialId,
        validSignature,
        threshold,
        referenceDate
      );

      expect(result).toBe(true);
    });

    it('should handle birthday already occurred this year', () => {
      // Date of birth: 2006-01-15
      // Reference date: 2024-06-01 (after birthday)
      // Should be 18 years old
      const dob = BigInt(20060115);
      const credentialId = BigInt(5002);
      const threshold = 18;
      const referenceDate = BigInt(20240601);

      const result = contract.verify_age(
        dob,
        credentialId,
        validSignature,
        threshold,
        referenceDate
      );

      expect(result).toBe(true);
    });
  });
});
