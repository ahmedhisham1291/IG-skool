// What the class pages show. Rows of the progress functions keep their shared types
// (@ig-skool/shared, progress.ts); these are the shapes the pages add around them.

import type {
  AttemptHistoryRow,
  AttemptReviewResponse,
  KidSummaryRow,
  LessonProgressRow,
  UnitTestProgressRow,
} from '@ig-skool/shared';

import type { ActionResult } from '@/lib/results';

export interface ClassInfo {
  id: string;
  name: string;
  subjectId: string;
  subjectTitle: string;
}

export interface Member {
  kidId: string;
  username: string;
  displayName: string | null;
}

export interface Option {
  id: string;
  label: string;
}

/** A row of the admin's class list. */
export interface ClassListItem {
  id: string;
  name: string;
  subjectTitle: string;
  teacherName: string | null;
  kidCount: number;
}

export interface AdminClassDetail extends ClassInfo {
  teacherId: string | null;
  members: Member[];
}

/** A kid found by the admin's search. */
export interface KidMatch {
  kidId: string;
  username: string;
  displayName: string | null;
  parentName: string | null;
}

/** A class on the teacher's home, with its averages. */
export interface TeacherClassCard extends ClassInfo {
  kidCount: number;
  avgCompletedPct: number | null;
  avgGradePct: number | null;
}

export interface SectionInfo {
  id: string;
  title: string;
}

/** Everything the class page needs. */
export interface ClassProgress {
  info: ClassInfo;
  sections: SectionInfo[];
  summary: KidSummaryRow[];
  lessons: LessonProgressRow[];
}

export interface KidDetail {
  info: ClassInfo;
  kid: Member;
  summary: KidSummaryRow | null;
  sections: SectionInfo[];
  lessons: LessonProgressRow[];
  /** The end-of-unit tests of the class's subject with the kid's result (W66c). */
  unitTests: UnitTestProgressRow[];
  attempts: AttemptHistoryRow[];
}

export interface AttemptReview {
  info: ClassInfo;
  kid: Member;
  review: AttemptReviewResponse;
}

export interface CreateClassInput {
  name: string;
  subjectId: string;
  teacherId: string | null;
}

export interface UpdateClassInput {
  id: string;
  name: string;
  teacherId: string | null;
}

export interface MemberInput {
  classId: string;
  kidId: string;
}

/** The admin's actions, passed to the screens as props so the gallery can mock them. */
export interface ClassAdminActions {
  create: (input: CreateClassInput) => Promise<ActionResult<{ id: string }>>;
  update: (input: UpdateClassInput) => Promise<ActionResult>;
  remove: (input: { id: string }) => Promise<ActionResult>;
  findKids: (input: { query: string }) => Promise<ActionResult<KidMatch[]>>;
  addMember: (input: MemberInput) => Promise<ActionResult>;
  removeMember: (input: MemberInput) => Promise<ActionResult>;
}
