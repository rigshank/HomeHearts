import { describe, expect, it } from 'vitest';
import { hasCallNoteContent, saveProviderCallNote } from './callNotes';
import { CallNote } from './types';

const note = (programId: string): CallNote => ({ programId, contactPerson: 'Alex', callDate: '2026-12-04', outcome: 'Asked about intake', nextStep: 'Call Friday', updatedAt: '2026-12-04T12:00:00Z' });

describe('provider call notes', () => {
  it('saves notes by provider without overwriting another provider', () => {
    const first = saveProviderCallNote({}, note('one'));
    const second = saveProviderCallNote(first, note('two'));
    expect(second.one).toEqual(first.one);
    expect(second.two.programId).toBe('two');
  });

  it('recognizes an optional note only when the user entered content', () => {
    expect(hasCallNoteContent({ contactPerson: '', callDate: '', outcome: '', nextStep: '' })).toBe(false);
    expect(hasCallNoteContent({ contactPerson: '', callDate: '', outcome: 'No answer', nextStep: '' })).toBe(true);
  });
});
