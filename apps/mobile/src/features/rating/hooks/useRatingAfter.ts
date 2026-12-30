import { toAppError, type AttemptSummary } from '@ig-skool/shared';
import { useEffect } from 'react';
import { logger } from '@/lib/logger';
import { keepAskedAt, lastAskedAt, requestRating } from '../api/store';
import { isGoodResult, mayAsk } from '../model/moment';

async function ask(): Promise<void> {
  try {
    const now = Date.now();
    if (!mayAsk(lastAskedAt(), now)) return;
    // Kept first: when it cannot be kept, nobody is asked, so nobody is asked each time.
    keepAskedAt(now);
    await requestRating();
  } catch (error) {
    logger.error('rating.not_asked', { reason: toAppError(error).code });
  }
}

/** Asks as the parent leaves the result, so that nothing covers it while they read. */
export function useRatingAfter(attempt: AttemptSummary | undefined): void {
  const good = attempt !== undefined && isGoodResult(attempt);
  useEffect(() => {
    if (!good) return;
    return () => void ask();
  }, [good]);
}
