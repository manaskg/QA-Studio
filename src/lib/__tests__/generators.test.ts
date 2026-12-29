import { describe, expect, it } from 'vitest';
import {
  formatDob,
  generateBankAccount16,
  generateDob,
  generatePanCandidate,
  generateSyntheticIndianPhone,
  generateTestEmail,
} from '../generators';
import {
  calculateAgeOnDate,
  isMajorDob,
  isMinorDob,
  isValidBankAccount16,
  isValidEmail,
  isValidIndianMobile,
  isValidIndianPan,
} from '../validators';

describe('Indian PAN generator & validator', () => {
  it('generates valid PANs with P as 4th char and excludes 0000', () => {
    for (let i = 0; i < 300; i += 1) {
      const pan = generatePanCandidate();
      expect(pan).toHaveLength(10);
      expect(pan[3]).toBe('P');
      expect(pan.slice(5, 9)).not.toBe('0000');
      expect(isValidIndianPan(pan)).toBe(true);
    }
  });

  it('respects a custom 5th character for KYC surname initial testing', () => {
    for (let i = 0; i < 20; i += 1) {
      const pan = generatePanCandidate('s');
      expect(pan[4]).toBe('S');
      expect(isValidIndianPan(pan)).toBe(true);
    }
  });

  it('rejects invalid PAN patterns including 0000 or non-P 4th char', () => {
    expect(isValidIndianPan('ABCDE1234F')).toBe(false);
    expect(isValidIndianPan('ABCPA0000F')).toBe(false);
    expect(isValidIndianPan('abcpa1234f')).toBe(false);
    expect(isValidIndianPan('ABCPA12345')).toBe(false);
  });
});

describe('Major / Minor DOB generator & validator', () => {
  const fixedToday = new Date(2026, 11, 29); // Dec 29, 2026

  it('generates Major DOBs >= 18 years old in DD-MM-YYYY by default', () => {
    for (let i = 0; i < 100; i += 1) {
      const result = generateDob('major', { referenceDate: fixedToday });
      expect(result.formatted).toMatch(/^\d{2}-\d{2}-\d{4}$/);
      expect(result.ageYears).toBeGreaterThanOrEqual(18);
      expect(result.category).toBe('major');
    }
  });

  it('generates Minor DOBs strictly < 18 years old', () => {
    for (let i = 0; i < 100; i += 1) {
      const result = generateDob('minor', { referenceDate: fixedToday });
      expect(result.formatted).toMatch(/^\d{2}-\d{2}-\d{4}$/);
      expect(result.ageYears).toBeLessThan(18);
      expect(result.ageYears).toBeGreaterThanOrEqual(0);
      expect(result.category).toBe('minor');
    }
  });

  it('avoids previously generated DOBs in excludeIsoDates', () => {
    const first = generateDob('major', { referenceDate: fixedToday });
    const excluded = new Set([first.isoDate]);
    const second = generateDob('major', {
      referenceDate: fixedToday,
      excludeIsoDates: excluded,
    });
    expect(second.isoDate).not.toBe(first.isoDate);
  });

  it('handles exact 18th birthday boundary accurately', () => {
    const exact18 = new Date(2008, 11, 29);
    const oneDayShort = new Date(2008, 11, 30);
    expect(calculateAgeOnDate(exact18, fixedToday)).toBe(18);
    expect(isMajorDob(exact18, fixedToday)).toBe(true);
    expect(calculateAgeOnDate(oneDayShort, fixedToday)).toBe(17);
    expect(isMinorDob(oneDayShort, fixedToday)).toBe(true);
  });

  it('formats DOB across all supported formats', () => {
    const sample = new Date(1995, 7, 14);
    expect(formatDob(sample, 'DDMMYYYY')).toBe('14081995');
    expect(formatDob(sample, 'DD/MM/YYYY')).toBe('14/08/1995');
    expect(formatDob(sample, 'DD-MM-YYYY')).toBe('14-08-1995');
    expect(formatDob(sample, 'YYYY-MM-DD')).toBe('1995-08-14');
  });
});

describe('Synthetic Indian Mobile, Email, and 16-digit Bank Account generators', () => {
  it('generates 10-digit synthetic mobile numbers starting with 6-9 without +91', () => {
    for (let i = 0; i < 100; i += 1) {
      const phone = generateSyntheticIndianPhone('any');
      expect(phone).toHaveLength(10);
      expect(phone.startsWith('+91')).toBe(false);
      expect(isValidIndianMobile(phone)).toBe(true);
      expect(phone.slice(1, 6)).toBe('00000');
    }

    expect(generateSyntheticIndianPhone('6').startsWith('6')).toBe(true);
    expect(generateSyntheticIndianPhone('9').startsWith('9')).toBe(true);
  });

  it('generates valid test emails with custom or default domains', () => {
    for (let i = 0; i < 50; i += 1) {
      const email = generateTestEmail('example.com');
      expect(isValidEmail(email)).toBe(true);
      expect(email.endsWith('@example.com')).toBe(true);
    }
  });

  it('generates strictly 16-digit bank account numbers', () => {
    for (let i = 0; i < 100; i += 1) {
      const account = generateBankAccount16();
      expect(account).toHaveLength(16);
      expect(isValidBankAccount16(account)).toBe(true);
      expect(account[0]).not.toBe('0');
    }
  });
});
