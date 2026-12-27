// kid-sign-in: a kid signs in with the one-time code a parent made for them (adr 0025). The
// code is the only key: it names the kid. Order: Turnstile, limits, find the code, use it (one
// caller wins), create the session, register it (one transaction, which also raises the
// parent's notification), sign the kid's other sessions out, audit, answer the tokens. Once the
// session is registered, the kid gets the tokens even when a later step fails (afterSignIn).
//
// The wrong-code limits are claimed before the lookup (check_rate_limit() counts atomically), so
// guesses sent in parallel cannot pass them; a code that works gives its claims back.
//
// Every code that does not work answers the same `code_invalid`, and nothing logged says which
// case it was. The code and the tokens are never logged.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { passHolds } from '../_shared/captcha.ts';
import { addressNetwork } from '../_shared/client_address.ts';
import { deviceKey, kidCodeHash } from '../_shared/codes.ts';
import { safeFailure } from '../_shared/log_safe.ts';
import type { KidCodeMatch } from '../_shared/ports.ts';
import type { Limit } from '../_shared/rate_limit.ts';
import { enforceRateLimit } from '../_shared/rate_limit.ts';
import type { PublicCtx, PublicSpec } from '../_shared/public_handler.ts';
import { input, type output } from './schema.ts';

/** The limits in force (adr 0025 has the guessing arithmetic). */
export const KID_SIGN_IN_LIMITS = {
  /** Every call, per client address. */
  calls: { max: 60, windowS: 3600 },
  /** Wrong codes per device id: the caller picks it, so this only slows honest mistakes. */
  wrongPerDevice: { max: 5, windowS: 15 * 60 },
  /** Wrong codes per client address. */
  wrongPerAddress: { max: 20, windowS: 3600 },
  /** Calls and wrong codes per network (IPv6 /48, IPv4 /24): rotating addresses in one network. */
  callsPerNetwork: { max: 300, windowS: 3600 },
  wrongPerNetwork: { max: 100, windowS: 3600 },
  /** Wrong codes of everyone: above this, one warning is logged; nobody is locked out. */
  wrongGlobalWarning: { max: 500, windowS: 3600 },
} as const satisfies Record<string, Limit>;

const L = KID_SIGN_IN_LIMITS;
const key = (name: string, limit: Limit) => `${name}:${limit.windowS}`;

type Claim = { key: string; limit: Limit };

/** The wrong-code limits of this call. The device is named by its hash, as kid_sessions does. */
function wrongClaims(ctx: PublicCtx, device: string): Claim[] {
  return [
    { key: key(`kid-code-wrong:device:${device}`, L.wrongPerDevice), limit: L.wrongPerDevice },
    {
      key: key(`kid-code-wrong:addr:${ctx.clientAddress}`, L.wrongPerAddress),
      limit: L.wrongPerAddress,
    },
    {
      key: key(`kid-code-wrong:net:${addressNetwork(ctx.clientAddress)}`, L.wrongPerNetwork),
      limit: L.wrongPerNetwork,
    },
  ];
}

async function requireTurnstile(ctx: PublicCtx, token: string | undefined): Promise<void> {
  if (!ctx.captcha) return;
  if (!token || !(await passHolds(ctx.captcha, token))) throw new AppError('captcha_failed');
}

/** Takes one wrong-code slot of each limit before the lookup; refuses when one is used up. */
async function claimWrongSlots(ctx: PublicCtx, claims: Claim[]): Promise<void> {
  for (const { key: name, limit } of claims) {
    if (!(await ctx.store.rateLimit(name, limit.max, limit.windowS))) {
      throw new AppError('rate_limited');
    }
  }
}

/** Gives the slots back: the code worked, so it was no wrong guess. */
async function releaseWrongSlots(ctx: PublicCtx, claims: Claim[]): Promise<void> {
  for (const { key: name, limit } of claims) {
    await ctx.store.releaseRateLimit(name, limit.windowS);
  }
}

