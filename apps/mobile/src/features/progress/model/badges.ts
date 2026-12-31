// The kid's badges (docs/adr/0175), read from what is finished: nothing is stored. Pure.
import { STREAK_REWARDS } from '@ig-skool/shared';
import type { Outline, OutlineSection } from '@/features/learn';

export type Badge =
  | { kind: 'chapter'; id: string; section: OutlineSection; star: boolean }
  | { kind: 'lessons' | 'streak'; id: string; count: number };

export interface Badges {
  earned: Badge[];
  /** The next ones to earn, with how far they are, 0 to 1. */
  next: { badge: Badge; progress: number }[];
}

export const LESSON_BADGES = [1, 10, 25, 50, 100, 200] as const;
/** One for each number of days that earns points (docs/adr/0179). */
export const STREAK_BADGES = STREAK_REWARDS.map((r) => r.days);
/** A chapter exam from here puts a star on the chapter's badge. */
export const STAR_PCT = 80;

export function isFinished(s: OutlineSection): boolean {
  return s.lessonsTotal > 0 && s.lessonsCompleted >= s.lessonsTotal;
}

function steps(kind: 'lessons' | 'streak', marks: readonly number[], have: number): Badges {
  const badge = (count: number): Badge => ({ kind, id: `${kind}-${count}`, count });
  const next = marks.find((mark) => mark > have);
  return {
    earned: marks.filter((mark) => mark <= have).map(badge),
    next: next === undefined ? [] : [{ badge: badge(next), progress: have / next }],
  };
}

export function badgesOf(outline: Outline, bestStreak: number): Badges {
  const sections = outline.books.flatMap((b) => b.sections);
  const chapter = (section: OutlineSection): Badge => ({
    kind: 'chapter',
    id: `chapter-${section.id}`,
    section,
    star: (section.avgGradePct ?? 0) >= STAR_PCT,
  });
  const lessons = steps(
    'lessons',
    LESSON_BADGES,
    // A lesson placed in two chapters counts once.
    new Set(
      sections.flatMap((s) =>
        s.lessons.flatMap((l) => (l.kind === 'lesson' && l.completedAt ? [l.id] : [])),
      ),
    ).size,
  );
  const streak = steps('streak', STREAK_BADGES, bestStreak);
  // The chapter that is closest to its end.
  const nearest = sections
    .filter((s) => !isFinished(s) && s.lessonsCompleted > 0)
    .map((s) => ({ badge: chapter(s), progress: s.lessonsCompleted / s.lessonsTotal }))
    .sort((a, b) => b.progress - a.progress)
    .slice(0, 1);
  return {
    earned: [...sections.filter(isFinished).map(chapter), ...lessons.earned, ...streak.earned],
    next: [...nearest, ...lessons.next, ...streak.next],
  };
}
