export interface PanRecord {
  id: string;
  pan_number: string;
  user_id: string;
  note: string;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export type DobCategory = 'major' | 'minor';

export type DobFormat = 'DDMMYYYY' | 'DD/MM/YYYY' | 'DD-MM-YYYY' | 'YYYY-MM-DD';

export interface DobResult {
  formatted: string;
  format: DobFormat;
  isoDate: string;
  ageYears: number;
  category: DobCategory;
}

export type PhoneStartDigit = 'any' | '6' | '7' | '8' | '9';

export interface EmailGeneratorOptions {
  domain: string;
}

export interface GeneratedBundle {
  pan: PanRecord | null;
  dob: DobResult;
  phone: string;
  email: string;
  bankAccount: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'error' | 'info';
}
