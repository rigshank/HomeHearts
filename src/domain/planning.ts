import { DocumentKind, DocumentRecord, PlanTask, Program } from './types';
import { isDocumentReady } from './validation';
import { dateForDueLabel, isTaskDate } from './planDates';
export type DueDateOption = { dueAt: string | null; label: string };
export function createPlanTasks(program: Program, now = new Date()): PlanTask[] {
  const documentTasks: PlanTask[] = program.requiredDocuments.map((kind, index) => ({
    id: `doc-${kind}`, title: `Prepare ${documentLabel(kind)}`, detail: 'Add a clear photo or mark your paper copy ready.', ...scheduleForLabel(index === 0 ? 'Today' : index === 1 ? 'Tomorrow' : 'This week', now), status: 'todo', source: 'document',
  }));
  const tasks: PlanTask[] = [...documentTasks,
    { id: 'call-provider', title: program.phone ? 'Call the provider' : 'Check provider intake',
      detail: program.phone ? 'Use your personalized script and ask about current availability.' : program.nextStep,
      ...scheduleForLabel('Today', now), status: 'todo', source: program.phone ? 'call' : 'application' },
    { id: 'follow-up', title: 'Save the next step', detail: 'Write down the person, date, and what happens next.', ...scheduleForLabel('After your call', now), status: 'todo', source: 'follow_up' },
  ];
  return tasks.map(({ dueAt: _legacyDueAt, ...task }) => ({ ...task, dueDate: _legacyDueAt ?? undefined }));
}

export function updatePlanTasks(program: Program, savedTasks: PlanTask[], now = new Date()): PlanTask[] {
  return createPlanTasks(program, now).map((task) => {
    const saved = savedTasks.find((item) => item.id === task.id);
    return saved ? mergeSavedTask(task, saved, now) : task;
  });
}

export function getPlanProgressLabel(readyCount: number, totalCount: number): string {
  if (totalCount === 0) return 'No steps added yet';
  if (readyCount === totalCount) return 'Ready for your next step';
  return `${readyCount} of ${totalCount} steps ready`;
}

export function reconcileDocumentTasks(program: Program, savedTasks: PlanTask[], documents: Partial<Record<DocumentKind, DocumentRecord>>): PlanTask[] {
  const reconciled = createPlanTasks(program).map((task) => {
    const saved = savedTasks.find((item) => item.id === task.id);
    if (!saved) return task;
    if (task.source !== 'document') return mergeSavedTask(task, saved);
    const kind = task.id.replace(/^doc-/, '') as DocumentKind;
    const ready = isDocumentReady(documents[kind]);
    const status: PlanTask['status'] = ready ? 'done' : saved.status === 'done' ? 'todo' : saved.status;
    return { ...mergeSavedTask(task, saved), status };
  });
  return sortPlanTasks(reconciled);
}

export function migratePlanTasks(tasks: PlanTask[], now = new Date()): PlanTask[] {
  return tasks.map((task) => {
    if (task.dueAt !== undefined) {
      const dueDate = task.dueDate ?? task.dueAt ?? undefined;
      return { ...task, dueLabel: task.dueDate && isTaskDate(task.dueDate) ? task.dueLabel : formatDueLabel(task.dueAt, now), dueDate };
    }
    const savedDate = task.dueDate && isTaskDate(task.dueDate) ? task.dueDate : dateForDueLabel(task.dueLabel.split(' · ')[0], now);
    const schedule = scheduleForLabel(task.dueLabel.split(' · ')[0], now);
    return { ...task, dueAt: savedDate ?? schedule.dueAt, dueLabel: task.dueDate && isTaskDate(task.dueDate) ? task.dueLabel : schedule.dueLabel, dueDate: savedDate };
  });
}

export function sortPlanTasks(tasks: PlanTask[]): PlanTask[] {
  return [...tasks].sort((a, b) => {
    const statusRank = (status: PlanTask['status']) => status === 'done' ? 2 : status === 'skipped' ? 1 : 0;
    const statusDifference = statusRank(a.status) - statusRank(b.status);
    if (statusDifference !== 0) return statusDifference;
    if (a.dueAt === null && b.dueAt !== null) return 1;
    if (a.dueAt !== null && b.dueAt === null) return -1;
    if (a.dueAt && b.dueAt) return a.dueAt.localeCompare(b.dueAt);
    return 0;
  });
}

export function getDueDateOptions(now = new Date()): DueDateOption[] {
  return [
    ...['Today', 'Tomorrow', 'Next week', 'After your call'].map((label) => {
      const schedule = scheduleForLabel(label, now);
      return { dueAt: schedule.dueAt, label: schedule.dueLabel };
    }),
  ];
}

export function formatDueLabel(dueAt: string | null | undefined, now = new Date()): string {
  if (!dueAt) return 'After your call';
  const today = toDateOnly(now);
  const due = parseDateOnly(dueAt);
  const delta = Math.round((due.getTime() - today.getTime()) / 86400000);
  const relative = delta === 0 ? 'Today' : delta === 1 ? 'Tomorrow' : delta >= 7 && delta <= 14 ? 'Next week' : formatMonthDay(due);
  return `${relative} · ${formatMonthDay(due)}`;
}

function mergeSavedTask(task: PlanTask, saved: PlanTask, now = new Date()): PlanTask {
  const migrated = migratePlanTasks([saved], now)[0];
  return {
    ...task,
    status: migrated.status,
    dueAt: migrated.dueAt,
    dueLabel: migrated.dueLabel,
    dueDate: migrated.dueDate,
    calendarExportedDate: migrated.calendarExportedDate,
  };
}

function scheduleForLabel(label: string, now: Date): { dueAt: string | null; dueLabel: string } {
  const base = toDateOnly(now);
  const dueAt = label === 'Today' ? toISODate(base) : label === 'Tomorrow' ? toISODate(addDays(base, 1)) : label === 'This week' ? toISODate(addDays(base, 3)) : label === 'Next week' ? toISODate(addDays(base, 7)) : null;
  return { dueAt, dueLabel: dueAt ? formatDueLabel(dueAt, now) : 'After your call' };
}

function toDateOnly(value: Date): Date { return new Date(value.getFullYear(), value.getMonth(), value.getDate()); }
function parseDateOnly(value: string): Date { const [year, month, day] = value.split('-').map(Number); return new Date(year, month - 1, day); }
function addDays(value: Date, days: number): Date { const next = new Date(value); next.setDate(next.getDate() + days); return next; }
function toISODate(value: Date): string { return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`; }
function formatMonthDay(value: Date): string { return value.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }

export function setTaskDate(tasks: PlanTask[], taskId: string, dueDate: string): PlanTask[] {
  if (!isTaskDate(dueDate)) throw new Error('Enter a real date as YYYY-MM-DD.');
  return tasks.map((task) => task.id === taskId ? { ...task, dueDate, dueLabel: 'Scheduled' } : task);
}

export function markDocumentTaskDone(tasks: PlanTask[], kind: DocumentKind): PlanTask[] {
  return tasks.map((task) => task.id === `doc-${kind}` ? { ...task, status: 'done' } : task);
}
function documentLabel(kind: DocumentKind): string {
  return { photo_id: 'Photo ID', lease_or_rent_notice: 'lease or rent notice', income_proof: 'income proof', rent_increase_notice: 'rent increase notice' }[kind];
}

