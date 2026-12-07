// The kid's attempts, newest first, a page at a time (kid_attempt_history, docs/adr/0008).
import { PROGRESS_RPC, attemptHistoryRow, type AttemptHistoryRow } from '@ig-skool/shared';
import { z } from 'zod';
import { db, parseResult } from '@/lib/db';

export const HISTORY_PAGE = 20;

export async function fetchAttemptHistory(
  kidId: string,
  before: string | undefined,
): Promise<AttemptHistoryRow[]> {
  const result = await db().rpc(PROGRESS_RPC.kidAttempts, {
    p_kid: kidId,
    p_limit: HISTORY_PAGE,
    ...(before ? { p_before: before } : {}),
  });
  return parseResult(z.array(attemptHistoryRow), result, 'attempt history');
}
