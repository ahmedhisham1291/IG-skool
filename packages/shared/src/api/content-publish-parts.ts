// Building blocks of the content-publish requests (content-publish.ts, content-publish-units.ts).
import { z } from 'zod';
import { WITHDRAWN_REASON_MAX } from '../lesson-pack/withdrawn.ts';

export const sha256Hex = z.string().regex(/^[0-9a-f]{64}$/);
export const SLUG_SOURCE = /[a-z0-9]+(-[a-z0-9]+)*/.source;
export const position = z.number().int().min(0).max(10_000);
export const title = z.string().trim().min(1).max(120);

/** The `withdrawn` marker as a project holds it; null without one (docs/adr/0129). */
export const withdrawnState = z
  .object({ reason: z.string().max(WITHDRAWN_REASON_MAX), date: z.string() })
  .nullable()
  .default(null);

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

/** The book a unit follows (`Learner 8`), from content/year-<n>/books.json (W181, adr 0108). */
export const bookTitle = z.string().trim().min(1).max(60);

/**
 * The unit (section) a lesson or unit test goes into, with its book when the year has books.
 * `adopt` comes with every book and only with a book: true for a unit of the year's main book,
 * which alone may take over a unit of its title made before the year had books (A-27, adr 0108).
 * The publishing tool keeps it out of the pack and test hashes.
 */
export const publishSectionSchema = z
  .strictObject({
    title,
    position,
    book: bookTitle.optional(),
    adopt: z.boolean().optional(),
    /** A unit that holds an exam and no lessons (docs/adr/0183). */
    exams_only: z.literal(true).optional(),
  })
  .refine((s) => (s.book === undefined) === (s.adopt === undefined), {
    message: 'adopt comes with a book, and only with one',
    path: ['adopt'],
  });

/** Most other units one lesson is also shown in (lesson_placements). */
export const PLACEMENTS_MAX = 5;

/** The other units a lesson is also shown in, besides its home unit (W181). */
export const publishPlacementsSchema = z
  .array(z.strictObject({ section: publishSectionSchema, position }))
  .max(PLACEMENTS_MAX);
