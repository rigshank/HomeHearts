import { DocumentRecord } from './types';

const MAX_MONEY_CENTS = 100_000_000_000;

export type MoneyInputResult = { cents: number | null; normalized: string; error?: string };

export function parseMoneyInput(value: string): MoneyInputResult {
  const raw = value.trim();
  if (!raw) return { cents: null, normalized: '', error: 'Enter an amount.' };

  const normalized = raw.replace(/[$,]/g, '');
  if (normalized.startsWith('-')) return { cents: null, normalized, error: 'Use a non-negative amount.' };
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return { cents: null, normalized, error: 'Enter a valid amount.' };

  const [dollars, fraction = ''] = normalized.split('.');
  const cents = Number.parseInt(dollars, 10) * 100 + Number.parseInt(fraction.padEnd(2, '0') || '0', 10);
  if (!Number.isSafeInteger(cents) || cents > MAX_MONEY_CENTS) return { cents: null, normalized, error: 'Enter an amount below $1 billion.' };
  return { cents, normalized };
}

export type ZipInputResult = { normalized: string; valid: boolean; error?: string };

export function validateZipInput(value: string): ZipInputResult {
  const normalized = value.replace(/\D/g, '').slice(0, 5);
  if (normalized.length !== 5) return { normalized, valid: false, error: 'Enter all 5 digits of your ZIP code.' };
  return { normalized, valid: true };
}

export function isDocumentReady(record?: DocumentRecord, paperReady = record?.paperReady ?? false): boolean {
  return record?.state === 'uploaded' || paperReady;
}
