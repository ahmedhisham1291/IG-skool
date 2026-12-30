// The weekly goal (docs/adr/0163): lessons finished in a week that begins on Sunday, in the time zone of
// the phone. Counted from the completion dates the outline already holds.
import type { Outline } from './outline';

export const DEFAULT_GOAL = 3;
/** The goals a kid can choose. */
export const GOALS = [1, 2, 3, 5] as const;

export interface GoalState {
  goal: number;
  /** Lessons finished this week. */
  done: number;
  reached: boolean;
  /** Weeks in a row that reached the goal; this one counts once it has, and breaks nothing before. */
  streak: number;
}

/** Midnight of the Sunday on or before `date`, moved by whole weeks. */
export function weekStart(date: Date, weeksAgo = 0): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - date.getDay() - 7 * weeksAgo,
  );
}

/** When each finished lesson was finished; a lesson placed in two chapters counts once. */
export function finishedAt(outline: Outline): Date[] {
  const at = new Map<string, Date>();
  for (const book of outline.books)
    for (const section of book.sections)
      for (const lesson of section.lessons)
        if (lesson.kind === 'lesson' && lesson.completedAt)
          at.set(lesson.id, new Date(lesson.completedAt));
  return [...at.values()];
}

export function goalState(finished: readonly Date[], goal: number, now: Date): GoalState {
  const inWeek = (weeksAgo: number) => {
    const from = weekStart(now, weeksAgo);
    const to = weekStart(now, weeksAgo - 1);
    return finished.filter((d) => d >= from && d < to).length;
  };
  const done = inWeek(0);
  const reached = done >= goal;
  let before = 0;
  while (inWeek(before + 1) >= goal) before += 1;
  return { goal, done, reached, streak: before + (reached ? 1 : 0) };
}
