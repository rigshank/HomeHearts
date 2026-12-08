export type IssueType = 'rent_increase' | 'eviction' | 'utilities' | 'homeless' | 'shelter' | 'moving' | 'legal' | 'domestic_violence' | 'disability' | 'veteran' | 'youth' | 'general';
export type Urgency = 'today' | 'within_3_days' | 'within_7_days' | 'within_30_days' | 'planning';
export type ProgramStatus = 'open' | 'waitlist' | 'closed' | 'referral_required' | 'call_to_verify' | 'unknown';
export type ProgramCategory = 'rent' | 'utilities' | 'shelter' | 'legal' | 'housing' | 'moving' | 'general';
export type ReferralFlow = 'outbound_navigation' | 'inbound_prerequisite' | 'unknown';
export type ProgramLocation = {
  kind: 'verified_address' | 'regional' | 'phone_only' | 'unpublished';
  label: string;
  mapsUrl?: string;
  note?: string;
};
export type DocumentKind = 'photo_id' | 'lease_or_rent_notice' | 'income_proof' | 'rent_increase_notice';
export type DocumentUploadState = 'missing' | 'uploaded' | 'uploading' | 'error';
export type TaskStatus = 'todo' | 'done' | 'skipped';
export type ComparisonVerdict = 'stay_lower' | 'equal' | 'move_lower' | 'not_in_range';

export type County = '48085' | '48113' | '48121' | '48139' | '48257' | '48397' | '48439' | 'other';
export type ServiceArea =
  | { kind: 'nationwide' }
  | { kind: 'texas' }
  | { kind: 'dallas_city' }
  | { kind: 'counties'; counties: Exclude<County, 'other'>[] };
export type ServiceType = ProgramCategory | 'safety' | 'accessible' | 'veteran' | 'youth';

export type IntakeProfile = {
  /** Primary concern; must be one of issues when concerns are selected. */
  issue: IssueType | null;
  /** Optional only for compatibility with legacy single-concern callers. */
  issues?: IssueType[];
  urgency: Urgency | null;
  zipCode: string;
  county?: County | 'unsure';
  insideDallas?: boolean | 'unsure';
  rentIncreaseCents?: number;
};

export type Program = {
  id: string; name: string; provider: string; category: ProgramCategory; description: string; coverage: string;
  serviceArea: ServiceArea; serviceTypes: ServiceType[]; kind: 'direct' | 'referral' | 'long_term';
  status: ProgramStatus; sourceUrl: string; sourceLabel: string; phone?: string; intakeUrl?: string;
  referralFlow?: ReferralFlow; location?: ProgramLocation;
  verifiedAt: string; verificationMethod: 'provider_website'; verificationNote: string;
  eligibility: string[]; eligibilityToConfirm?: string;
  assistance: { amountLabel: string; durationLabel: string; methodLabel: string }; requiredDocuments: DocumentKind[];
  documentNote?: string;
  nextStep: string;
  immediate?: boolean;
  // `at` is an ISO timestamp with an explicit timezone for comparisons; `label`
  // preserves the provider's published date/time wording for display.
  reopening?: { at: string; label: string };
  deadline?: { at: string; label: string };
};

export type Catalog = {
  lastUpdated: string;
  programs: Program[];
  national211: Program;
};

export type MatchResult = {
  program: Program;
  matchedReasons: string[];
  unknownReasons: string[];
};
export type ComparisonInput = { monthlyStayCents: number | null; monthlyStayAfterIncreaseCents: number | null; movingUpfrontCents: number | null; movingMonthlyCents: number | null; horizonMonths: 3 | 12 };
export type ComparisonPoint = { month: number; stayCents: number; moveCents: number };
export type ComparisonResult = { horizonMonths: 3 | 12; stayTotalCents: number; moveTotalCents: number; breakEvenMonth: number | null; verdict: ComparisonVerdict; isReady: boolean; timingAssumption: string; points: ComparisonPoint[]; warnings: string[] };
export type DocumentRecord = { kind: DocumentKind; state: DocumentUploadState; name?: string; mimeType?: string; sizeBytes?: number; localUri?: string; remotePath?: string; storageMode?: 'local_cache' | 'supabase_private'; updatedAt?: string; errorMessage?: string; paperReady?: boolean };
export type CallNote = { programId: string; contactPerson: string; callDate: string; outcome: string; nextStep: string; updatedAt: string };
export type PlanTask = { id: string; title: string; detail: string; dueLabel: string; dueAt?: string | null; dueDate?: string; calendarExportedDate?: string; status: TaskStatus; source: 'document' | 'call' | 'application' | 'follow_up' };

export const DOCUMENT_LABELS: Record<DocumentKind, string> = {
  photo_id: 'Photo ID', lease_or_rent_notice: 'Lease or rent notice', income_proof: 'Income proof', rent_increase_notice: 'Rent increase notice',
};
export const DOCUMENT_HINTS: Record<DocumentKind, string> = {
  photo_id: 'Driver license, state ID, passport, or other government-issued ID.',
  lease_or_rent_notice: 'Current lease, rent ledger, or a recent rent statement.',
  income_proof: 'Pay stubs, benefits statement, or a bank statement showing income.',
  rent_increase_notice: 'The letter, email, or notice showing your rent change.',
};

