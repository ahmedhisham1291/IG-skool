// What each person on this phone has seen of the tours (docs/adr/0196). Pure.
import { z } from 'zod';

const seenSchema = z.object({
  /** "Don't show this again": no tour at all. */
  never: z.boolean(),
  /** The tours followed to their end. */
  done: z.array(z.string().max(40)).max(20),
});
export type Seen = z.infer<typeof seenSchema>;

export const NOTHING_SEEN: Seen = { never: false, done: [] };
/** A phone keeps this many people: a family and more. */
export const SEEN_PEOPLE_MAX = 20;

const fileSchema = z.record(z.string().max(64), seenSchema);
export type SeenFile = z.infer<typeof fileSchema>;

/** Anything unexpected reads as nothing seen. */
export function readSeen(text: string | null): SeenFile {
  if (!text) return {};
  try {
    const parsed = fileSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

/** The person's entry replaced and newest; the oldest people leave. */
export function withSeen(file: SeenFile, userId: string, seen: Seen): SeenFile {
  const others = Object.entries(file).filter(([id]) => id !== userId);
  return Object.fromEntries([...others, [userId, seen] as const].slice(-SEEN_PEOPLE_MAX));
}

/** After a tour: followed to its end it is done, and the checkbox ends them all. */
export function afterTour(seen: Seen, tour: string, end: { finished: boolean; never: boolean }) {
  return {
    never: seen.never || end.never,
    done: end.finished && !seen.done.includes(tour) ? [...seen.done, tour] : seen.done,
  };
}
