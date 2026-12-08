import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CallNote, ComparisonInput, DOCUMENT_LABELS, DocumentKind, DocumentRecord, IntakeProfile, PlanTask, Program } from '../domain/types';
import { getRentIncreaseCents } from '../domain/cost';
import { createPlanTasks, formatDueLabel, migratePlanTasks, setTaskDate, sortPlanTasks } from '../domain/planning';
import { saveProviderCallNote } from '../domain/callNotes';
import { createSafeStorage } from './safeStorage';
import { migrateProgress, normalizeIntake, patchIntake } from '../domain/intake';

type StoreState = {
  intake: IntakeProfile;
  comparison: ComparisonInput;
  comparisonIsExample: boolean;
  selectedProgramId: string | null;
  savedPlanProgramId: string | null;
  documents: Partial<Record<DocumentKind, DocumentRecord>>;
  callNotes: Record<string, CallNote>;
  planTasks: PlanTask[];
  setIntake: (patch: Partial<IntakeProfile>) => void;
  setComparison: (patch: Partial<ComparisonInput>) => void;
  setSelectedProgram: (programId: string | null) => void;
  startPlan: (program: Program, expectedSavedId: string | null) => { ok: true } | { ok: false; error: string };
  upsertDocument: (record: DocumentRecord) => void;
  removeDocument: (kind: DocumentKind) => void;
  setDocumentPaperReady: (kind: DocumentKind, ready: boolean) => void;
  saveCallNote: (note: CallNote) => void;
  setPlanTasks: (tasksOrProgram: PlanTask[] | string, tasks?: PlanTask[]) => void;
  setTaskDueDate: (taskId: string, dueAt: string | null) => void;
  toggleTask: (taskId: string) => void;
  skipTask: (taskId: string) => void;
  restoreTask: (taskId: string) => void;
  rescheduleTask: (taskId: string, dueAt: string | null) => void;
  recordCalendarExport: (programId: string, taskId: string, date: string) => void;
  resetProgress: () => void;
};

const defaultIntake: IntakeProfile = { issue: null, issues: [], urgency: null, zipCode: '' };
const defaultComparison: ComparisonInput = { monthlyStayCents: 145000, monthlyStayAfterIncreaseCents: 160000, movingUpfrontCents: 320000, movingMonthlyCents: 135000, horizonMonths: 12 };

