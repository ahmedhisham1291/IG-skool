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

/**
 * How long the phone keeps an exam's answers and its queued submission once they may be stale: a
 * week. An attempt is open for its time limit (at most 4 hours) and the grace (EXAM_GRACE_S), so a
 * week past is far beyond any attempt that could still count, with room for a wrong phone clock.
 * The one bound for the saved answers (docs/adr/0095) and another kid's waiting entry (adr 0054).
 */
export const EXAM_KEEP_MS = 7 * 24 * 60 * 60 * 1000;

const queuedFields = {
  attempt_id: z.uuid(),
  answers: z.array(submittedAnswer).max(100),
  queued_at: z.string().max(40),
};

/**
 * A queued submission. Version 2 carries the kid's id, so it is sent only in that kid's session
 * (docs/adr/0054, addendum); version 1, written by older builds, goes to whoever signs in.
 */
export const queuedSubmitSchema = z.discriminatedUnion('v', [
  z.strictObject({ v: z.literal(1), ...queuedFields }),
  z.strictObject({ v: z.literal(2), kid_id: z.uuid(), ...queuedFields }),
]);
export type QueuedSubmit = z.infer<typeof queuedSubmitSchema>;

/**
 * The submission the exam screen queues, before its first send, marked with the signed-in kid.
 * Without a session (never on the exam screen) it is a version 1 entry, as before.
 */
export function queuedOf(
  attemptId: string,
  kidId: string | null,
  answers: QueuedSubmit['answers'],
  now = new Date(),
): QueuedSubmit {
  const fields = { attempt_id: attemptId, answers, queued_at: now.toISOString() };
  return kidId ? { v: 2, kid_id: kidId, ...fields } : { v: 1, ...fields };
}

/**
 * Whether the signed-in kid may send this entry (and drop it when the server refuses it for
 * good). Another kid's entry is neither sent nor removed: it waits for its owner's sign-in.
 */
export function isOwnedBy(queued: QueuedSubmit, kidId: string | null): boolean {
  return queued.v === 1 || queued.kid_id === kidId;
}

/** Whether a waiting entry can no longer count: queued more than EXAM_KEEP_MS ago. */
export function isStale(queued: QueuedSubmit, now: number): boolean {
  return now - Date.parse(queued.queued_at) > EXAM_KEEP_MS;
}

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

// The queue's index is read where the keychain layout lives (lib/keptKeys.ts, docs/adr/0095).
export { readIndex } from '@/lib/keptKeys';
