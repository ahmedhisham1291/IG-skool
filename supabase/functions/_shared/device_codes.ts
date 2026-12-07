// The one-time codes a kid signs in with (adr 0024): made for one kid by device-code, shown in
// the parent's app, used once by kid-sign-in. A new code replaces the kid's older unused one;
// a code lasts 10 minutes (issue_device_code() in SQL).
import { AppError } from '@ig-skool/shared';
import { CODE_SEND_LIMITS, generateKidCode, kidCodeHash } from './codes.ts';
import type { Deps } from './handler.ts';
import { enforceRateLimit } from './rate_limit.ts';

/** Tries before giving up on a free code; a clash needs 10^8 / live codes draws on average. */
const MAX_DRAWS = 5;

/** Makes a new code for the kid, ending any older one. Returns the code to show once. */
export async function issueKidCode(
  ctx: Deps,
  kidId: string,
  parentId: string,
): Promise<{ code: string; expiresAt: string }> {
  await enforceRateLimit(ctx.store, `code-send:kid:${kidId}`, CODE_SEND_LIMITS);
  for (let i = 0; i < MAX_DRAWS; i++) {
    const code = generateKidCode();
    const expiresAt = await ctx.store.issueCode(
      kidId,
      parentId,
      await kidCodeHash(code, ctx.codeSecret),
    );
    if (expiresAt) return { code, expiresAt };
  }
  throw new AppError('internal');
}
