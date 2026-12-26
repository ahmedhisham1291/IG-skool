import type { Withdrawn } from '@ig-skool/shared';

/** The marker of a lessons or assessments row (docs/adr/0129), or null. */
export function withdrawnOf(row: {
  withdrawn_reason: string | null;
  withdrawn_on: string | null;
}): Withdrawn | null {
  return row.withdrawn_on === null || row.withdrawn_reason === null
    ? null
    : { reason: row.withdrawn_reason, date: row.withdrawn_on };
}
