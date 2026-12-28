// email-code: the 6-digit code by email of a sign-up and of a forgotten password (docs/adr/0136).
//   start { purpose, email }        sends a code
//   check { purpose, email, code }  the right code answers a session
// Auth checks its own codes for anyone with the public key and counts no wrong tries per account,
// so the codes people type are ours: 3 wrong ones void the code and lock the address for 15
// minutes. Auth's own codes are 10 digits and no email carries them.
//
// An address without an account is treated as any other: it is counted, limited and locked the same,
// and both answers of start take the same time. Only the mailbox shows a difference.
import { AppError, type EmailCodePurpose } from '@ig-skool/shared';
import type { z } from 'zod';
import { inBackground } from '../_shared/background.ts';
import type { EmailMessage, EmailSender } from '../_shared/email.ts';
import {
  checkEmailCode,
  EMAIL_SENDS,
  keepEmailCode,
  keyed,
  newEmailCode,
  refuseWhileLocked,
  TOTAL_EMAIL_SENDS,
} from '../_shared/email_codes.ts';
import { safeFailure } from '../_shared/log_safe.ts';
import type { PublicCtx, PublicSpec } from '../_shared/public_handler.ts';
import { atLeast, countPublicCall, requireCaptcha } from '../_shared/public_limits.ts';
import { enforceRateLimit } from '../_shared/rate_limit.ts';
import { PENDING_MS } from '../_shared/second_step.ts';
import { input, type output } from './schema.ts';

type Input = z.infer<typeof input>;
type Output = z.infer<typeof output>;

/** Longer than the work before the answer takes. The email itself leaves after it. */
export const FLOOR_MS = 1500;

const accountKey = (ctx: PublicCtx, email: string) =>
  keyed(ctx.codeSecret, `email-code-account:v1:${email}`);
const codeHash = (ctx: PublicCtx, purpose: EmailCodePurpose, email: string, code: string) =>
  keyed(ctx.codeSecret, `email-code:v1:${purpose}:${email}:${code}`);

function codeEmail(app: string, purpose: EmailCodePurpose, to: string, code: string): EmailMessage {
  const reset = purpose === 'reset';
  return {
    to,
    subject: reset ? 'Your password reset code' : 'Your confirmation code',
    text: [
      `Your ${app} code is ${code}. It works for 10 minutes.`,
      reset
        ? 'Enter it on the screen where you asked for it, to choose a new password.'
        : 'Enter it on the screen where you asked for it, to confirm your email address.',
      `We never ask for this code. If you did not ask for it, ignore this email: ${reset ? 'your password stays the same' : 'no account is opened'}.`,
    ].join('\n\n'),
  };
}

/** For a sign-up on an address that has an account. The page says "sent", as for a new address. */
function accountExistsEmail(app: string, to: string): EmailMessage {
  return {
    to,
    subject: `You already have an ${app} account`,
    text: [
      `Someone asked to open an ${app} account with this email address, and it has one already.`,
      'If it was you, sign in with your password. If you do not remember it, choose "Forgot password?" on the sign-in screen.',
      'If it was not you, ignore this email: nothing changes.',
    ].join('\n\n'),
  };
}

/**
 * Counted before the account is looked up, so that reaching it says nothing about an address. The
 * first refusal of an hour goes to the log and to audit_log: a flood, or a very busy hour.
 */
async function countAllSends(ctx: PublicCtx): Promise<void> {
  const { max, windowS } = TOTAL_EMAIL_SENDS;
  if (await ctx.store.rateLimit('email-code-send:all', max, windowS)) return;
  if (await ctx.store.rateLimit('email-code-send:all-noted', 1, windowS)) {
    ctx.log.error('email-code.total_limit_reached', { max });
    await ctx.store.audit({
      actor_id: null,
      action: 'email_code.total_limit',
      entity: 'email_codes',
      entity_id: null,
      data: { max, minutes: windowS / 60 },
    });
  }
  throw new AppError('rate_limited');
}

/** A failure is logged only: the answer has left, and it would tell that something was to be sent. */
async function deliver(ctx: PublicCtx, mail: EmailSender, message: EmailMessage): Promise<void> {
  try {
    await mail.send(message);
  } catch (error) {
    ctx.log.error('email-code.send_failed', { ...safeFailure(error) });
  }
}

async function start(
  ctx: PublicCtx,
  mail: EmailSender,
  { purpose, email }: Extract<Input, { action: 'start' }>,
): Promise<Output> {
  const account = await accountKey(ctx, email);
  return atLeast(FLOOR_MS, async () => {
    await refuseWhileLocked(ctx, account);
    await enforceRateLimit(ctx.store, `email-code-send:${account}`, EMAIL_SENDS);
    await countAllSends(ctx);
    const known = await ctx.auth.inviteTarget(email);
    const sends = purpose === 'sign_up' ? !known?.confirmed : known !== null;
    const code = newEmailCode();
    // Nobody is sent this code, so no code may be right: a random hash fits none.
    const hash = sends
      ? await codeHash(ctx, purpose, email, code)
      : await keyed(ctx.codeSecret, crypto.randomUUID());
    const expires = new Date(ctx.now().getTime() + PENDING_MS).toISOString();
    await keepEmailCode(ctx, account, hash, expires);
    // Not awaited: a slow send would make a registered address answer later than an unknown one.
    if (sends) {
      inBackground(deliver(ctx, mail, codeEmail(ctx.appName, purpose, email, code)));
    } else if (known && purpose === 'sign_up') {
      inBackground(deliver(ctx, mail, accountExistsEmail(ctx.appName, email)));
    }
    return { ok: true as const };
  });
}

/**
 * The session of a proven mailbox. The account of a sign-up is made only now, and the confirmation
 * ends every password typed for the address before (end_sign_up_password(), docs/adr/0132). An
 * account confirmed since the code was sent, as by a try whose answer was lost, gets what a reset
 * code gives the same mailbox (docs/adr/0136, addendum of 28 December 2026).
 */
async function openSession(ctx: PublicCtx, purpose: EmailCodePurpose, email: string) {
  const session = await ctx.sessions.fromEmail(email, purpose, ctx.clientIp);
  if (session || purpose === 'reset') return session;
  return await ctx.sessions.fromEmail(email, 'reset', ctx.clientIp);
}

async function check(
  ctx: PublicCtx,
  { purpose, email, code }: Extract<Input, { action: 'check' }>,
): Promise<Output> {
  const account = await accountKey(ctx, email);
  const hash = await codeHash(ctx, purpose, email, code);
  const giveBack = await checkEmailCode(ctx, account, hash, async () => {
    const target = await ctx.auth.inviteTarget(email);
    await ctx.store.audit({
      actor_id: null,
      action: 'email_code.locked',
      entity: 'email_codes',
      entity_id: target?.id ?? account,
      data: { purpose, minutes: 15 },
    });
  });
  let session;
  try {
    session = await openSession(ctx, purpose, email);
  } catch (error) {
    await giveBack();
    throw error;
  }
  if (!session) throw new AppError('code_expired');
  return { access_token: session.accessToken, refresh_token: session.refreshToken };
}

export const spec: PublicSpec<typeof input, Output> = {
  name: 'email-code',
  input,
  async run(ctx, body) {
    const mail = ctx.email;
    if (!mail) throw new AppError('not_configured');
    await requireCaptcha(ctx, body.turnstile_token);
    await countPublicCall(ctx, `email-code:${body.action}`);
    return body.action === 'start' ? start(ctx, mail, body) : check(ctx, body);
  },
};
