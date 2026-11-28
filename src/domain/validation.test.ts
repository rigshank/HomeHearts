import { describe, expect, it } from 'vitest';
import { parseMoneyInput, validateZipInput, isDocumentReady } from './validation';

describe('parseMoneyInput', () => {
  it.each([
    ['', 'Enter an amount.'],
    ['   ', 'Enter an amount.'],
    ['-100', 'Use a non-negative amount.'],
    ['1.2.3', 'Enter a valid amount.'],
    ['999999999999999999', 'Enter an amount below $1 billion.'],
  ])('rejects %j with a field-level message', (value, error) => {
    expect(parseMoneyInput(value)).toMatchObject({ cents: null, error });
  });

  it('normalizes pasted currency and valid decimal input to cents', () => {
    expect(parseMoneyInput('$1,250.50')).toMatchObject({ cents: 125050, normalized: '1250.50' });
  });

  it('accepts zero as a real cost', () => {
    expect(parseMoneyInput('0')).toMatchObject({ cents: 0, normalized: '0' });
  });
});

describe('validateZipInput', () => {
  it('strips non-digits but explains an incomplete ZIP', () => {
    expect(validateZipInput('75a2')).toMatchObject({ normalized: '752', valid: false, error: 'Enter all 5 digits of your ZIP code.' });
  });

  it('accepts exactly five digits', () => {
    expect(validateZipInput('75201')).toEqual({ normalized: '75201', valid: true });
  });
});

describe('isDocumentReady', () => {
  it('requires an uploaded file or explicit paper readiness', () => {
    expect(isDocumentReady()).toBe(false);
    expect(isDocumentReady({ kind: 'photo_id', state: 'missing' })).toBe(false);
    expect(isDocumentReady({ kind: 'photo_id', state: 'uploaded' })).toBe(true);
    expect(isDocumentReady({ kind: 'photo_id', state: 'missing' }, true)).toBe(true);
    expect(isDocumentReady({ kind: 'photo_id', state: 'missing' }, false)).toBe(false);
  });
});
