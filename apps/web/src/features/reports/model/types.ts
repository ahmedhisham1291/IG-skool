// Usage figures and audit entries as the reports pages show them.

export interface UsageSummary {
  kidsTotal: number;
  active7d: number;
  active30d: number;
  lessonsCompleted: number;
  lessonsCompleted30d: number;
  /** Average of each kid's best exam percentage per lesson; null before any exam. */
  avgExamPct: number | null;
}

export interface SectionUsage {
  sectionId: string;
  subjectTitle: string;
  sectionTitle: string;
  lessonsLive: number;
  kidsStarted: number;
  lessonsCompleted: number;
  avgExamPct: number | null;
}

export interface QuestionMiss {
  questionId: string;
  stemMd: string;
  type: string;
  /** "Area of a circle (exam), ..." */
  whereUsed: string;
  answers: number;
  wrong: number;
  wrongPct: number;
}

export interface Usage {
  summary: UsageSummary;
  sections: SectionUsage[];
  misses: QuestionMiss[];
}

/** The reports that download as CSV. */
export const CSV_REPORTS = ['usage', 'questions'] as const;
export type CsvReport = (typeof CSV_REPORTS)[number];

export type UsageState =
  { kind: 'ready'; usage: Usage } | { kind: 'loading' } | { kind: 'error'; code?: string };

export interface AuditEntry {
  id: string;
  createdAt: string;
  actorId: string | null;
  /** Null for the system; '' when the account no longer exists. */
  actorName: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  data: unknown;
}

export interface AuditPage {
  rows: AuditEntry[];
  total: number;
}

export type AuditState =
  { kind: 'ready'; page: AuditPage } | { kind: 'loading' } | { kind: 'error'; code?: string };
