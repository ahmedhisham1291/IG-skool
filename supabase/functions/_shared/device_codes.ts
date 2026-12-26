// The one-time codes a kid signs in with (adr 0025): made for one kid by device-code, shown in
// the parent's app, used once by kid-sign-in. A new code replaces the kid's older unused one;
// a code lasts 10 minutes (issue_kid_code() in SQL).
import { AppError } from '@ig-skool/shared';
import { CODE_SEND_LIMITS, generateKidCode, kidCodeHash } from './codes.ts';
import type { Deps } from './handler.ts';
import { enforceRateLimit } from './rate_limit.ts';

/** Tries before giving up on a free code; a clash needs 10^8 / live codes draws on average. */
const MAX_DRAWS = 5;

/**
 * How many codes may be made for a kid: the family's own budget, and one of the same size that all
 * administrators share (adr 0130). Support cannot use up the parent's, and since both are counted
 * per kid, a kid gets at most the two together whoever asks.
 */
export async function limitKidCodes(
  ctx: Deps,
  kidId: string,
  budget: 'family' | 'support',
): Promise<void> {
  const key = budget === 'family' ? `code-send:kid:${kidId}` : `code-send:kid-support:${kidId}`;
  await enforceRateLimit(ctx.store, key, CODE_SEND_LIMITS);
}

/**
 * Makes a new code for the kid, ending any older one, with its audit row and, for an admin's code,
 * the parent's notice (issue_kid_code() in SQL). Returns the code to show once.
 */
export async function issueKidCode(
  ctx: Deps,
  kidId: string,
  by: string,
): Promise<{ code: string; expiresAt: string }> {
  for (let i = 0; i < MAX_DRAWS; i++) {
    const code = generateKidCode();
    const expiresAt = await ctx.store.issueCode(kidId, by, await kidCodeHash(code, ctx.codeSecret));
    if (expiresAt) return { code, expiresAt };
  }
  throw new AppError('internal');
}
