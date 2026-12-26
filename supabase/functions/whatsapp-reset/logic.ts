// whatsapp-reset: a parent who forgot the password, or lost the email, chooses the code on
// WhatsApp (docs/adr/0130).
//   offered                     whether this server offers WhatsApp at all
//   start  { phone }            sends a code when the number is a parent's verified one
//   verify { phone, code }      the right code gives a ticket for one new password
//   finish { ticket, password } sets the password and signs every session out
// The code is spent when it is checked, so the ticket is what lets the person type another
// password when the first one is refused.
//
// start and verify answer the same, in the same time, for a number without an account: ok, then
// code_invalid for any code. The limits count unknown numbers too.
import { AppError, checkPassword } from '@ig-skool/shared';
import type { z } from 'zod';
import type { CodeSender } from '../_shared/code_sender.ts';
import { safeFailure } from '../_shared/log_safe.ts';
import {
  atLeast,
  countPublicCall,
  openPublicCall,
  requireCaptcha,
} from '../_shared/public_limits.ts';
import type { PublicCtx, PublicSpec } from '../_shared/public_handler.ts';
import { enforceRateLimit } from '../_shared/rate_limit.ts';
import {
  CHECKS_PER_LOCK,
  numberKey,
  PENDING_MS,
  RESET_SEND_LIMITS,
  whatsappChannelOn,
} from '../_shared/second_step.ts';
import { input, type output } from './schema.ts';

type Input = z.infer<typeof input>;
type Output = z.infer<typeof output>;

/** Longer than a send or a check at Twilio usually takes. */
export const FLOOR_MS = 2000;
/** Passwords tried with one ticket. */
export const TRIES_PER_TICKET = { max: 10, windowS: 600 } as const;

export const OFFERED_CALLS = { max: 3000, windowS: 3600 } as const;

async function sha256(text: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

function newTicket(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
}

/** One switch read, for the sign-in screens. Its own limit, so that it cannot use up a reset's. */
async function offered(ctx: PublicCtx): Promise<Output> {
  await enforceRateLimit(ctx.store, `whatsapp-offered:addr:${ctx.clientAddress}`, [OFFERED_CALLS]);
  return { ok: true, offered: await whatsappChannelOn(ctx) };
}

async function start(
  ctx: PublicCtx,
  sender: CodeSender,
  body: Extract<Input, { action: 'start' }>,
): Promise<Output> {
  await requireCaptcha(ctx, body.turnstile_token);
  await countPublicCall(ctx, 'whatsapp-reset:start');
  // Counted apart from the codes of the second step: anyone may ask for a reset of any number, and
  // must not use up the codes its parent needs to sign in.
  const number = await numberKey(body.phone, ctx.codeSecret);
  await enforceRateLimit(ctx.store, `wa-reset-send:number:${number}`, RESET_SEND_LIMITS);
  return atLeast(FLOOR_MS, async () => {
    if (await ctx.steps.findParentByPhone(body.phone)) {
      try {
        await sender.start(body.phone);
      } catch (error) {
        // Answering it would tell that the number has an account.
        ctx.log.error('whatsapp-reset.send_failed', { ...safeFailure(error) });
      }
    }
    return { ok: true };
  });
}

/** Whether the code is right. An outage reads as a wrong code: it would tell a known number. */
async function codeIsRight(ctx: PublicCtx, sender: CodeSender, phone: string, code: string) {
  try {
    return (await sender.check(phone, code)) === 'approved';
  } catch (error) {
    ctx.log.error('whatsapp-reset.check_failed', { ...safeFailure(error) });
    return false;
  }
}

async function verify(
  ctx: PublicCtx,
  sender: CodeSender,
  body: Extract<Input, { action: 'verify' }>,
): Promise<Output> {
  await countPublicCall(ctx, 'whatsapp-reset:verify');
  const { max, windowS } = CHECKS_PER_LOCK;
  const tries = `wa-reset-check:${await numberKey(body.phone, ctx.codeSecret)}`;
  if (!(await ctx.store.rateLimit(tries, max, windowS))) throw new AppError('code_locked');
  return atLeast(FLOOR_MS, async () => {
    const parent = await ctx.steps.findParentByPhone(body.phone);
    if (!parent || !(await codeIsRight(ctx, sender, body.phone, body.code)))
      throw new AppError('code_invalid');
    await ctx.store.releaseRateLimit(tries, windowS);
    const ticket = newTicket();
    const expires = new Date(ctx.now().getTime() + PENDING_MS).toISOString();
    await ctx.steps.saveResetTicket(parent, await sha256(ticket), expires);
    return { ok: true, ticket };
  });
}

async function finish(ctx: PublicCtx, body: Extract<Input, { action: 'finish' }>): Promise<Output> {
  await countPublicCall(ctx, 'whatsapp-reset:finish');
  const hash = await sha256(body.ticket);
  await enforceRateLimit(ctx.store, `wa-reset-finish:${hash}`, [TRIES_PER_TICKET]);
  const parent = await ctx.steps.findResetTicket(hash);
  const profile = parent ? await ctx.store.getProfile(parent) : null;
  if (!profile || profile.role !== 'parent' || profile.deactivated_at) {
    throw new AppError('code_expired');
  }
  const { ok } = checkPassword(body.password, {
    email: await ctx.auth.getEmail(profile.id),
    firstName: profile.display_name,
  });
  if (!ok) throw new AppError('password_weak');
  const result = await ctx.auth.setPassword(profile.id, body.password);
  if (result === 'leaked') throw new AppError('password_leaked');
  if (result !== 'ok') throw new AppError('password_weak');
  await ctx.steps.deleteResetTicket(profile.id);
  await ctx.store.revokeSessions(profile.id, null);
  // The database notes the new password and tells the parent, as for every password change.
  await ctx.store.audit({
    actor_id: profile.id,
    action: 'account.password_reset',
    entity: 'profiles',
    entity_id: profile.id,
    data: { channel: 'whatsapp' },
  });
  return { ok: true };
}

export const spec: PublicSpec<typeof input, Output> = {
  name: 'whatsapp-reset',
  input,
  async run(ctx, body) {
    if (body.action === 'offered') return offered(ctx);
    await openPublicCall(ctx);
    // Null on a hosted project without Turnstile: no message is sent without a robot check.
    const sender = ctx.resetCodeSender;
    if (!sender) throw new AppError('not_configured');
    switch (body.action) {
      case 'start':
        return start(ctx, sender, body);
      case 'verify':
        return verify(ctx, sender, body);
      case 'finish':
        return finish(ctx, body);
    }
  },
};
