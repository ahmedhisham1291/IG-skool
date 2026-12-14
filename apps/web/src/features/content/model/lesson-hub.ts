// The lesson page is one hub with a section per part of the lesson (docs/adr/0053). Each section
// has its own address under the lesson, so a link or a reload opens the same part again.

export const LESSON_SECTIONS = ['overview', 'video', 'quiz', 'exam', 'lab', 'files'] as const;
export type LessonSection = (typeof LESSON_SECTIONS)[number];

/**
 * The sections a staff member sees. Files only when the server lets them manage every
 * attachment of a lesson (the admins' attachments area); the hub only hides what is refused.
 */
export function lessonSections({ files }: { files: boolean }): LessonSection[] {
  return LESSON_SECTIONS.filter((section) => section !== 'files' || files);
}
