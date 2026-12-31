// What a placement test says (docs/adr/0176). Pure.
import type { PlacementChapterRow } from '@ig-skool/shared';

export type PlacementState =
  | { status: 'none' }
  | { status: 'open'; answered: number; total: number }
  | {
      status: 'done';
      /** Chapters answered wrong, in the order of the book: where to begin. */
      begin: PlacementChapterRow[];
      known: PlacementChapterRow[];
    };

export function placementState(rows: readonly PlacementChapterRow[]): PlacementState {
  if (rows.length === 0) return { status: 'none' };
  const answered = rows.filter((r) => r.is_correct !== null).length;
  if (answered < rows.length) return { status: 'open', answered, total: rows.length };
  return {
    status: 'done',
    begin: rows.filter((r) => r.is_correct === false),
    known: rows.filter((r) => r.is_correct === true),
  };
}
