import { describe, expect, it } from 'vitest';
import { DALLAS_PROGRAMS } from '../data/programs';
import { DocumentKind, DocumentRecord } from './types';
import { createPlanTasks, getDueDateOptions, getPlanProgressLabel, markDocumentTaskDone, migratePlanTasks, reconcileDocumentTasks, setTaskDate, sortPlanTasks, updatePlanTasks } from './planning';

describe('createPlanTasks', () => {
  it('creates document, call, and follow-up tasks without implying submission', () => {
    const tasks = createPlanTasks(DALLAS_PROGRAMS[0]);
    expect(tasks.map((task) => task.id)).toEqual(['doc-photo_id', 'doc-lease_or_rent_notice', 'doc-income_proof', 'call-provider', 'follow-up']);
    expect(tasks.every((task) => task.status === 'todo')).toBe(true);
    expect(tasks.find((task) => task.id === 'call-provider')?.detail).toContain('current availability');
    expect(tasks[0].dueLabel).toContain('Today');
  });

  it('keeps progress for checklist tasks still required by the provider', () => {
    const program = DALLAS_PROGRAMS[0];
    const oldTasks = createPlanTasks({ ...program, requiredDocuments: ['photo_id', 'rent_increase_notice'] });
    oldTasks[0] = { ...oldTasks[0], status: 'done', dueAt: '2026-12-11', dueLabel: 'Next week' };
    const updated = updatePlanTasks(program, oldTasks);
    expect(updated[0]).toMatchObject({ id: 'doc-photo_id', status: 'done', dueAt: '2026-12-11' });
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

  it('keeps reconciliation stable after the store normalizes task order', () => {
    const program = DALLAS_PROGRAMS[0];
    const saved = sortPlanTasks(createPlanTasks(program).map((task, index) => index === 0 ? { ...task, status: 'done' as const } : task));
    const reconciled = reconcileDocumentTasks(program, saved, {});
    const normalized = sortPlanTasks(reconciled);

    expect(reconcileDocumentTasks(program, normalized, {})).toEqual(normalized);
  });

  it('migrates legacy relative labels to concrete local dates', () => {
    const now = new Date('2026-12-04T10:00:00-06:00');
    const migrated = migratePlanTasks([
      { id: 'call-provider', title: 'Call', detail: 'Call', dueLabel: 'Tomorrow', status: 'todo', source: 'call' },
      { id: 'follow-up', title: 'Follow up', detail: 'Follow up', dueLabel: 'After your call', status: 'todo', source: 'follow_up' },
    ], now);
    expect(migrated[0].dueAt).toBe('2026-12-05');
    expect(migrated[0].dueLabel).toContain('Dec 5');
    expect(migrated[1].dueAt).toBeNull();
  });

  it('sorts incomplete tasks by due date and keeps undated work last', () => {
    const tasks = [
      { id: 'later', title: 'Later', detail: '', dueLabel: 'Next week', dueAt: '2026-12-11', status: 'todo' as const, source: 'document' as const },
      { id: 'today', title: 'Today', detail: '', dueLabel: 'Today', dueAt: '2026-12-04', status: 'todo' as const, source: 'call' as const },
      { id: 'undated', title: 'Undated', detail: '', dueLabel: 'After your call', dueAt: null, status: 'todo' as const, source: 'follow_up' as const },
      { id: 'done', title: 'Done', detail: '', dueLabel: 'Today', dueAt: '2026-12-04', status: 'done' as const, source: 'application' as const },
    ];
    expect(sortPlanTasks(tasks).map((task) => task.id)).toEqual(['today', 'later', 'undated', 'done']);
  });

  it('offers explicit date choices instead of cycling a relative label', () => {
    const options = getDueDateOptions(new Date('2026-12-04T10:00:00-06:00'));
    expect(options.map((option) => option.dueAt)).toEqual(['2026-12-04', '2026-12-05', '2026-12-11', null]);
    expect(options.map((option) => option.label)).toEqual(['Today · Dec 4', 'Tomorrow · Dec 5', 'Next week · Dec 11', 'After your call']);
  });
});

describe('task dates', () => {
  const now = new Date(2026, 10, 27, 12);

  it('anchors suggested dates once, preserving saved dates and export history across refreshes', () => {
    const program = DALLAS_PROGRAMS[0];
    const tasks = createPlanTasks(program, now);
    expect(tasks[0].dueDate).toBe('2026-11-27');
    expect(tasks[1].dueDate).toBe('2026-11-28');
    expect(tasks[2].dueDate).toBe('2026-11-30');
    expect(tasks.find((task) => task.id === 'follow-up')?.dueDate).toBeUndefined();
    tasks[0].calendarExportedDate = '2026-11-27';
    const refreshed = updatePlanTasks(program, tasks, new Date(2026, 11, 5));
    expect(refreshed[0]).toMatchObject({ dueDate: '2026-11-27', calendarExportedDate: '2026-11-27' });
  });

  it('migrates undated legacy tasks while leaving after-call follow-ups for the user to date', () => {
    const program = DALLAS_PROGRAMS[0];
    const legacy = createPlanTasks(program).map(({ dueDate, ...task }) => task);
    legacy[0].dueLabel = 'Next week';
    const migrated = updatePlanTasks(program, legacy, now);
    expect(migrated[0].dueDate).toBe('2026-12-04');
    expect(migrated.find((task) => task.id === 'follow-up')?.dueDate).toBeUndefined();
    expect(updatePlanTasks(program, migrated, new Date(2026, 11, 9))).toEqual(migrated);
  });

  it('reschedules only the selected task and retains the old calendar date for change guidance', () => {
    const tasks = createPlanTasks(DALLAS_PROGRAMS[0], now);
    tasks[0].calendarExportedDate = '2026-11-27';
    const updated = setTaskDate(tasks, tasks[0].id, '2026-12-08');
    expect(updated[0]).toMatchObject({ dueDate: '2026-12-08', calendarExportedDate: '2026-11-27' });
    expect(updated.slice(1)).toEqual(tasks.slice(1));
    expect(() => setTaskDate(tasks, tasks[0].id, '2026-02-30')).toThrow('real date');
  });
});

describe('markDocumentTaskDone', () => {
  it('completes only the task for the uploaded document', () => {
    const tasks = markDocumentTaskDone(createPlanTasks(DALLAS_PROGRAMS[0]), 'photo_id');
    expect(tasks.find((task) => task.id === 'doc-photo_id')?.status).toBe('done');
    expect(tasks.filter((task) => task.status === 'done')).toHaveLength(1);
  });
});

