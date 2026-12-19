// One kid's progress for the parent (docs/adr/0008): sections, lessons and attempts.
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
import { db, parseResult } from '@/lib/db';

export const ATTEMPTS_PAGE = 20;

export async function fetchSections(kidId: string): Promise<SectionProgressRow[]> {
  const result = await db().rpc(PROGRESS_RPC.kidSections, { p_kid: kidId });
  return parseResult(z.array(sectionProgressRow), result, 'kid sections');
}

/** Video watched and closed exam time (kid_time_spent); one row. */
export async function fetchTimeSpent(kidId: string): Promise<KidTimeSpentRow> {
  const result = await db().rpc(PROGRESS_RPC.kidTimeSpent, { p_kid: kidId });
  const rows = parseResult(z.array(kidTimeSpentRow), result, 'kid time spent');
  return rows[0] ?? { video_s: 0, exam_s: 0, exams: 0 };
}

export async function fetchLessons(kidId: string): Promise<LessonProgressRow[]> {
  const result = await db().rpc(PROGRESS_RPC.kidLessons, { p_kid: kidId });
  return parseResult(z.array(lessonProgressRow), result, 'kid lessons');
}

/** Where lessons are also shown besides their home unit (W181). */
export async function fetchPlacements(kidId: string): Promise<LessonPlacementRow[]> {
  const result = await db().rpc(PROGRESS_RPC.kidPlacements, { p_kid: kidId });
  return parseResult(z.array(lessonPlacementRow), result, 'kid lesson placements');
}

/** The kid's end-of-unit tests with attempts and best result (W66c). */
export async function fetchUnitTests(kidId: string): Promise<UnitTestProgressRow[]> {
  const result = await db().rpc(PROGRESS_RPC.kidUnitTests, { p_kid: kidId });
  return parseResult(z.array(unitTestProgressRow), result, 'kid unit tests');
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
