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
 * The sections of the kid's lessons tab, each with its counted lessons only: a recap item has no
 * status or grade to report and the section's "X of Y" leaves it out (docs/adr/0112). A section
 * with no counted lesson is not listed.
 */
export function kidSections(outline: Outline): OutlineSection[] {
  return outline.subjects
    .flatMap((s) => s.sections)
    .map((section) => ({ ...section, lessons: section.lessons.filter(isCountedLesson) }))
    .filter((section) => section.lessons.length > 0);
}
