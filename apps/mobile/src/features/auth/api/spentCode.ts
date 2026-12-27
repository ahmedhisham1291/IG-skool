// A one-time code is spent on the server before its answer, the tokens of a session, arrives here;
// `setSession` then makes a request of its own. When that request fails, the tokens are kept, so
// that the same code still signs in: the server would refuse it a second time (review D-34).
// In memory only, one code at a time: gone on success, on sign-out and when another code is typed.
import { isAppError } from '@ig-skool/shared';
import { withRetry, type RetryPolicy } from '@/lib/retry';
import type { AppSupabaseClient } from '@/lib/supabase';
import { check } from './client';

export interface Tokens {
  access_token: string;
  refresh_token: string;
}

/** Two quick tries more; none starts later than 20 seconds after the first. */
const SESSION_RETRY: RetryPolicy = { baseMs: 500, capMs: 2_000, maxTries: 3, totalMs: 20_000 };

/** Auth was not reached, or is down for a moment. */
function isPassing(error: unknown): boolean {
  return isAppError(error) && (error.code === 'network' || error.code === 'unavailable');
}

/** Makes `tokens` the session of `client`, with retries. */
export async function startSession(client: AppSupabaseClient, tokens: Tokens): Promise<void> {
  await withRetry(async () => check(await client.auth.setSession(tokens)), {
    ...SESSION_RETRY,
    retryable: isPassing,
  });
}

let kept: { code: string; tokens: Tokens } | null = null;

export function forgetSpentCode(): void {
  kept = null;
}

/**
 * Starts the session of a one-time code in `client`. `code` names what was typed and what for;
 * `ask` sends it to the server, which happens once per code.
 */
export async function startSessionOnce(
  client: () => AppSupabaseClient,
  code: string,
  ask: () => Promise<Tokens>,
): Promise<void> {
  if (kept?.code !== code) {
    kept = null;
    kept = { code, tokens: await ask() };
  }
  await startSession(client(), kept.tokens);
  kept = null;
}
