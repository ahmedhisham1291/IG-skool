// What a chapter (a book unit) shows besides its progress (docs/adr/0112): its one-topic lessons
// and recap items in order, and the chapter lab built from its lessons' own labs. Pure.

/** A chapter's figures: lessons done of those ready, and how many one-topic lessons it plans. */
export interface ChapterCounts {
  done: number;
  /** Lessons with something to complete: the server's count (lesson_completable). */
  ready: number;
  /** Every one-topic lesson shown, coming-soon ones included. */
  planned: number;
  /** Labs of chapters that show nothing else yet (docs/adr/0177). */
  labs?: number;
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
  | { kind: 'soon'; planned: number }
  | { kind: 'labs'; labs: number }
  | { kind: 'recaps' };

/**
 * "2 of 5 lessons done" while every lesson is ready; "2 of 5 done, 5 of 15 ready" while some are
 * coming soon; "Coming soon: 15 lessons" while none is. Coming-soon lessons never lower the share.
 * A chapter with no lesson yet says how many labs it has (docs/adr/0177); one with recap items only, its lessons hidden until they are complete (docs/adr/0137), has
 * nothing to count.
 */
export function countsLine({ done, ready, planned, labs = 0 }: ChapterCounts): CountsLine {
  if (ready === 0 && planned > 0) return { kind: 'soon', planned };
  if (ready === 0) return labs > 0 ? { kind: 'labs', labs } : { kind: 'recaps' };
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
  lessons: readonly unknown[];
  labs: readonly unknown[];
}): ChapterCounts {
  return {
    done: s.lessonsCompleted,
    ready: s.lessonsTotal,
    planned: s.lessonsPlanned,
    labs: s.lessons.length === 0 ? s.labs.length : 0,
  };
}

/** A book's counts: its chapters' added up. */
export function sumCounts(list: readonly ChapterCounts[]): ChapterCounts {
  return list.reduce(
    (a, c) => ({
      done: a.done + c.done,
      ready: a.ready + c.ready,
      planned: a.planned + c.planned,
      labs: (a.labs ?? 0) + (c.labs ?? 0),
    }),
    { done: 0, ready: 0, planned: 0, labs: 0 },
  );
}
