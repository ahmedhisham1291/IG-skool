// Where a child needs help (docs/adr/0165): the lessons with quiz questions the child still gets wrong.
import type { LessonMistakesRow, LessonProgressRow } from '@ig-skool/shared';

/** The most shown: enough for one conversation. */
export const MAX_TOPICS = 3;

export interface WeakTopic {
  lessonId: string;
  title: string;
  /** Questions still to put right. */
  mistakes: number;
  /** The chapter to open. */
  sectionId: string;
}

/** The lessons with the most open mistakes; one the parent cannot open is left out. */
export function weakTopics(
  mistakes: readonly LessonMistakesRow[],
  lessons: readonly LessonProgressRow[],
): WeakTopic[] {
  const sections = new Map(lessons.map((l) => [l.lesson_id, l.section_id]));
  return [...mistakes]
    .sort((a, b) => b.mistakes - a.mistakes || a.lesson_title.localeCompare(b.lesson_title))
    .flatMap((row) => {
      const sectionId = sections.get(row.lesson_id);
      return sectionId
        ? [{ lessonId: row.lesson_id, title: row.lesson_title, mistakes: row.mistakes, sectionId }]
        : [];
    })
    .slice(0, MAX_TOPICS);
}
