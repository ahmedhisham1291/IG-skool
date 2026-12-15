// Delivers a queued exam submission: send with retries, and drop it from the queue once the
// server has it (docs/adr/0031), with the answers kept for resuming (docs/adr/0095). Used by the
// exam screen and, after the app reopens, by the SubmitOutboxHost. One delivery per attempt runs
// at a time on this phone.
import { isAppError, toAppError, type AppError } from '@ig-skool/shared';
import { logger } from '@/lib/logger';
import { withRetry, type RetryPolicy } from '@/lib/retry';
import { isFinal, isRetryable, type QueuedSubmit } from '../model/submit';
import type { AttemptSummary } from '../model/types';
import { submitAttempt } from './attempts';
import { forgetSavedExam } from './savedExam';
import { clearSubmit, queuedSubmits } from './submitOutbox';

export type Delivery =
  /** The server has the submission (`attempt` is null when it had it already: `conflict`). */
  | { status: 'done'; attempt: AttemptSummary | null }
  /** Not delivered; it stays queued unless `dropped`. */
  | { status: 'failed'; error: AppError; dropped: boolean }
  /** Another delivery of the same attempt is running. */
  | { status: 'busy' };

const running = new Set<string>();

/** The attempt is closed for this phone: its queued submission and its saved answers go. */
async function settle(attemptId: string): Promise<void> {
  await clearSubmit(attemptId);
  await forgetSavedExam(attemptId).catch(() => undefined);
}

export interface DeliverOptions extends RetryPolicy {
  /** For tests. */
  random?: () => number;
  sleep?: (ms: number) => Promise<void>;
}

export async function deliverSubmit(
  queued: QueuedSubmit,
  options: DeliverOptions,
): Promise<Delivery> {
  const id = queued.attempt_id;
  if (running.has(id)) return { status: 'busy' };
  running.add(id);
  try {
    const attempt = await withRetry((left) => submitAttempt(id, queued.answers, left), {
      ...options,
      retryable: isRetryable,
    });
    await settle(id);
    return { status: 'done', attempt };
  } catch (error) {
    if (isAppError(error) && error.code === 'conflict') {
      await settle(id);
      return { status: 'done', attempt: null };
    }
    const dropped = isFinal(error);
    if (dropped) await settle(id);
    const appError = toAppError(error);
    if (!isRetryable(error))
      logger.error('exam submit failed', {
        reason: appError.code,
        where: dropped ? 'dropped' : 'kept',
      });
    return { status: 'failed', error: appError, dropped };
  } finally {
    running.delete(id);
  }
}

/** Sends every queued submission, oldest first; the ids the server confirmed. */
export async function deliverQueued(options: DeliverOptions): Promise<string[]> {
  const done: string[] = [];
  for (const queued of await queuedSubmits()) {
    const result = await deliverSubmit(queued, options);
    if (result.status === 'done') done.push(queued.attempt_id);
  }
  return done;
}
