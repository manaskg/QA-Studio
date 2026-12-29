import type { DobCategory, DobFormat, DobResult, PhoneStartDigit } from '../types/qa';
import { calculateAgeOnDate, isMajorDob, isMinorDob } from './validators';

const UPPERCASE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const MOBILE_PREFIXES = ['6', '7', '8', '9'] as const;

const QA_FIRST_NAMES = [
  'aarav',
  'ananya',
  'rohan',
  'priya',
  'vikram',
  'sneha',
  'kabir',
  'meera',
  'arjun',
  'diya',
  'rahul',
  'kavya',
  'siddharth',
  'nisha',
  'aditya',
  'pooja',
];

const QA_LAST_NAMES = [
  'sharma',
  'mehta',
  'patel',
  'iyer',
  'nair',
  'verma',
  'kulkarni',
  'joshi',
  'singh',
  'rao',
  'desai',
  'malhotra',
];

function randomInt(minInclusive: number, maxInclusive: number): number {
  return Math.floor(Math.random() * (maxInclusive - minInclusive + 1)) + minInclusive;
}

function randomChar(chars: string): string {
  return chars[randomInt(0, chars.length - 1)];
}

/**
 * Generates a syntactically valid Indian Individual PAN candidate:
 * [A-Z]{3}P[A-Z](0001-9999)[A-Z]
 */
export function generatePanCandidate(fifthChar?: string): string {
  const normalizedFifth = fifthChar?.trim().toUpperCase();
  const fifth =
    normalizedFifth && /^[A-Z]$/.test(normalizedFifth)
      ? normalizedFifth
      : randomChar(UPPERCASE_ALPHABET);

  const firstThree =
    randomChar(UPPERCASE_ALPHABET) +
    randomChar(UPPERCASE_ALPHABET) +
    randomChar(UPPERCASE_ALPHABET);

  const digits = String(randomInt(1, 9999)).padStart(4, '0');
  const last = randomChar(UPPERCASE_ALPHABET);

  return `${firstThree}P${fifth}${digits}${last}`;
}

export function formatDob(date: Date, format: DobFormat): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear());

  switch (format) {
    case 'DDMMYYYY':
      return `${day}${month}${year}`;
    case 'DD/MM/YYYY':
      return `${day}/${month}/${year}`;
    case 'DD-MM-YYYY':
      return `${day}-${month}-${year}`;
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;
  }
}

export function formatIsoDate(date: Date): string {
  return formatDob(date, 'YYYY-MM-DD');
}

export interface GenerateDobOptions {
  format?: DobFormat;
  excludeIsoDates?: Set<string>;
  referenceDate?: Date;
}

/**
 * Generates a random Date of Birth strictly matching Major (>=18) or Minor (<18),
 * avoiding dates in `excludeIsoDates` for per-user non-repeat behavior.
 */
export function generateDob(category: DobCategory, options: GenerateDobOptions = {}): DobResult {
  const format = options.format ?? 'DD-MM-YYYY';
  const ref = options.referenceDate ?? new Date();
  const today = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());

  const minDate =
    category === 'major'
      ? new Date(today.getFullYear() - 70, today.getMonth(), today.getDate())
      : new Date(today.getFullYear() - 18, today.getMonth(), today.getDate() + 1);

  const maxDate =
    category === 'major'
      ? new Date(today.getFullYear() - 18, today.getMonth(), today.getDate() - 1)
      : new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());

  const minMs = minDate.getTime();
  const maxMs = maxDate.getTime();

  for (let attempt = 0; attempt < 100; attempt += 1) {
    const randomMs = minMs + Math.floor(Math.random() * (maxMs - minMs + 1));
    const candidate = new Date(randomMs);
    const normalized = new Date(candidate.getFullYear(), candidate.getMonth(), candidate.getDate());

    const validCategory =
      category === 'major' ? isMajorDob(normalized, today) : isMinorDob(normalized, today);

    if (!validCategory) {
      continue;
    }

    const isoDate = formatIsoDate(normalized);
    if (options.excludeIsoDates?.has(isoDate) && attempt < 85) {
      continue;
    }

    return {
      formatted: formatDob(normalized, format),
      format,
      isoDate,
      ageYears: calculateAgeOnDate(normalized, today),
      category,
    };
  }

  // Deterministic fallback guaranteed to satisfy category boundaries
  const fallback = category === 'major' ? minDate : maxDate;
  return {
    formatted: formatDob(fallback, format),
    format,
    isoDate: formatIsoDate(fallback),
    ageYears: calculateAgeOnDate(fallback, today),
    category,
  };
}

/**
 * Generates a 10-digit synthetic Indian mobile number starting with 6, 7, 8, or 9 (no +91).
 * Uses a zero-padded synthetic middle block ([6-9]00000xxxx) so it passes ^[6-9]\d{9}$ validation
 * without colliding with active commercial subscriber numbers.
 */
export function generateSyntheticIndianPhone(startDigit: PhoneStartDigit = 'any'): string {
  const prefix =
    startDigit === 'any'
      ? MOBILE_PREFIXES[randomInt(0, MOBILE_PREFIXES.length - 1)]
      : startDigit;

  const suffix = String(randomInt(1, 9999)).padStart(4, '0');
  return `${prefix}00000${suffix}`;
}

/**
 * Generates a clean synthetic test email address suitable for QA flows.
 */
export function generateTestEmail(domain = 'example.com'): string {
  const cleanDomain = domain.trim().replace(/^@+/, '').toLowerCase() || 'example.com';
  const first = QA_FIRST_NAMES[randomInt(0, QA_FIRST_NAMES.length - 1)];
  const last = QA_LAST_NAMES[randomInt(0, QA_LAST_NAMES.length - 1)];
  const tag = randomInt(1000, 99999);
  return `${first}.${last}.qa${tag}@${cleanDomain}`;
}

/**
 * Generates a 16-digit numeric bank account number (starts with 1-9 so leading digits are preserved).
 */
export function generateBankAccount16(): string {
  let digits = String(randomInt(1, 9));
  for (let i = 0; i < 15; i += 1) {
    digits += String(randomInt(0, 9));
  }
  return digits;
}
