import { describe, expect, it } from 'vitest';
import { describeCatalogSource } from './catalogCopy';

describe('describeCatalogSource', () => {
  it('explains remote, saved, and built-in provider lists without implementation jargon', () => {
    for (const source of ['remote', 'cache', 'bundled'] as const) {
      expect(describeCatalogSource(source, true).detail).not.toMatch(/GitHub|catalog/i);
    }
    expect(describeCatalogSource('remote', false).title).toBe('Provider list is current');
    expect(describeCatalogSource('cache', true).detail).toContain('Confirm current intake');
    expect(describeCatalogSource('bundled', true).detail).toContain('still available to browse');
  });
});
