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

/**
 * The kid's finished exams, newest first (docs/adr/0186). The view runs as the reader, so the rules
 * of the attempts table decide whose rows come back: the kid's own, or a parent's kid's.
 */
export async function fetchExamReports(
  kidId: string,
  before: string | undefined,
): Promise<AttemptHistoryRow[]> {
  const finished = db()
    .from('v_attempt_history')
    .select('*')
    .eq('kid_id', kidId)
    .eq('kind', 'exam')
    .neq('status', 'in_progress');
  const result = await (before ? finished.lt('started_at', before) : finished)
    .order('started_at', { ascending: false })
    .order('attempt_id')
    .limit(HISTORY_PAGE);
  return parseResult(z.array(attemptHistoryRow), result, 'exam reports');
}
