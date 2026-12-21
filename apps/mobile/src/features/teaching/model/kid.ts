// How a lesson reads on the teacher's page of one kid. Pure.
import { isCountedLesson } from '@ig-skool/shared';
import type { Outline, OutlineLesson, OutlineSection } from '@/features/learn';
import { formatPercent, formatWatched } from '@/lib/format';
import { strings } from '@/strings';

export type KidTab = 'lessons' | 'attempts' | 'files';
export type ClassTab = 'kids' | 'lessons' | 'files';

/** "Done, quiz 83%", "Video 40% watched", "Not started". */
export function kidLessonLine(lesson: OutlineLesson): string {
  const words = strings.teaching.kid.lessonLine;
  const state =
    lesson.completedAt !== null
      ? words.done
      : lesson.watchedPct > 0
        ? words.watched(formatWatched(lesson.watchedPct))
        : words.notStarted;
  return lesson.bestQuizPct === null
    ? state
    : `${state}, ${words.quiz(formatPercent(lesson.bestQuizPct))}`;
}

/**
 * The chapters of the kid's lessons tab, book by book in the Learn page's order (docs/adr/0118),
 * each with its counted lessons only: a recap item has no status or grade to report and the
 * chapter's "X of Y" leaves it out (docs/adr/0112). A chapter with no counted lesson is not
 * listed. `place` reads "Learner 8 · Chapter 1: Integers".
 */
export function kidSections(outline: Outline): (OutlineSection & { place: string })[] {
  return outline.books
    .flatMap((book) =>
      book.sections.map((section) => ({
        ...section,
        place: strings.learn.chapterInBook(book.title, section.number, section.title),
        lessons: section.lessons.filter(isCountedLesson),
      })),
    )
    .filter((section) => section.lessons.length > 0);
}
