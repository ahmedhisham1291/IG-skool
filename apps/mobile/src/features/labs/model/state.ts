// How far a kid is in a lab, from what the server keeps and what this app saw since (docs/adr/0199). Pure.
import type { KidLabRow, LabProgress } from '@ig-skool/shared';

export interface LabState {
  done: number;
  total: number;
  /** Every question was done once; Reset and playing again do not take that back. */
  finished: boolean;
}

export function labState(saved: KidLabRow | undefined, live: LabProgress | null): LabState | null {
  const best =
    live && (!saved || live.total !== saved.total || live.done > saved.done) ? live : saved;
  if (!best) return null;
  const finished = (saved?.finished_at ?? null) !== null || best.done === best.total;
  return best.done === 0 && !finished ? null : { done: best.done, total: best.total, finished };
}