export const useHomeHeartsStore = create<StoreState>()(persist((set, get) => ({
  intake: defaultIntake,
  comparison: defaultComparison,
  comparisonIsExample: true,
  selectedProgramId: null,
  savedPlanProgramId: null,
  documents: {},
  callNotes: {},
  planTasks: [],
  setIntake: (patch) => set((state) => {
    const intake = patchIntake(state.intake, patch);
    if (!Object.prototype.hasOwnProperty.call(patch, 'rentIncreaseCents') || patch.rentIncreaseCents == null || state.comparison.monthlyStayCents == null) return { intake };
    return { intake, comparison: { ...state.comparison, monthlyStayAfterIncreaseCents: state.comparison.monthlyStayCents + patch.rentIncreaseCents }, comparisonIsExample: false };
  }),
  setComparison: (patch) => set((state) => {
    const comparison = { ...state.comparison, ...patch };
    const intake = Object.prototype.hasOwnProperty.call(patch, 'monthlyStayAfterIncreaseCents')
      ? { ...state.intake, rentIncreaseCents: getRentIncreaseCents(comparison.monthlyStayCents, comparison.monthlyStayAfterIncreaseCents) }
      : state.intake;
    return { comparison, intake, comparisonIsExample: false };
  }),
  setSelectedProgram: (programId) => set({ selectedProgramId: programId }),
  startPlan: (program, expectedSavedId) => {
    const current = get();
    if (current.savedPlanProgramId === program?.id) return { ok: true };
    if (current.savedPlanProgramId !== expectedSavedId) return { ok: false, error: 'Your saved plan changed. Review the current plan before trying again.' };
    let tasks: PlanTask[];
    try {
      if (!program?.id || !Array.isArray(program.requiredDocuments) || program.requiredDocuments.some((kind) => !DOCUMENT_LABELS[kind])) throw new Error('Program details are incomplete.');
      // Build first. A failure cannot leave the provider ID and checklist out of sync.
      tasks = createPlanTasks(program);
      if (!tasks.length) throw new Error('No next steps could be created.');
    } catch {
      return { ok: false, error: 'This plan could not be started. Your previous checklist and documents have been kept. Retry or return to matches.' };
    }
    set({ savedPlanProgramId: program.id, planTasks: tasks });
    return { ok: true };
  },
  upsertDocument: (record) => set((state) => ({ documents: { ...state.documents, [record.kind]: record } })),
  removeDocument: (kind) => set((state) => { const next = { ...state.documents }; delete next[kind]; return { documents: next }; }),
  setDocumentPaperReady: (kind, ready) => set((state) => {
    const current = state.documents[kind];
    if (!current && !ready) return state;
    return { documents: { ...state.documents, [kind]: { ...current, kind, state: current?.state === 'uploaded' ? 'uploaded' : 'missing', paperReady: ready, updatedAt: new Date().toISOString() } } };
  }),
  saveCallNote: (note) => set((state) => ({ callNotes: saveProviderCallNote(state.callNotes, note) })),
  setPlanTasks: (programOrTasks, nextTasks) => {
    if (typeof programOrTasks === 'string') {
      if (get().savedPlanProgramId !== programOrTasks) return;
      set({ planTasks: nextTasks ?? [] });
      return;
    }
    set({ planTasks: sortPlanTasks(migratePlanTasks(programOrTasks)) });
  },
  setTaskDueDate: (taskId, dueAt) => set((state) => ({ planTasks: sortPlanTasks(state.planTasks.map((task) => task.id === taskId ? { ...task, dueAt, dueDate: dueAt ?? undefined, dueLabel: formatDueLabel(dueAt) } : task)) })),
  toggleTask: (taskId) => set((state) => ({ planTasks: sortPlanTasks(state.planTasks.map((task) => task.id === taskId ? { ...task, status: task.status === 'done' ? 'todo' : task.status === 'skipped' ? 'todo' : 'done' } : task)) })),
  skipTask: (taskId) => set((state) => ({ planTasks: state.planTasks.map((task) => task.id === taskId ? { ...task, status: 'skipped' } : task) })),
  restoreTask: (taskId) => set((state) => ({ planTasks: state.planTasks.map((task) => task.id === taskId && task.status === 'skipped' ? { ...task, status: 'todo' } : task) })),
  rescheduleTask: (taskId, dueAt) => set((state) => ({ planTasks: sortPlanTasks(dueAt
    ? setTaskDate(state.planTasks, taskId, dueAt).map((task) => task.id === taskId ? { ...task, dueAt, dueLabel: formatDueLabel(dueAt) } : task)
    : state.planTasks.map((task) => task.id === taskId ? { ...task, dueAt: null, dueDate: undefined, dueLabel: formatDueLabel(null) } : task)) })),
  recordCalendarExport: (programId, taskId, date) => set((state) => state.savedPlanProgramId === programId
    ? { planTasks: state.planTasks.map((task) => task.id === taskId ? { ...task, calendarExportedDate: date } : task) } : {}),
  resetProgress: () => set({ intake: defaultIntake, comparison: defaultComparison, comparisonIsExample: true, selectedProgramId: null, savedPlanProgramId: null, documents: {}, callNotes: {}, planTasks: [] }),
}), { name: 'homehearts-progress-v1', version: 1, migrate: migrateProgress, merge: (saved, current) => { const progress = saved as Partial<StoreState> | undefined; return { ...current, ...progress, intake: normalizeIntake(progress?.intake ?? current.intake) }; }, storage: createJSONStorage(() => createSafeStorage(AsyncStorage)), partialize: (state) => ({ intake: state.intake, comparison: state.comparison, comparisonIsExample: state.comparisonIsExample, selectedProgramId: state.selectedProgramId, savedPlanProgramId: state.savedPlanProgramId, documents: Object.fromEntries(Object.entries(state.documents).map(([key, record]) => [key, record?.storageMode === 'supabase_private' ? record : { ...record, state: 'missing', localUri: undefined } ])), callNotes: state.callNotes, planTasks: state.planTasks }) }));

