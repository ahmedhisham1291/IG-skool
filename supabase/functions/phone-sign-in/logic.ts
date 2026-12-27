// phone-sign-in: the first step of a parent who types the WhatsApp number in place of the email
// (docs/adr/0131). The number stands for the account's email here on the server; Supabase Auth then
// checks the password as it does for an email sign-in, with its own locks. The session it answers
// is a first-step one: the second step follows as always.
//
// An unknown number goes the same way with an address nobody has, so the answer
// (credentials_wrong) and its time say nothing about the number. The answer never names the email.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import {
  atLeast,
  countPublicCall,
  openPublicCall,
  requireCaptcha,
} from '../_shared/public_limits.ts';
import type { PublicSpec } from '../_shared/public_handler.ts';
import { numberKey } from '../_shared/second_step.ts';
import { input, type output } from './schema.ts';

/**
 * Wrong passwords per number, known or not. The right one gives its slot back. Below the 10 at
 * which Auth's hook locks the account in the same 15 minutes (hook_password_verification_attempt),
 * so that a stranger who knows only the number cannot lock the sign-in by email.
 */
export const WRONG_PER_NUMBER = { max: 5, windowS: 15 * 60 } as const;
/** Longer than Auth takes to refuse a password. */
export const FLOOR_MS = 1000;
/** `.invalid` never resolves; Auth has no such user. */
const NOBODY = 'nobody@parents.igskool.invalid';

export const spec: PublicSpec<typeof input, z.infer<typeof output>> = {
  name: 'phone-sign-in',
  input,
  async run(ctx, body) {
    await openPublicCall(ctx);
    await requireCaptcha(ctx, body.turnstile_token);
    await countPublicCall(ctx, 'phone-sign-in');
    const wrong = `phone-sign-in:wrong:${await numberKey(body.phone, ctx.codeSecret)}`;
    if (!(await ctx.store.rateLimit(wrong, WRONG_PER_NUMBER.max, WRONG_PER_NUMBER.windowS))) {
      throw new AppError('rate_limited');
    }
    const session = await atLeast(FLOOR_MS, async () => {
      const parent = await ctx.steps.findParentByPhone(body.phone);
      const email = parent ? await ctx.auth.getEmail(parent) : null;
      const result = await ctx.sessions.signIn(email ?? NOBODY, body.password, {
        clientIp: ctx.clientIp,
        captcha: ctx.captcha ? { checked: true } : { checked: false, token: body.turnstile_token },
      });
      if (result === 'captcha_failed' || result === 'captcha_unavailable') {
        // No password was judged, so the number loses no try.
        await ctx.store.releaseRateLimit(wrong, WRONG_PER_NUMBER.windowS);
        throw new AppError(result);
      }
      if (result === 'refused') throw new AppError('credentials_wrong');
      return result;
    });
    await ctx.store.releaseRateLimit(wrong, WRONG_PER_NUMBER.windowS);
    return { access_token: session.accessToken, refresh_token: session.refreshToken };
  },
};
