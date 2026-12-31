// Words and order for the parent's pages, from the progress rows. The rules themselves (which
// lessons count, books, the lesson grade, whole percentages) are those of packages/shared, so a
// parent reads the same numbers here and in the phone app.
import {
  booksOf,
  countedLessons,
  isComingSoonLesson,
  isCountedLesson,
  isTrainingBook,
  lessonGradePct,
  lessonsOfSection,
  wholePercent,
  wholeWatched,
  type AttemptHistoryRow,
  type LessonPlacementRow,
  type LessonProgressRow,
  type SectionProgressRow,
} from '@ig-skool/shared';

import { strings } from '@/strings';
import type { Book, Chapter } from './types';

const t = strings.parent;

/** The books of a child with their chapters and lessons, as the phone's page of a child shows them. */
export function childBooks(
  sections: readonly SectionProgressRow[],
  lessons: readonly LessonProgressRow[],
  placements: readonly LessonPlacementRow[],
): Book[] {
  const counted = countedLessons(lessons);
  const others = lessons.filter((lesson) => !isCountedLesson(lesson));
  return (
    booksOf(sections, (s) => ({
      book: s.book ?? null,
      position: s.section_position,
      title: s.section_title,
    }))
      // The training exams hold no lessons; their results are among the child's exams (adr 0183).
      .filter(({ book }) => !isTrainingBook(book))
      .map(({ book, units }) => ({
        title: book,
        chapters: units.map((section) => {
          const own = lessonsOfSection(counted, placements, section.section_id);
          const recaps =
            own.length > 0 ? [] : lessonsOfSection(others, placements, section.section_id);
          return { section, lessons: own.concat(recaps), recapsOnly: recaps.length > 0 };
        }),
      }))
  );
}

/** "4 of 5 lessons, chapter exam 90%"; "Recap videos" or "Coming Soon" where no lesson counts. */
export function chapterText({ section, recapsOnly }: Chapter): string {
  if (recapsOnly) return t.recapsOnly;
  if (section.lessons_total === 0) return t.lesson.comingSoon;
  return t.chapterFacts(
    t.of(section.lessons_completed, section.lessons_total),
    section.avg_best_exam_pct === null ? null : percentText(section.avg_best_exam_pct),
  );
}

export function percentText(value: number | null): string {
  return value === null ? t.noGrade : `${wholePercent(value)}%`;
}

/** "Completed", "Video 40% watched", "Not started" or "Coming Soon". */
export function lessonStatusText(row: LessonProgressRow): string {
  if (isComingSoonLesson(row)) return t.lesson.comingSoon;
  if (row.status === 'completed') return t.lesson.completed;
  if (row.status === 'not_started') return t.lesson.notStarted;
  return t.lesson.watched(wholeWatched(row.watched_pct));
}

/** "Quiz 80%": the lesson grade, or nothing before the first quiz. */
export function lessonGradeText(row: LessonProgressRow): string | null {
  const grade = lessonGradePct(row);
  return grade === null ? null : t.lesson.quiz(wholePercent(grade));
}

/** "7.5 of 10", or null while there is no score. */
export function scoreText({ score, max_score: max }: AttemptHistoryRow): string | null {
  if (score === null || max === null) return null;
  const round = (n: number) => Math.round(n * 10) / 10;
  return t.attempt.score(round(score), round(max));
}
