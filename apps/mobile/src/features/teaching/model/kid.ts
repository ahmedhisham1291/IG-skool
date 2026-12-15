// How a lesson reads on the teacher's page of one kid. Pure.
import type { OutlineLesson } from '@/features/learn';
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
