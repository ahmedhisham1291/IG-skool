// Data shapes the question screens show. Answer keys appear only in QuestionDetail, which only
// the editor's own pages receive.

import type { ErrorCode, QuestionType } from '@ig-skool/shared';

import type { AssessmentFormValues, AssessmentKind } from './assessment-form';

export interface QuestionListRow {
  id: string;
  type: QuestionType;
  stem: string;
  tags: string[];
  marks: number;
  usedIn: number;
}

export interface QuestionPage {
  rows: QuestionListRow[];
  total: number;
}

export interface QuestionDetail {
  id: string;
  type: QuestionType;
  stem_md: string;
  options: unknown;
  marks: number;
  calculator: boolean;
  tags: string[];
  answer_key: unknown;
  solution_md: string;
  /** A signed link that lasts 10 minutes, or null. */
  imageUrl: string | null;
  hasImage: boolean;
  usedIn: number;
}

export interface AssessmentListRow {
  id: string;
  kind: AssessmentKind;
  title: string;
  place: { kind: 'lesson' | 'section'; title: string } | null;
  questions: number;
  marks: number;
  published: boolean;
}

export interface AssessmentDetail {
  id: string;
  values: AssessmentFormValues;
}

/** A lesson's quiz or exam for its section of the lesson page; null when it has none yet. */
export type LessonAssessmentState =
  { kind: 'ready'; assessment: AssessmentDetail | null } | { kind: 'error' };

export interface LessonOption {
  id: string;
  title: string;
}

export interface SectionOption {
  id: string;
  /** "Subject: section" */
  title: string;
  lessons: LessonOption[];
}

export type ActionResult<T = undefined> =
  { ok: true; data: T } | { ok: false; code: ErrorCode; field?: string };
