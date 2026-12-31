// Getting ready for a school exam (docs/adr/0174): the lessons left in its book shared out over the days,
// with the last days kept for going over things. Pure.
import type { Outline, OutlineLesson } from './outline';

export interface ExamDate {
  /** `2027-05-12`. */
  on: string;
  book: string;
}

export interface ExamPlan {
  book: string;
  /** 0 on the day of the exam. */
  daysLeft: number;
  /** Lessons of the book not finished yet. */
  lessonsLeft: number;
  /** What today asks for; 0 once the lessons are done or while the last days are for revision. */
  perDay: number;
  /** Lessons to do today, in the order of the book. */
  today: OutlineLesson[];
  /** Lessons of the book finished today. */
  doneToday: number;
  /** More lessons than a day should hold: the plan asks for the most and says so. */
  tight: boolean;
}

/** Nobody learns more than this in a day beside school. */
export const MOST_A_DAY = 3;
const DAY = 86_400_000;

/** Days kept free before the exam: a fifth of the time, one day at least and seven at most. */
export function revisionDays(daysLeft: number): number {
  return Math.min(7, Math.max(1, Math.floor(daysLeft / 5)));
}

function dateOf(on: string): Date {
  const [y, m, d] = on.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d);
}

/** Whole days from today to the day; a change of the clock in between makes no difference. */
export function daysUntil(on: string, now: Date): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((dateOf(on).getTime() - today.getTime()) / DAY);
}

/** The books that have something to learn, by title. */
export function examBooks(outline: Outline): string[] {
  return outline.books
    .filter((b) => b.sections.some((s) => s.lessons.some(counts)))
    .map((b) => b.title);
}

const counts = (l: OutlineLesson) => l.kind === 'lesson' && !l.comingSoon;

/** Null when there is no exam, or it is over. */
export function examPlan(outline: Outline, exam: ExamDate | null, now: Date): ExamPlan | null {
  if (!exam) return null;
  const daysLeft = daysUntil(exam.on, now);
  if (daysLeft < 0) return null;
  const book = outline.books.find((b) => b.title === exam.book);
  // A lesson placed in two chapters counts once.
  const lessons = [
    ...new Map(
      (book?.sections ?? []).flatMap((s) => s.lessons.filter(counts).map((l) => [l.id, l])),
    ),
  ].map(([, lesson]) => lesson);
  const isToday = (at: string | null) =>
    at !== null && new Date(at).toDateString() === now.toDateString();
  const doneToday = lessons.filter((l) => isToday(l.completedAt)).length;
  const left = lessons.filter((l) => l.completedAt === null);
  // Counted from this morning, so that finishing one lesson does not ask for another.
  const morning = left.length + doneToday;
  const days = daysLeft - revisionDays(daysLeft);
  const share = days <= 0 ? 0 : Math.ceil(morning / days);
  const perDay = Math.min(MOST_A_DAY, share);
  return {
    book: exam.book,
    daysLeft,
    lessonsLeft: left.length,
    perDay: left.length === 0 ? 0 : perDay,
    today: left.slice(0, Math.max(0, perDay - doneToday)),
    doneToday,
    tight: daysLeft > 0 && left.length > 0 && (share > MOST_A_DAY || days <= 0),
  };
}
