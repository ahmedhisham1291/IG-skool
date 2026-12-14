// Sending an exam so that it is never lost (docs/adr/0031). The answers are stored on the phone
// as a queued submission before the first send, and stay there until the server confirms it. A
// send that times out or meets a busy server is tried again with backoff and jitter; the server
// answers a repeated submission with the stored result, so a retry of one that did arrive is safe.
import { isAppError, submittedAnswer } from '@ig-skool/shared';
import { z } from 'zod';
import type { RetryPolicy } from '@/lib/retry';

/** One send gives up after this long and counts as a lost connection. */
export const SUBMIT_TIMEOUT_MS = 20_000;
/**
 * Retries while the exam screen is open: at most a minute of tries and waits in all, so a send
 * that starts at the deadline (after the auto-submit spread) ends inside the server's grace
 * (EXAM_GRACE_S), and the kid then sees the failure with Retry while it stays queued (adr 0054).
 */
export const SUBMIT_RETRY: RetryPolicy = {
  baseMs: 1_000,
  capMs: 15_000,
  maxTries: 6,
  totalMs: 60_000,
};
/** Retries of queued submissions when the app opens again: a few, then the next opening. */
export const RESEND_RETRY: RetryPolicy = { baseMs: 1_000, capMs: 8_000, maxTries: 3 };
/** Quiz answers: a couple of quick retries; the kid can press check again after that. */
export const ANSWER_TIMEOUT_MS = 15_000;
export const ANSWER_RETRY: RetryPolicy = { baseMs: 500, capMs: 4_000, maxTries: 3 };

/**
 * An exam that submits itself at its deadline waits a random time up to this long first, so the
 * phones of a whole class do not all send on the same second. Well inside the grace.
 */
export const AUTO_SUBMIT_SPREAD_MS = 10_000;

export function autoSubmitDelayMs(random = Math.random): number {
  return Math.floor(random() * AUTO_SUBMIT_SPREAD_MS);
}

/** Failures worth another try: the network, a busy or failing server, a rate limit. */
export function isRetryable(error: unknown): boolean {
  return (
    isAppError(error) && (['network', 'internal', 'rate_limited'] as string[]).includes(error.code)
  );
}

/**
 * Failures after which the queued submission can never be accepted, so it is dropped: the attempt
 * is not this kid's or no longer exists, or the request is not valid. `conflict` means the attempt
 * is already closed on the server: the submission is done.
 */
export function isFinal(error: unknown): boolean {
  return (
    isAppError(error) &&
    (['not_found', 'forbidden', 'bad_request'] as string[]).includes(error.code)
  );
}

export const queuedSubmitSchema = z.strictObject({
  v: z.literal(1),
  attempt_id: z.uuid(),
  answers: z.array(submittedAnswer).max(100),
  queued_at: z.string().max(40),
});
export type QueuedSubmit = z.infer<typeof queuedSubmitSchema>;

/** A queued submission read back, or null when it is missing or not in the expected shape. */
export function readQueued(text: string | null): QueuedSubmit | null {
  if (!text) return null;
  try {
    const parsed = queuedSubmitSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** The ids in the queue's index, read back; anything unexpected reads as empty. */
export function readIndex(text: string | null): string[] {
  if (!text) return [];
  try {
    const parsed = z.array(z.uuid()).max(50).safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}
