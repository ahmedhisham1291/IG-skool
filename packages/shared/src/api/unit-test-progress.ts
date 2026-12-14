// kid_unit_test_progress (W66c, docs/adr/0067): each published end-of-unit test of a kid's year
// with the kid's attempts and best result. Called with PROGRESS_RPC.kidUnitTests and
// kidProgressArgs, for the kid, the parent, the kid's teachers and admins.
import { z } from 'zod';
import { attemptsLeft } from './exam-attempts.ts';

export const unitTestStatusSchema = z.enum(['not_started', 'in_progress', 'tried', 'done']);
export type UnitTestStatus = z.infer<typeof unitTestStatusSchema>;

export const unitTestProgressRow = z.object({
  kid_id: z.uuid(),
  subject_id: z.uuid(),
  subject_position: z.number().int(),
  section_id: z.uuid(),
  section_position: z.number().int(),
  assessment_id: z.uuid(),
  title: z.string(),
  time_limit_s: z.number().int().positive().nullable(),
  max_attempts: z.number().int().positive().nullable(),
  /** Every started attempt, expired ones included. */
  attempts_used: z.number().int().min(0),
  /** Best submitted attempt; null until one is submitted in time. */
  best_pct: z.number().min(0).max(100).nullable(),
  last_attempt_at: z.string().nullable(),
  /** `tried`: attempts used, none submitted in time. */
  status: unitTestStatusSchema,
  /** Published lessons of the unit the kid has completed, of all of them (W81). */
  lessons_done: z.number().int().min(0),
  lessons_total: z.number().int().min(0),
  /** True until every published lesson of the unit is completed: no new attempt starts (W81). */
  locked: z.boolean(),
});
export type UnitTestProgressRow = z.infer<typeof unitTestProgressRow>;

/** Attempts the kid may still start at the unit test; null when unlimited. */
export function unitTestAttemptsLeft(
  row: Pick<UnitTestProgressRow, 'attempts_used' | 'max_attempts'>,
): number | null {
  return attemptsLeft(row.attempts_used, row.max_attempts);
}
