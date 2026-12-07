// kid-sign-in: a kid signs in with the one-time code a parent made for them (adr 0022). The
// code is the only key: it names the kid. Order: Turnstile, limits, find the code, create the
// session, use the code and register the session in one transaction (which also raises the
// parent's notification), sign the kid's other sessions out, audit, answer the tokens.
//
// Every code that does not work answers the same `code_invalid`, and nothing logged says which
// case it was. The code and the tokens are never logged.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { kidCodeHash } from '../_shared/codes.ts';
import type { Limit } from '../_shared/rate_limit.ts';
import { enforceRateLimit } from '../_shared/rate_limit.ts';
import type { PublicCtx, PublicSpec } from '../_shared/public_handler.ts';
import { input, type output } from './schema.ts';

/** The limits in force (adr 0022 has the guessing arithmetic). */
export const KID_SIGN_IN_LIMITS = {
  /** Every call, per client address. */
  calls: { max: 60, windowS: 3600 },
  /** Wrong codes per device id: the caller picks it, so this only slows honest mistakes. */
  wrongPerDevice: { max: 5, windowS: 15 * 60 },
  /** Wrong codes per client address. */
  wrongPerAddress: { max: 20, windowS: 3600 },
  /** Wrong codes of everyone: above this, one warning is logged; nobody is locked out. */
  wrongGlobalWarning: { max: 500, windowS: 3600 },
} as const satisfies Record<string, Limit>;

const L = KID_SIGN_IN_LIMITS;
const key = (name: string, limit: Limit) => `${name}:${limit.windowS}`;

function wrongKeys(ctx: PublicCtx, deviceId: string) {
  return [
    { key: `kid-code-wrong:device:${deviceId}`, limit: L.wrongPerDevice },
    { key: `kid-code-wrong:addr:${ctx.clientAddress}`, limit: L.wrongPerAddress },
  ];
}

async function requireTurnstile(ctx: PublicCtx, token: string | undefined): Promise<void> {
  if (!ctx.captcha) return;
  if (!token || !(await ctx.captcha.verify(token))) throw new AppError('captcha_failed');
}

/** Refuses the call while a wrong-code limit is reached; counts nothing. */
async function requireWrongBudget(ctx: PublicCtx, deviceId: string): Promise<void> {
  for (const { key: name, limit } of wrongKeys(ctx, deviceId)) {
    const used = await ctx.store.rateLimitCount(key(name, limit), limit.windowS);
    if (used >= limit.max) throw new AppError('rate_limited');
  }
}

/** Counts a wrong code against the device, the address and the global warning line. */
async function countWrong(ctx: PublicCtx, deviceId: string): Promise<void> {
  for (const { key: name, limit } of wrongKeys(ctx, deviceId)) {
    await ctx.store.rateLimit(key(name, limit), limit.max, limit.windowS);
  }
  const global = key('kid-code-wrong:global', L.wrongGlobalWarning);
  const within = await ctx.store.rateLimit(
    global,
    L.wrongGlobalWarning.max,
    L.wrongGlobalWarning.windowS,
  );
  if (!within) {
    const count = await ctx.store.rateLimitCount(global, L.wrongGlobalWarning.windowS);
    if (count === L.wrongGlobalWarning.max + 1) {
      ctx.log.error('kid-sign-in.wrong_codes_high', { threshold: L.wrongGlobalWarning.max });
    }
  }
}

function invalid(): AppError {
  return new AppError('code_invalid');
}

export const spec: PublicSpec<typeof input, z.infer<typeof output>> = {
  name: 'kid-sign-in',
  input,
  async run(ctx, body) {
    const { store } = ctx;
    await requireTurnstile(ctx, body.turnstile_token);
    await enforceRateLimit(store, `kid-sign-in:addr:${ctx.clientAddress}`, [L.calls]);
    await requireWrongBudget(ctx, body.device_id);

    const match = await store.findKidCode(await kidCodeHash(body.code, ctx.codeSecret));
    const email = match ? await ctx.auth.getEmail(match.kid_id) : null;
    if (!match || !email) {
      await countWrong(ctx, body.device_id);
      throw invalid();
    }

    const session = await ctx.sessions.create(email);
    const registered = await store.completeKidSignIn({
      codeId: match.code_id,
      kidId: match.kid_id,
      deviceId: body.device_id,
      sessionId: session.sessionId,
    });
    if (!registered) {
      // A parallel call used the code first, or the family changed meanwhile.
      await ctx.sessions.end(session.accessToken);
      throw invalid();
    }
    await store.revokeSessions(match.kid_id, session.sessionId);
    await store.audit({
      actor_id: match.kid_id,
      action: 'kid_session.sign_in',
      entity: 'kid_sessions',
      entity_id: match.kid_id,
      data: { parent_id: match.parent_id },
    });
    return { access_token: session.accessToken, refresh_token: session.refreshToken };
  },
};
