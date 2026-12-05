import { describe, expect, it } from 'vitest';
import { getDocumentRetentionCopy, getDocumentLibraryRecords } from './documentLibrary';
import { DocumentRecord } from './types';

describe('document library', () => {
  it('lists reusable records in a stable human-readable order', () => {
    const records: Partial<Record<'photo_id' | 'income_proof', DocumentRecord>> = {
      income_proof: { kind: 'income_proof', state: 'missing', paperReady: true },
      photo_id: { kind: 'photo_id', state: 'uploaded', name: 'id.png', storageMode: 'local_cache' },
    };
    expect(getDocumentLibraryRecords(records).map((record) => record.kind)).toEqual(['income_proof', 'photo_id']);
  });

  it('explains local cache limits and explicit paper readiness', () => {
    expect(getDocumentRetentionCopy({ kind: 'photo_id', state: 'uploaded', storageMode: 'local_cache' })).toContain('app cache');
    expect(getDocumentRetentionCopy({ kind: 'photo_id', state: 'missing', paperReady: true })).toContain('Paper copy');
    expect(getDocumentRetentionCopy({ kind: 'photo_id', state: 'uploaded', storageMode: 'supabase_private' })).toMatch(/private staging/i);
  });
});
