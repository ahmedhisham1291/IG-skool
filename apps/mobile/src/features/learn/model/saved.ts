import type { Outline } from './outline';
import type { LessonHit } from './search';

/** The saved lessons the kid can still see, in the order of `ids`. */
export function savedHits(outline: Outline | undefined, ids: readonly string[]): LessonHit[] {
  if (!outline || ids.length === 0) return [];
  const byId = new Map<string, LessonHit>();
  for (const book of outline.books)
    for (const section of book.sections)
      for (const lesson of section.lessons)
        if (!byId.has(lesson.id)) byId.set(lesson.id, { lesson, section, book: book.title });
  return ids.flatMap((id) => byId.get(id) ?? []);
}

/** `ids` with the lesson first, or without it. */
export function withSaved(ids: readonly string[], lessonId: string, on: boolean): string[] {
  const rest = ids.filter((id) => id !== lessonId);
  return on ? [lessonId, ...rest] : rest;
}
