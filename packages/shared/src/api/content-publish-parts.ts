// Building blocks of the content-publish requests (content-publish.ts, content-publish-units.ts).
import { z } from 'zod';

export const sha256Hex = z.string().regex(/^[0-9a-f]{64}$/);
export const SLUG_SOURCE = /[a-z0-9]+(-[a-z0-9]+)*/.source;
export const position = z.number().int().min(0).max(10_000);
export const title = z.string().trim().min(1).max(120);

/** The subject a lesson or unit test goes into: the year's main course or an extra one. */
export const publishSubjectSchema = z.strictObject({
  slug: z
    .string()
    .max(60)
    .regex(new RegExp(`^${SLUG_SOURCE}$`)),
  title,
  /** Only for an extra course of a year (content/year-<n>/courses.json, adr 0066). */
  position: position.optional(),
});
