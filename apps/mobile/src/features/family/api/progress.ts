// One kid's progress for the parent (docs/adr/0008): sections, lessons and attempts. Every list
// of the kid is counted and read whole in pages of 1,000 (docs/adr/0079), in the order the kid's
// own outline reads it (features/learn/api/outline.ts): the Data API answers at most 1,000 rows
// per request and cuts the rest without an error.
import {
  PROGRESS_RPC,
  attemptHistoryRow,
  kidTimeSpentRow,
  lessonPlacementRow,
  lessonProgressRow,
  sectionProgressRow,
  unitTestProgressRow,
  type AttemptHistoryRow,
  type KidTimeSpentRow,
  type LessonPlacementRow,
  type LessonProgressRow,
  type SectionProgressRow,
  type UnitTestProgressRow,
} from '@ig-skool/shared';
import { z } from 'zod';
import { db, parseResult, readWholeList } from '@/lib/db';

export const ATTEMPTS_PAGE = 20;
/** Every list asks for the exact total, which `readWholeList` checks the rows against. */
const counted = { count: 'exact' } as const;

export function fetchSections(kidId: string): Promise<SectionProgressRow[]> {
  return readWholeList(sectionProgressRow, 'kid sections', (from, to) =>
    db()
      .rpc(PROGRESS_RPC.kidSections, { p_kid: kidId }, counted)
      .order('section_position')
      .order('section_title')
      .order('section_id')
      .range(from, to),
  );
}

/** Video watched and closed exam time (kid_time_spent); one row. */
export async function fetchTimeSpent(kidId: string): Promise<KidTimeSpentRow> {
  const result = await db().rpc(PROGRESS_RPC.kidTimeSpent, { p_kid: kidId });
  const rows = parseResult(z.array(kidTimeSpentRow), result, 'kid time spent');
  return rows[0] ?? { video_s: 0, exam_s: 0, exams: 0 };
}

export function fetchLessons(kidId: string): Promise<LessonProgressRow[]> {
  return readWholeList(lessonProgressRow, 'kid lessons', (from, to) =>
    db()
      .rpc(PROGRESS_RPC.kidLessons, { p_kid: kidId }, counted)
      .order('subject_position')
      .order('section_position')
      .order('lesson_position')
      .order('lesson_title')
      .order('lesson_id')
      .range(from, to),
  );
}

/**
 * The live lessons with nothing to complete yet, shown as coming soon (docs/adr/0117): the
 * server's lesson_completable() through the computed field `completable`; RLS decides which.
 */
export async function fetchComingSoon(): Promise<ReadonlySet<string>> {
  const row = z.object({ id: z.string(), kind: z.string(), completable: z.boolean() });
  const rows = await readWholeList(row, 'coming-soon lessons', (from, to) =>
    db().from('lessons').select('id, kind, completable', counted).order('id').range(from, to),
  );
  return new Set(rows.filter((r) => r.kind === 'lesson' && !r.completable).map((r) => r.id));
}

/**
 * Where lessons are also shown besides their home unit (W181). (lesson, unit) is unique
 * (lesson_placements_once), so the order is total; a unit sorts its lessons itself.
 */
export function fetchPlacements(kidId: string): Promise<LessonPlacementRow[]> {
  return readWholeList(lessonPlacementRow, 'kid lesson placements', (from, to) =>
    db()
      .rpc(PROGRESS_RPC.kidPlacements, { p_kid: kidId }, counted)
      .order('section_id')
      .order('position')
      .order('lesson_id')
      .range(from, to),
  );
}

/** The kid's end-of-unit tests with attempts and best result (W66c). */
export function fetchUnitTests(kidId: string): Promise<UnitTestProgressRow[]> {
  return readWholeList(unitTestProgressRow, 'kid unit tests', (from, to) =>
    db()
      .rpc(PROGRESS_RPC.kidUnitTests, { p_kid: kidId }, counted)
      .order('subject_position')
      .order('section_position')
      .order('section_id')
      .order('assessment_id')
      .range(from, to),
  );
}

/** A page of attempts, newest first; `before` is the started_at of the last row shown. */
export async function fetchAttempts(
  kidId: string,
  before: string | undefined,
): Promise<AttemptHistoryRow[]> {
  const result = await db().rpc(PROGRESS_RPC.kidAttempts, {
    p_kid: kidId,
    p_limit: ATTEMPTS_PAGE,
    ...(before ? { p_before: before } : {}),
  });
  return parseResult(z.array(attemptHistoryRow), result, 'kid attempts');
}
