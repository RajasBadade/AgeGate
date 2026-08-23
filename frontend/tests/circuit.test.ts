/**
 * Unit tests for the age-gate circuit logic (TypeScript mirror of Compact circuit)
 *
 * These test evaluateAgeLocally() which uses exactly the same algorithm
 * as the deployed Compact contract's verify_age witness.
 *
 * Required test cases:
 *   1. Valid credential + age >= threshold → PASS
 *   2. Valid credential + age < threshold → FAIL
 *   3. Boundary: birthday falls exactly on reference date → PASS
 */

import { describe, it, expect } from 'vitest';
import { evaluateAgeLocally } from '../src/lib/midnight';

// Convenience: build a YYYYMMDD integer
const d = (y: number, m: number, day: number) => y * 10000 + m * 100 + day;

const REF = d(2026, 8, 23); // 2026-08-23 — today in this demo

describe('Circuit: evaluateAgeLocally', () => {

  // -------------------------------------------------------------------------
  // TEST CASE 1 — Valid credential, age >= threshold → PASS
  // -------------------------------------------------------------------------
  describe('age >= threshold → PASS', () => {
    it('33-year-old passes 18+ check', () => {
      const dob = d(1993, 3, 10); // 33 years old on 2026-08-23
      expect(evaluateAgeLocally(dob, REF, 18)).toBe(true);
    });

    it('25-year-old passes 21+ check', () => {
      const dob = d(2000, 5, 1); // 26 years old on 2026-08-23
      expect(evaluateAgeLocally(dob, REF, 21)).toBe(true);
    });

    it('birthday today → passes (exact threshold age)', () => {
      const dob = d(2008, 8, 23); // turns 18 exactly on 2026-08-23
      expect(evaluateAgeLocally(dob, REF, 18)).toBe(true);
    });

    it('birthday already passed this year → PASS', () => {
      const dob = d(2008, 1, 15); // turned 18 in January 2026
      expect(evaluateAgeLocally(dob, REF, 18)).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // TEST CASE 2 — Valid credential, age < threshold → FAIL
  // -------------------------------------------------------------------------
  describe('age < threshold → FAIL', () => {
    it('13-year-old fails 18+ check', () => {
      const dob = d(2013, 4, 20); // 13 years old
      expect(evaluateAgeLocally(dob, REF, 18)).toBe(false);
    });

    it('17-year-old fails 18+ check (birthday not yet this year)', () => {
      const dob = d(2009, 9, 1); // turns 17 in September 2026 — not yet 18
      expect(evaluateAgeLocally(dob, REF, 18)).toBe(false);
    });

    it('19-year-old fails 21+ check', () => {
      const dob = d(2007, 2, 28); // 19 years old
      expect(evaluateAgeLocally(dob, REF, 21)).toBe(false);
    });

    it('birthday tomorrow → still FAIL (not yet the threshold age)', () => {
      const dob = d(2008, 8, 24); // turns 18 tomorrow — today still 17
      expect(evaluateAgeLocally(dob, REF, 18)).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // TEST CASE 3 — Threshold boundary edge cases
  // -------------------------------------------------------------------------
  describe('boundary cases', () => {
    it('threshold = 0 → always PASS', () => {
      const dob = d(2020, 1, 1); // 6 years old
      expect(evaluateAgeLocally(dob, REF, 0)).toBe(true);
    });

    it('threshold exactly equals computed age → PASS (>=)', () => {
      const dob = d(2008, 8, 23); // exactly 18 today
      expect(evaluateAgeLocally(dob, REF, 18)).toBe(true);
    });

    it('threshold one above computed age → FAIL', () => {
      const dob = d(2008, 8, 24); // 17 years old today
      expect(evaluateAgeLocally(dob, REF, 18)).toBe(false);
    });
  });
});
