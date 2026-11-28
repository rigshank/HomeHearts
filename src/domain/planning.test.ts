import { describe, expect, it } from 'vitest';
import { DALLAS_PROGRAMS } from '../data/programs';
import { DocumentKind, DocumentRecord } from './types';
import { createPlanTasks, getPlanProgressLabel, reconcileDocumentTasks, updatePlanTasks } from './planning';

describe('createPlanTasks', () => {
  it('creates document, call, and follow-up tasks without implying submission', () => {
    const tasks = createPlanTasks(DALLAS_PROGRAMS[0]);
    expect(tasks.map((task) => task.id)).toEqual(['doc-photo_id', 'doc-lease_or_rent_notice', 'doc-income_proof', 'call-provider', 'follow-up']);
    expect(tasks.every((task) => task.status === 'todo')).toBe(true);
    expect(tasks.find((task) => task.id === 'call-provider')?.detail).toContain('current availability');
    expect(tasks[0].dueLabel).toBe('Today');
  });

  it('keeps progress for checklist tasks still required by the provider', () => {
    const program = DALLAS_PROGRAMS[0];
    const oldTasks = createPlanTasks({ ...program, requiredDocuments: ['photo_id', 'rent_increase_notice'] });
    oldTasks[0] = { ...oldTasks[0], status: 'done', dueLabel: 'Next week' };
    const updated = updatePlanTasks(program, oldTasks);
    expect(updated[0]).toMatchObject({ id: 'doc-photo_id', status: 'done', dueLabel: 'Next week' });
    expect(updated.some((task) => task.id === 'doc-rent_increase_notice')).toBe(false);
    expect(updated.find((task) => task.id === 'doc-income_proof')?.status).toBe('todo');
  });

  it('describes checklist progress as preparation, never submission', () => {
    expect(getPlanProgressLabel(6, 6)).toBe('Ready for your next step');
    expect(getPlanProgressLabel(2, 6)).toBe('2 of 6 steps ready');
    expect(getPlanProgressLabel(0, 0)).toBe('No steps added yet');
  });

  it('clears a document task when a restored local file is missing', () => {
    const program = DALLAS_PROGRAMS[0];
    const saved = createPlanTasks(program).map((task) => task.id === 'doc-photo_id' ? { ...task, status: 'done' as const } : task);
    const documents: Partial<Record<'photo_id' | 'lease_or_rent_notice' | 'income_proof' | 'rent_increase_notice', DocumentRecord>> = {
      photo_id: { kind: 'photo_id', state: 'missing' },
    };
    expect(reconcileDocumentTasks(program, saved, documents).find((task) => task.id === 'doc-photo_id')?.status).toBe('todo');
  });

  it('marks a digital file or explicit paper copy ready without submission', () => {
    const program = DALLAS_PROGRAMS[0];
    const saved = createPlanTasks(program);
    const uploaded: Partial<Record<DocumentKind, DocumentRecord>> = { photo_id: { kind: 'photo_id', state: 'uploaded', name: 'id.png' } };
    const paper: Partial<Record<DocumentKind, DocumentRecord>> = { photo_id: { kind: 'photo_id', state: 'missing', paperReady: true } };
    expect(reconcileDocumentTasks(program, saved, uploaded).find((task) => task.id === 'doc-photo_id')?.status).toBe('done');
    expect(reconcileDocumentTasks(program, saved, paper).find((task) => task.id === 'doc-photo_id')?.status).toBe('done');
  });
});

