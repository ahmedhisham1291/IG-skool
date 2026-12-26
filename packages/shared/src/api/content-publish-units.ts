// The unit test requests of content-publish (W66c, docs/adr/0067): `content/year-<n>/<unit>/
// unit-test.json` becomes one exam of the unit's section. A unit is named by its folder key.
import { z } from 'zod';
import { LESSON_PACK_MAX_BYTES } from '../lesson-pack/pack.ts';
import { withdrawnSchema } from '../lesson-pack/withdrawn.ts';
import { schoolYearSchema } from '../school-year.ts';
import {
  publishSectionSchema,
  publishSubjectSchema,
  sha256Hex,
  SLUG_SOURCE,
  withdrawnState,
} from './content-publish-parts.ts';

/** Most units one unit_test_state request may ask about. */
export const UNIT_STATE_MAX = 200;

/** A unit folder of content/: `year-<n>/<unit folder>`. */
export const contentUnitKeySchema = z
  .string()
  .max(200)
  .regex(new RegExp(`^year-(7|8|9|10|11|12)/${SLUG_SOURCE}$`));

export const unitTestRequests = [
  z.strictObject({
    kind: z.literal('unit_test_state'),
    units: z.array(contentUnitKeySchema).min(1).max(UNIT_STATE_MAX),
  }),
  /**
   * Imports or updates the unit's test in place. With `publish`, the test is published once
   * every lesson of the unit's section is published.
   */
  z.strictObject({
    kind: z.literal('unit_test'),
    unit_key: contentUnitKeySchema,
    school_year: schoolYearSchema,
    subject: publishSubjectSchema,
    section: publishSectionSchema,
    test_hash: sha256Hex,
    test_text: z.string().min(1).max(LESSON_PACK_MAX_BYTES),
    publish: z.boolean(),
  }),
  /** The unit's test carries `withdrawn` (docs/adr/0129): off until it is imported without it. */
  z.strictObject({
    kind: z.literal('unit_test_withdraw'),
    unit_key: contentUnitKeySchema,
    withdrawn: withdrawnSchema,
  }),
] as const;

export const unitTestState = z.object({
  unit_key: z.string(),
  assessment_id: z.uuid(),
  /** Null while an import has not finished. */
  test_hash: sha256Hex.nullable(),
  published: z.boolean(),
  withdrawn: withdrawnState,
});
export type UnitTestState = z.infer<typeof unitTestState>;

export const unitTestResponses = [
  z.object({ kind: z.literal('unit_test_state'), units: z.array(unitTestState) }),
  z.object({
    kind: z.literal('unit_test'),
    assessment_id: z.uuid(),
    created: z.boolean(),
    /** False while the test changed nothing (same hash). */
    changed: z.boolean(),
    published: z.boolean(),
    /** Lessons of the unit not published yet; the test waits for them. */
    lessons_waiting: z.number().int().min(0),
    /**
     * True when staff hid the test and its file is the one last live: it stays hidden until the
     * file changes (adr 0074). Absent from a function deployed before that.
     */
    kept_hidden: z.boolean().default(false),
  }),
  z.object({
    kind: z.literal('unit_test_withdraw'),
    assessment_id: z.uuid(),
    changed: z.boolean(),
  }),
] as const;
