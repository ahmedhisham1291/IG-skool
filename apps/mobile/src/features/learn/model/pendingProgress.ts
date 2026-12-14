// Video progress the server has not confirmed yet (docs/adr/0071). Each kid has one small list on
// the phone: at most one entry per lesson, holding every part watched that is not known to be
// saved, and at most MAX_PENDING_LESSONS lessons. Sending an entry again is harmless: the server
// unions the ranges with what it has and never lowers progress (docs/adr/0031).
import {
  isAppError,
  MAX_WATCH_RANGES,
  mergeRanges,
  saveProgressRequest,
  uncovered,
  type SaveProgressRequest,
} from '@ig-skool/shared';
import { z } from 'zod';

/** Lessons kept per kid; the oldest goes first when a new one comes. */
export const MAX_PENDING_LESSONS = 5;

const pendingSchema = z.strictObject({
  v: z.literal(1),
  items: z.array(saveProgressRequest).max(MAX_PENDING_LESSONS),
});

/** The stored list, or an empty one when it is missing or damaged. */
export function readPending(text: string | null): SaveProgressRequest[] {
  if (!text) return [];
  try {
    const parsed = pendingSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data.items : [];
  } catch {
    return [];
  }
}

export function writePending(items: SaveProgressRequest[]): string {
  return JSON.stringify({ v: 1, items });
}

function joinRanges(a: SaveProgressRequest['ranges'], b: SaveProgressRequest['ranges']) {
  return mergeRanges([...a, ...b])
    .slice(-MAX_WATCH_RANGES)
    .map(([x, y]) => [x, y] as [number, number]);
}

/** The list with `body` added: joined with the lesson's entry, moved to the end, bounded. */
export function withPending(
  items: SaveProgressRequest[],
  body: SaveProgressRequest,
): SaveProgressRequest[] {
  const before = items.find((i) => i.lesson_id === body.lesson_id);
  const entry = before ? { ...body, ranges: joinRanges(before.ranges, body.ranges) } : body;
  return [...items.filter((i) => i.lesson_id !== body.lesson_id), entry].slice(
    -MAX_PENDING_LESSONS,
  );
}

/**
 * The list without the lesson's entry when `sent` covers all of it (its ranges and its position);
 * an entry that grew since `sent` left stays for its own save.
 */
export function withoutSent(
  items: SaveProgressRequest[],
  sent: SaveProgressRequest,
): SaveProgressRequest[] {
  return items.filter(
    (i) =>
      i.lesson_id !== sent.lesson_id ||
      i.position_s !== sent.position_s ||
      uncovered(sent.ranges, i.ranges).length > 0,
  );
}

/** Refusals after which the save can never be accepted, so it leaves the phone. */
export function isFinalSaveError(error: unknown): boolean {
  return (
    isAppError(error) &&
    (['forbidden', 'conflict', 'not_found', 'bad_request'] as string[]).includes(error.code)
  );
}
