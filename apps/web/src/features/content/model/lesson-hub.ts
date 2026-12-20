// The lesson page is one hub with a section per part of the lesson (docs/adr/0053). Each section
// has its own address under the lesson, so a link or a reload opens the same part again.

export const LESSON_SECTIONS = ['overview', 'video', 'quiz', 'exam', 'lab', 'files'] as const;
export type LessonSection = (typeof LESSON_SECTIONS)[number];

/** What the hub shows beyond the sections every lesson has. */
export interface LessonHubParts {
  /** Files only when the server lets them manage every attachment of a lesson. */
  files: boolean;
  /**
   * Exam only for a lesson that still has an exam from before docs/adr/0112, so that it can be
   * seen and deleted: a one-topic lesson has a quiz and no exam, each unit has one exam.
   */
  exam: boolean;
}

/** The sections a staff member sees; the hub only hides what is refused or no longer exists. */
export function lessonSections({ files, exam }: LessonHubParts): LessonSection[] {
  return LESSON_SECTIONS.filter(
    (section) => (section !== 'files' || files) && (section !== 'exam' || exam),
  );
}
