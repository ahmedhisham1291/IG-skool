// Delivers a queued exam submission: send with retries, and drop it from the queue once the
// server has it (docs/adr/0031), with the answers kept for resuming (docs/adr/0095). Used by the
// exam screen and, after the app reopens, by the SubmitOutboxHost. One delivery per attempt runs
// at a time on this phone.
import { AppError, isAppError, toAppError } from '@ig-skool/shared';
import { logger } from '@/lib/logger';
import { currentUserId } from '@/lib/session';
import { withRetry, type RetryPolicy } from '@/lib/retry';
import { isFinal, isOwnedBy, isRetryable, isStale, type QueuedSubmit } from '../model/submit';
import type { AttemptSummary } from '../model/types';
import { submitAttempt } from './attempts';
import { forgetSavedExam } from './savedExam';
import { clearSubmit, queuedSubmits, submitOwners } from './submitOutbox';

export type Delivery =
  /** The server has the submission (`attempt` is null when it had it already: `conflict`). */
  | { status: 'done'; attempt: AttemptSummary | null }
  /** Not delivered; it stays queued unless `dropped`. */
  | { status: 'failed'; error: AppError; dropped: boolean }
  /** Another delivery of the same attempt is running. */
  | { status: 'busy' };

const running = new Set<string>();

/** The attempts whose answers the server took from this phone, since the app started. */
const taken = new Set<string>();

export function wasHandedIn(attemptId: string): boolean {
  return taken.has(attemptId);
}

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
    // The kid may change between tries (a sign-out, a sibling's sign-in): no try goes out with
    // another kid's session, and only the owner's own session can drop the entry (adr 0054).
    const owner = (await submitOwners())[id] ?? null;
    const ownerIn = () => isOwnedBy(owner, currentUserId());
    const send = async (left: number | undefined) => {
      if (!ownerIn()) throw new AppError('unauthenticated');
      return submitAttempt(id, queued.answers, left);
    };
    try {
      const attempt = await withRetry(send, { ...options, retryable: isRetryable });
      taken.add(id);
      await settle(id);
      return { status: 'done', attempt };
    } catch (error) {
      return await failed(id, error, ownerIn());
    }
  } finally {
    running.delete(id);
  }
}

/** A delivery that did not get through: `conflict` means done; a final refusal drops it. */
async function failed(id: string, error: unknown, ownerIn: boolean): Promise<Delivery> {
  if (ownerIn && isAppError(error) && error.code === 'conflict') {
    await settle(id);
    return { status: 'done', attempt: null };
  }
  const dropped = ownerIn && isFinal(error);
  if (dropped) await settle(id);
  const appError = toAppError(error);
  if (!isRetryable(error))
    logger.error('exam submit failed', {
      reason: appError.code,
      where: dropped ? 'dropped' : 'kept',
    });
  return { status: 'failed', error: appError, dropped };
}

/**
 * Sends the signed-in kid's queued submissions, oldest first; the ids the server confirmed.
 * Another kid's entry waits for its owner's sign-in and is never sent with this session, so a
 * `not_found` cannot drop it; it leaves, with its saved answers, only once it is stale (adr 0054).
 */
export async function deliverQueued(
  options: DeliverOptions,
  kidId: string | null,
  now = Date.now(),
): Promise<string[]> {
  const done: string[] = [];
  const queue = await queuedSubmits();
  const owners = await submitOwners();
  for (const queued of queue) {
    if (!isOwnedBy(owners[queued.attempt_id] ?? null, kidId)) {
      if (isStale(queued, now)) await settle(queued.attempt_id);
      continue;
    }
    const result = await deliverSubmit(queued, options);
    if (result.status === 'done') done.push(queued.attempt_id);
  }
  return done;
}
