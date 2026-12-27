// Data shapes the question screens show. Answer keys appear only in QuestionDetail, which only
// the editor's own pages receive.

import type { ClientFigure, ErrorCode, QuestionType, Withdrawn } from '@ig-skool/shared';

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
  /** The figures as students see them, or null; they are written in the lesson's file only. */
  figure: ClientFigure | null;
  solutionFigure: ClientFigure | null;
  usedIn: number;
  /** The version the editor saves over (updated_at); a newer one refuses the save. */
  updatedAt: string;
}

export interface AssessmentListRow {
  id: string;
  kind: AssessmentKind;
  title: string;
  place: { kind: 'lesson' | 'section'; title: string } | null;
  /** Questions in one attempt: one per slot (docs/adr/0115). */
  questions: number;
  /** Every question it holds, the alternatives of each slot included. */
  alternatives: number;
  /** The marks of one attempt. */
  marks: number;
  published: boolean;
}

export interface AssessmentDetail {
  id: string;
  values: AssessmentFormValues;
  /** The version the builder saves over (updated_at); a newer one refuses the save. */
  updatedAt: string;
  /** Why and when its file in the repository took it out (docs/adr/0129). */
  withdrawn?: Withdrawn | null;
}

/** What a save of a question, a quiz or an exam answers: the id and the new version. */
export interface SavedItem {
  id: string;
  updatedAt: string;
}

/** A lesson's quiz or exam for its section of the lesson page; null when it has none yet. */
export type LessonAssessmentState =
  { kind: 'ready'; assessment: AssessmentDetail | null } | { kind: 'error'; code?: string };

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
  { ok: true; data: T } | { ok: false; code: ErrorCode; ref?: string; field?: string };
