// What each person on this phone has seen of the tours (docs/adr/0196). Pure.
import { z } from 'zod';

const seenSchema = z.object({
  /** "Don't show this again": no tour at all. */
  never: z.boolean(),
});
export type Seen = z.infer<typeof seenSchema>;

export const NOTHING_SEEN: Seen = { never: false };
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
