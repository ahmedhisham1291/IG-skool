// What a chapter (a book unit) shows besides its progress (docs/adr/0112): its one-topic lessons
// and recap items in order, and the chapter lab built from its lessons' own labs. Pure.

/** A lesson's kind and lab, and the recap item that covers it, from the content tables. */
export interface LessonFacts {
  kind: 'lesson' | 'recap';
  labSlug: string | null;
  /**
   * Whether the lesson has something to complete (a ready video or a published quiz), as the
   * server's lesson_completable() says; false: a lesson coming soon (docs/adr/0117).
   */
  completable: boolean;
}

/** A chapter's figures: lessons done of those ready, and how many one-topic lessons it plans. */
export interface ChapterCounts {
  done: number;
  /** Lessons with something to complete: the server's count (lesson_completable). */
  ready: number;
  /** Every one-topic lesson shown, coming-soon ones included. */
  planned: number;
}

export interface RecapCover {
  recapId: string;
  lessonId: string;
}

/** The recap item covering each lesson: the first one listed, by lesson id. */
export function recapOf(covers: readonly RecapCover[]): ReadonlyMap<string, string> {
  const map = new Map<string, string>();
  for (const c of covers) if (!map.has(c.lessonId)) map.set(c.lessonId, c.recapId);
  return map;
}

/** How many lessons each recap item covers, by recap id. */
export function coverCounts(covers: readonly RecapCover[]): ReadonlyMap<string, number> {
  const map = new Map<string, number>();
  for (const c of covers) map.set(c.recapId, (map.get(c.recapId) ?? 0) + 1);
  return map;
}

/** How a chapter's or a book's counts read (docs/adr/0117). */
export type CountsLine =
  | { kind: 'done'; done: number; total: number }
  | { kind: 'some_ready'; done: number; ready: number; planned: number }
  | { kind: 'soon'; planned: number };

/**
 * "2 of 5 lessons done" while every lesson is ready; "2 of 5 done, 5 of 15 ready" while some are
 * coming soon; "Coming soon: 15 lessons" while none is. Coming-soon lessons never lower the share.
 */
export function countsLine({ done, ready, planned }: ChapterCounts): CountsLine {
  if (ready === 0 && planned > 0) return { kind: 'soon', planned };
  if (planned > ready) return { kind: 'some_ready', done, ready, planned };
  return { kind: 'done', done, total: ready };
}

/** The share drawn on the arc, or null when nothing is ready (no arc on a coming-soon chapter). */
export function countsProgress({ done, ready }: ChapterCounts): number | null {
  return ready === 0 ? null : done / ready;
}

/** A chapter's counts from its outline figures. */
export function sectionCounts(s: {
  lessonsCompleted: number;
  lessonsTotal: number;
  lessonsPlanned: number;
}): ChapterCounts {
  return { done: s.lessonsCompleted, ready: s.lessonsTotal, planned: s.lessonsPlanned };
}

/** A book's counts: its chapters' added up. */
export function sumCounts(list: readonly ChapterCounts[]): ChapterCounts {
  return list.reduce(
    (a, c) => ({ done: a.done + c.done, ready: a.ready + c.ready, planned: a.planned + c.planned }),
    { done: 0, ready: 0, planned: 0 },
  );
}
