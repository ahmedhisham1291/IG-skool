// What the parent area shows. Rows of the progress views keep their shared types
// (@ig-skool/shared, progress.ts); these are the shapes the pages add around them.
import type {
  AttemptHistoryRow,
  KidConsent,
  LessonProgressRow,
  SectionProgressRow,
  SubjectProgressRow,
} from '@ig-skool/shared';

/** The parent's Settings page. `off`: the weekly email is switched off for everyone. */
export type ParentSettingsState =
  { kind: 'ready'; weeklyEmail: boolean } | { kind: 'off' } | { kind: 'error'; code: string };

/** One of the parent's own children. */
export interface Child {
  id: string;
  name: string;
  username: string;
  schoolYear: number | null;
}

/** A subject's numbers with its year: each year's maths has the same title. */
export type SubjectSummary = SubjectProgressRow & { school_year: number | null };

/** A child on the parent's home, with their numbers in each subject. */
export interface ChildSummary extends Child {
  subjects: SubjectSummary[];
}

/** A chapter with the lessons it shows. */
export interface Chapter {
  section: SectionProgressRow;
  /** Its lessons; in a chapter that shows no lesson, its recap videos (docs/adr/0137). */
  lessons: LessonProgressRow[];
  recapsOnly: boolean;
}

export interface Book {
  title: string;
  chapters: Chapter[];
}

export interface AttemptPage {
  rows: AttemptHistoryRow[];
  total: number;
  page: number;
  pages: number;
}

export type ChildTab = 'lessons' | 'attempts';

export type ChildView =
  { tab: 'lessons'; books: Book[] } | { tab: 'attempts'; attempts: AttemptPage };

export interface ChildDetail {
  child: ChildSummary;
  /** The guardian consent kept for this child; null when none is on record. */
  consent: KidConsent | null;
  view: ChildView;
}
