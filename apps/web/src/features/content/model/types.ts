// The content tree as the panel shows it. Rows come from api/queries.ts.

import type { Database, Withdrawn } from '@ig-skool/shared';

import type { ContentResult } from './result';
import type {
  CreateInput,
  LessonsFreeInput,
  PublishInput,
  RemoveInput,
  RenameInput,
  ReorderInput,
  SaveLessonInput,
} from './schemas';

export type LessonStatus = Database['public']['Enums']['lesson_status'];
export type VideoStatus = Database['public']['Enums']['video_status'];

/** A book of a subject (docs/adr/0108), with its chapters (sections) and their own lessons. */
export interface SubjectBook {
  title: string;
  sectionCount: number;
  lessonCount: number;
}

export interface SubjectSummary {
  id: string;
  slug: string;
  title: string;
  /** 7 to 12 (adr 0033). */
  schoolYear: number;
  published: boolean;
  sectionCount: number;
  lessonCount: number;
  /** In the order the apps show them (docs/adr/0118); empty in a year without books. */
  books: SubjectBook[];
}

/** A unit (section) as other places name it: its title and its book (docs/adr/0108). */
export interface UnitRef {
  id: string;
  title: string;
  /** The book the unit belongs to, such as "Learner 9"; null in a year without books. */
  book: string | null;
  /** Whether the unit itself is published: kids see a placed lesson there only then. */
  published: boolean;
}

export interface LessonSummary {
  id: string;
  title: string;
  status: LessonStatus;
  videoStatus: VideoStatus | null;
  updatedAt: string;
  /** The other units the lesson is also shown in (lesson_placements), in tree order. */
  alsoIn: UnitRef[];
  /**
   * A one-topic lesson with nothing to complete yet (no ready video, no published quiz), shown to
   * kids as coming soon: the server's lesson_completable() (docs/adr/0117).
   */
  comingSoon?: boolean;
  /**
   * The parts a published lesson misses (video, notes, quiz, lab), for which kids and parents do
   * not see it: the server's lesson_missing_parts() (docs/adr/0137).
   */
  hiddenFor?: string[];
  /** Open to every kid, also without Pro (docs/adr/0127); a lesson is Pro until marked. */
  free?: boolean;
  /** Why and when its file in the repository took it out (docs/adr/0129); null when it is not. */
  withdrawn?: Withdrawn | null;
}

/** The end-of-unit test of a section (W66c): an exam of the section, not of a lesson. */
export interface SectionUnitTest {
  id: string;
  title: string;
  published: boolean;
  questionCount: number;
  /**
   * Published, yet kids and parents do not see it: a lesson of the chapter is not complete, or it
   * has none. The server's section_exam_is_live() (docs/adr/0137).
   */
  hidden?: boolean;
  /** As for a lesson (docs/adr/0129). */
  withdrawn?: Withdrawn | null;
  /** The exam in the builder; set by the route (docs/adr/0053), null when it has no link. */
  href: string | null;
}

export interface SectionWithLessons {
  id: string;
  title: string;
  /** Null in a year without books (docs/adr/0108). */
  book: string | null;
  published: boolean;
  lessons: LessonSummary[];
  unitTest: SectionUnitTest | null;
}

export interface SubjectTree {
  id: string;
  slug: string;
  title: string;
  /** 7 to 12 (adr 0033). */
  schoolYear: number;
  published: boolean;
  /** Empty in a year without books. */
  books: SubjectBook[];
  sections: SectionWithLessons[];
}

export interface LessonVideo {
  status: VideoStatus;
  durationS: number | null;
}

export interface LessonDetail {
  id: string;
  title: string;
  summary: string;
  notesMd: string;
  /** A one-topic lesson or a recap item: it picks the revision card's look (docs/adr/0112). */
  kind: 'lesson' | 'recap';
  /** The lab bundled with the apps for this lesson, or null. */
  labSlug: string | null;
  status: LessonStatus;
  publishedAt: string | null;
  updatedAt: string;
  /** Live only when the section and the subject are published too. */
  parentsPublished: boolean;
  section: Omit<UnitRef, 'published'>;
  subject: { id: string; title: string };
  /** The other units the lesson is also shown in (lesson_placements). */
  alsoIn: UnitRef[];
  video: LessonVideo | null;
  /**
   * The parts the lesson misses, whatever its status: once it is published, kids and parents do
   * not see it until this is empty (lesson_missing_parts(), docs/adr/0137).
   */
  missingParts?: string[];
  /** Open to every kid, also without Pro (docs/adr/0127). */
  free?: boolean;
  /** Why and when its file in the repository took it out (docs/adr/0129). */
  withdrawn?: Withdrawn | null;
}

/** What a screen needs for the Free and Pro labels (docs/adr/0127). */
export interface LessonAccess {
  /** Payments are off: every lesson is open to everyone, whatever its label says. */
  openToAll: boolean;
  /** Null for an editor, who sees the labels and cannot change them. */
  setFree: ((input: LessonsFreeInput) => Promise<ContentResult<{ changed: number }>>) | null;
}

/** The content actions, passed to screens as props so the gallery can pass mocks. */
export interface ContentActions {
  create: (input: CreateInput) => Promise<ContentResult<{ id: string }>>;
  rename: (input: RenameInput) => Promise<ContentResult>;
  setPublished: (input: PublishInput) => Promise<ContentResult>;
  reorder: (input: ReorderInput) => Promise<ContentResult>;
  saveLesson: (input: SaveLessonInput) => Promise<ContentResult<{ updatedAt: string }>>;
  remove: (input: RemoveInput) => Promise<ContentResult>;
  /** A picture for a lesson's notes: FormData with `lessonId` and `file`. */
  uploadLessonImage: (form: FormData) => Promise<ContentResult<{ name: string; url: string }>>;
  signLessonImages: (input: {
    lessonId: string;
    names: string[];
  }) => Promise<ContentResult<Array<{ name: string; url: string }>>>;
}
