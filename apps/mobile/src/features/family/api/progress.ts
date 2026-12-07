// One kid's progress for the parent (docs/adr/0008): sections, lessons and attempts.
import {
  PROGRESS_RPC,
  attemptHistoryRow,
  lessonProgressRow,
  sectionProgressRow,
  type AttemptHistoryRow,
  type LessonProgressRow,
  type SectionProgressRow,
} from '@ig-skool/shared';
import { z } from 'zod';
import { db, parseResult } from '@/lib/db';

export const ATTEMPTS_PAGE = 20;

export async function fetchSections(kidId: string): Promise<SectionProgressRow[]> {
  const result = await db().rpc(PROGRESS_RPC.kidSections, { p_kid: kidId });
  return parseResult(z.array(sectionProgressRow), result, 'kid sections');
}

export async function fetchLessons(kidId: string): Promise<LessonProgressRow[]> {
  const result = await db().rpc(PROGRESS_RPC.kidLessons, { p_kid: kidId });
  return parseResult(z.array(lessonProgressRow), result, 'kid lessons');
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
