import { DocumentKind, DocumentRecord, PlanTask, Program } from './types';
import { isDocumentReady } from './validation';

export function createPlanTasks(program: Program): PlanTask[] {
  const documentTasks: PlanTask[] = program.requiredDocuments.map((kind, index) => ({
    id: `doc-${kind}`, title: `Prepare ${documentLabel(kind)}`, detail: 'Add a clear photo or mark your paper copy ready.', dueLabel: index === 0 ? 'Today' : index === 1 ? 'Tomorrow' : 'This week', status: 'todo', source: 'document',
  }));
  return [...documentTasks,
    { id: 'call-provider', title: program.phone ? 'Call the provider' : 'Check provider intake',
      detail: program.phone ? 'Use your personalized script and ask about current availability.' : program.nextStep,
      dueLabel: 'Today', status: 'todo', source: program.phone ? 'call' : 'application' },
    { id: 'follow-up', title: 'Save the next step', detail: 'Write down the person, date, and what happens next.', dueLabel: 'After your call', status: 'todo', source: 'follow_up' },
  ];
}

export function updatePlanTasks(program: Program, savedTasks: PlanTask[]): PlanTask[] {
  return createPlanTasks(program).map((task) => {
    const saved = savedTasks.find((item) => item.id === task.id);
    return saved ? { ...task, status: saved.status, dueLabel: saved.dueLabel } : task;
  });
}

export function getPlanProgressLabel(readyCount: number, totalCount: number): string {
  if (totalCount === 0) return 'No steps added yet';
  if (readyCount === totalCount) return 'Ready for your next step';
  return `${readyCount} of ${totalCount} steps ready`;
}

export function reconcileDocumentTasks(program: Program, savedTasks: PlanTask[], documents: Partial<Record<DocumentKind, DocumentRecord>>): PlanTask[] {
  return createPlanTasks(program).map((task) => {
    const saved = savedTasks.find((item) => item.id === task.id);
    if (!saved) return task;
    if (task.source !== 'document') return { ...task, status: saved.status, dueLabel: saved.dueLabel };
    const kind = task.id.replace(/^doc-/, '') as DocumentKind;
    const ready = isDocumentReady(documents[kind]);
    return { ...task, status: ready ? 'done' : saved.status === 'done' ? 'todo' : saved.status, dueLabel: saved.dueLabel };
  });
}

function documentLabel(kind: DocumentKind): string {
  return { photo_id: 'Photo ID', lease_or_rent_notice: 'lease or rent notice', income_proof: 'income proof', rent_increase_notice: 'rent increase notice' }[kind];
}

