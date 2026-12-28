const PAN_STRICT_REGEX = /^[A-Z]{3}P[A-Z](?!0{4})[0-9]{4}[A-Z]$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BANK_ACCOUNT_16_REGEX = /^\d{16}$/;

/** Validates Indian Individual PAN format: 5 uppercase letters (4th='P'), 4 digits (0001-9999), 1 uppercase letter. */
export function isValidIndianPan(pan: string): boolean {
  return PAN_STRICT_REGEX.test(pan);
}

/** Validates 10-digit Indian mobile number without +91 prefix. */
export function isValidIndianMobile(phone: string): boolean {
  return INDIAN_MOBILE_REGEX.test(phone);
}

/** Validates standard email format. */
export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email);
}

/** Validates strictly 16 numeric digits for bank account numbers. */
export function isValidBankAccount16(account: string): boolean {
  return BANK_ACCOUNT_16_REGEX.test(account);
}

/** Computes exact completed age in years on the reference date. */
export function calculateAgeOnDate(dob: Date, referenceDate: Date = new Date()): number {
  let age = referenceDate.getFullYear() - dob.getFullYear();
  const monthDiff = referenceDate.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age;
}

export function isMajorDob(dob: Date, referenceDate: Date = new Date()): boolean {
  return calculateAgeOnDate(dob, referenceDate) >= 18;
}

export function isMinorDob(dob: Date, referenceDate: Date = new Date()): boolean {
  const age = calculateAgeOnDate(dob, referenceDate);
  return age >= 0 && age < 18;
}
