// The content tree as the panel shows it. Rows come from api/queries.ts.

import type { Database } from '@ig-skool/shared';

import type { ContentResult } from './result';
import type {
  CreateInput,
  PublishInput,
  RemoveInput,
  RenameInput,
  ReorderInput,
  SaveLessonInput,
} from './schemas';

export type LessonStatus = Database['public']['Enums']['lesson_status'];
export type VideoStatus = Database['public']['Enums']['video_status'];

export interface SubjectSummary {
  id: string;
  slug: string;
  title: string;
  /** 7 to 12 (adr 0033). */
  schoolYear: number;
  published: boolean;
  sectionCount: number;
  lessonCount: number;
}

export interface LessonSummary {
  id: string;
  title: string;
  status: LessonStatus;
  videoStatus: VideoStatus | null;
  updatedAt: string;
}

/** The end-of-unit test of a section (W66c): an exam of the section, not of a lesson. */
export interface SectionUnitTest {
  id: string;
  title: string;
  published: boolean;
  questionCount: number;
  /** The exam in the builder; set by the route (docs/adr/0053), null when it has no link. */
  href: string | null;
}

export interface SectionWithLessons {
  id: string;
  title: string;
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
  /** The lab bundled with the apps for this lesson, or null. */
  labSlug: string | null;
  status: LessonStatus;
  publishedAt: string | null;
  updatedAt: string;
  /** Live only when the section and the subject are published too. */
  parentsPublished: boolean;
  section: { id: string; title: string };
  subject: { id: string; title: string };
  video: LessonVideo | null;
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
