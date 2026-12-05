import { CallNote } from './types';

export type CallNotes = Record<string, CallNote>;

export function saveProviderCallNote(notes: CallNotes, note: CallNote): CallNotes {
  return { ...notes, [note.programId]: note };
}

export function hasCallNoteContent(note: Pick<CallNote, 'contactPerson' | 'callDate' | 'outcome' | 'nextStep'>): boolean {
  return [note.contactPerson, note.callDate, note.outcome, note.nextStep].some((value) => value.trim().length > 0);
}
