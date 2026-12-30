// The kid's saved lessons (docs/adr/0162): their own rows, read and written under RLS.
import { z } from 'zod';
import { db, dbError, readWholeList } from '@/lib/db';

const savedRow = z.object({ lesson_id: z.string(), created_at: z.string() });

/** The ids of the saved lessons, the newest first. */
export async function fetchSaved(): Promise<string[]> {
  const rows = await readWholeList(savedRow, 'saved lessons', (from, to) =>
    db()
      .from('saved_lessons')
      .select('lesson_id, created_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .order('lesson_id')
      .range(from, to),
  );
  return rows.map((r) => r.lesson_id);
}

/** Postgres: the row is there already, from another tap or another device. */
const DUPLICATE = '23505';

export async function setSaved(kidId: string, lessonId: string, on: boolean): Promise<void> {
  const table = db().from('saved_lessons');
  const { error } = on
    ? await table.insert({ lesson_id: lessonId })
    : await table.delete().eq('kid_id', kidId).eq('lesson_id', lessonId);
  if (error && !(on && error.code === DUPLICATE)) throw dbError(error, 'saved lessons');
}
