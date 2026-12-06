import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CallNote, ComparisonInput, DocumentKind, DocumentRecord, IntakeProfile, PlanTask } from '../domain/types';
import { getRentIncreaseCents } from '../domain/cost';
import { formatDueLabel, migratePlanTasks, sortPlanTasks } from '../domain/planning';
import { saveProviderCallNote } from '../domain/callNotes';
import { createSafeStorage } from './safeStorage';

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
  setSavedPlanProgram: (programId: string | null) => void;
  upsertDocument: (record: DocumentRecord) => void;
  removeDocument: (kind: DocumentKind) => void;
  setDocumentPaperReady: (kind: DocumentKind, ready: boolean) => void;
  saveCallNote: (note: CallNote) => void;
  setPlanTasks: (tasks: PlanTask[]) => void;
  setTaskDueDate: (taskId: string, dueAt: string | null) => void;
  toggleTask: (taskId: string) => void;
  skipTask: (taskId: string) => void;
  restoreTask: (taskId: string) => void;
  rescheduleTask: (taskId: string, dueAt: string | null) => void;
  resetProgress: () => void;
};

const defaultIntake: IntakeProfile = { issue: null, urgency: null, zipCode: '' };
const defaultComparison: ComparisonInput = { monthlyStayCents: 145000, monthlyStayAfterIncreaseCents: 160000, movingUpfrontCents: 320000, movingMonthlyCents: 135000, horizonMonths: 12 };

export const useHomeHeartsStore = create<StoreState>()(persist((set) => ({
  intake: defaultIntake,
  comparison: defaultComparison,
  comparisonIsExample: true,
  selectedProgramId: null,
  savedPlanProgramId: null,
  documents: {},
  callNotes: {},
  planTasks: [],
  setIntake: (patch) => set((state) => {
    const intake = { ...state.intake, ...patch };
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
  setSavedPlanProgram: (savedPlanProgramId) => set({ savedPlanProgramId }),
  upsertDocument: (record) => set((state) => ({ documents: { ...state.documents, [record.kind]: record } })),
  removeDocument: (kind) => set((state) => { const next = { ...state.documents }; delete next[kind]; return { documents: next }; }),
  setDocumentPaperReady: (kind, ready) => set((state) => {
    const current = state.documents[kind];
    if (!current && !ready) return state;
    return { documents: { ...state.documents, [kind]: { ...current, kind, state: current?.state === 'uploaded' ? 'uploaded' : 'missing', paperReady: ready, updatedAt: new Date().toISOString() } } };
  }),
  saveCallNote: (note) => set((state) => ({ callNotes: saveProviderCallNote(state.callNotes, note) })),
  setPlanTasks: (planTasks) => set({ planTasks: sortPlanTasks(migratePlanTasks(planTasks)) }),
  setTaskDueDate: (taskId, dueAt) => set((state) => ({ planTasks: sortPlanTasks(state.planTasks.map((task) => task.id === taskId ? { ...task, dueAt, dueLabel: formatDueLabel(dueAt) } : task)) })),
  toggleTask: (taskId) => set((state) => ({ planTasks: sortPlanTasks(state.planTasks.map((task) => task.id === taskId ? { ...task, status: task.status === 'done' ? 'todo' : task.status === 'skipped' ? 'todo' : 'done' } : task)) })),
  skipTask: (taskId) => set((state) => ({ planTasks: state.planTasks.map((task) => task.id === taskId ? { ...task, status: 'skipped' } : task) })),
  restoreTask: (taskId) => set((state) => ({ planTasks: state.planTasks.map((task) => task.id === taskId && task.status === 'skipped' ? { ...task, status: 'todo' } : task) })),
  rescheduleTask: (taskId, dueAt) => set((state) => ({ planTasks: sortPlanTasks(state.planTasks.map((task) => task.id === taskId ? { ...task, dueAt, dueLabel: formatDueLabel(dueAt) } : task)) })),
  resetProgress: () => set({ intake: defaultIntake, comparison: defaultComparison, comparisonIsExample: true, selectedProgramId: null, savedPlanProgramId: null, documents: {}, callNotes: {}, planTasks: [] }),
}), { name: 'homehearts-progress-v1', storage: createJSONStorage(() => createSafeStorage(AsyncStorage)), partialize: (state) => ({ intake: state.intake, comparison: state.comparison, comparisonIsExample: state.comparisonIsExample, selectedProgramId: state.selectedProgramId, savedPlanProgramId: state.savedPlanProgramId, documents: Object.fromEntries(Object.entries(state.documents).map(([key, record]) => [key, record?.storageMode === 'supabase_private' ? record : { ...record, state: 'missing', localUri: undefined } ])), callNotes: state.callNotes, planTasks: state.planTasks }) }));

