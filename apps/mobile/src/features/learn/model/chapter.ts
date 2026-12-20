// What a chapter (a book unit) shows besides its progress (docs/adr/0112): its one-topic lessons
// and recap items in order, and the chapter lab built from its lessons' own labs. Pure.

/** A lesson's kind and lab, and the recap item that covers it, from the content tables. */
export interface LessonFacts {
  kind: 'lesson' | 'recap';
  labSlug: string | null;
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
