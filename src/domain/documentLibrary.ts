import { DOCUMENT_LABELS, DocumentKind, DocumentRecord } from './types';

export function getDocumentLibraryRecords(documents: Partial<Record<DocumentKind, DocumentRecord>>): DocumentRecord[] {
  return Object.values(documents).filter((record): record is DocumentRecord => Boolean(record)).sort((a, b) => DOCUMENT_LABELS[a.kind].localeCompare(DOCUMENT_LABELS[b.kind]));
}

export function getDocumentRetentionCopy(record: DocumentRecord): string {
  if (record.paperReady && record.state !== 'uploaded') return 'Paper copy marked ready. No file is stored here.';
  if (record.storageMode === 'supabase_private') return 'Private staging for this session. Nothing is submitted to a provider.';
  return 'Stored in the app cache on this device. Clearing app data or cache removes the file; nothing is submitted to a provider.';
}