/** Counts a wrong code on the global warning line, which never refuses anyone. */
async function countGlobalWrong(ctx: PublicCtx): Promise<void> {
  const line = L.wrongGlobalWarning;
  const global = key('kid-code-wrong:global', line);
  if (await ctx.store.rateLimit(global, line.max, line.windowS)) return;
  if ((await ctx.store.rateLimitCount(global, line.windowS)) === line.max + 1) {
    ctx.log.error('kid-sign-in.wrong_codes_high', { threshold: line.max });
  }
}

/** Runs one step after the session is registered: a failure is logged, never answered. */
async function bestEffort(ctx: PublicCtx, step: string, run: () => Promise<void>): Promise<void> {
  try {
    await run();
  } catch (error) {
    ctx.log.error('kid-sign-in.after_step_failed', { step, ...safeFailure(error) });
  }
}

/**
 * The steps after kid_sessions names the new session. The code is used by then, so failing the
 * call here would leave the kid signed out on both devices until the parent makes a new code;
 * each step is logged when it fails and the kid still gets the tokens. That is safe for
 * revokeSessions too: from the moment kid_sessions names the new session, every other session
 * of the kid is weak (strong_session() and the shared guard), so it reaches nothing but the
 * kid's own profile row, and its tokens run out on their own.
 */
async function afterSignIn(
  ctx: PublicCtx,
  claims: Claim[],
  match: KidCodeMatch,
  sessionId: string,
): Promise<void> {
  await bestEffort(ctx, 'release_limits', () => releaseWrongSlots(ctx, claims));
  await bestEffort(ctx, 'revoke_sessions', () => ctx.store.revokeSessions(match.kid_id, sessionId));
  await bestEffort(ctx, 'audit', () =>
    ctx.store.audit({
      actor_id: match.kid_id,
      action: 'kid_session.sign_in',
      entity: 'kid_sessions',
      entity_id: match.kid_id,
      data: { parent_id: match.parent_id },
    }),
  );
}

/** Ends a session whose tokens the kid never gets; a failure is logged, the token never. */
async function endUnused(ctx: PublicCtx, accessToken: string): Promise<void> {
  try {
    await ctx.sessions.end(accessToken);
  } catch (error) {
    ctx.log.error('kid-sign-in.end_session_failed', { ...safeFailure(error) });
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
    await enforceRateLimit(store, `kid-sign-in:net:${addressNetwork(ctx.clientAddress)}`, [
      L.callsPerNetwork,
    ]);
    const device = await deviceKey(body.device_id);
    const claims = wrongClaims(ctx, device);
    await claimWrongSlots(ctx, claims);

    const match = await store.findKidCode(await kidCodeHash(body.code, ctx.codeSecret));
    const email = match ? await ctx.auth.getEmail(match.kid_id) : null;
    if (!match || !email) {
      await countGlobalWrong(ctx);
      throw invalid();
    }

    // One call per code goes on to Auth: two magic-link tokens of one user replace each other.
    let used;
    try {
      used = await store.useKidCode(match.code_id, match.kid_id);
    } catch (error) {
      // The code may have been used and only the answer lost: give it back for the next try.
      await store.restoreKidCode(match.code_id);
      throw error;
    }
    if (!used) throw invalid();
    let session;
    try {
      session = await ctx.sessions.create(email, ctx.clientIp);
    } catch (error) {
      await store.restoreKidCode(match.code_id);
      throw error;
    }
    let registered;
    try {
      registered = await store.completeKidSignIn({
        codeId: match.code_id,
        kidId: match.kid_id,
        deviceId: device,
        sessionId: session.sessionId,
      });
    } catch (error) {
      // The kid never gets these tokens: end the session and give the code back for the next try.
      // restore_kid_code() keeps the code used when the registration did commit (its event exists).
      await endUnused(ctx, session.accessToken);
      await store.restoreKidCode(match.code_id);
      throw error;
    }
    if (!registered) {
      // The family changed while the session was made.
      await ctx.sessions.end(session.accessToken);
      throw invalid();
    }
    await afterSignIn(ctx, claims, match, session.sessionId);
    return { access_token: session.accessToken, refresh_token: session.refreshToken };
  },
};
