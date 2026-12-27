// change-email: a parent gives the account another email, for one who lost the old mailbox
// (docs/adr/0131). Supabase's own change asks both addresses, which that parent cannot answer, so
// the proof is a strong session plus a code sent to the new address:
//   start   { email }  sends a 6-digit code to the new address
//   confirm { code }   the new address replaces the old one, and the old one is told
// That an address belongs to another account is said only after its code: the caller reads its mail.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import type { EmailMessage, EmailSender } from '../_shared/email.ts';
import {
  checkEmailCode,
  EMAIL_SENDS,
  keepEmailCode,
  keyed,
  newEmailCode,
  refuseWhileLocked,
} from '../_shared/email_codes.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import { safeFailure } from '../_shared/log_safe.ts';
import { enforceRateLimit } from '../_shared/rate_limit.ts';
import { PENDING_MS, parentWhatsappOn } from '../_shared/second_step.ts';
import { input, type output } from './schema.ts';

type Output = z.infer<typeof output>;

const codeHash = (ctx: Ctx, email: string, code: string) =>
  keyed(ctx.codeSecret, `email-change:v1:${ctx.caller.id}:${email}:${code}`);

/** The lock on wrong codes is the account's, whatever new address was typed. */
const lockKey = (ctx: Ctx) => keyed(ctx.codeSecret, `email-change-account:v1:${ctx.caller.id}`);

/** Only a signed-in parent asks, so that the email was not sent may be said. */
async function sendCode(mail: EmailSender, message: EmailMessage): Promise<void> {
  try {
    await mail.send(message);
  } catch (cause) {
    throw new AppError('email_failed', 'the email was not sent', { cause });
  }
}

async function start(ctx: Ctx, mail: EmailSender, email: string): Promise<Output> {
  if (email === (await ctx.auth.getEmail(ctx.caller.id))?.toLowerCase()) {
    throw new AppError('conflict');
  }
  const account = await lockKey(ctx);
  await refuseWhileLocked(ctx, account);
  const address = await keyed(ctx.codeSecret, `email-send:v1:${email}`);
  await enforceRateLimit(ctx.store, `email-change:user:${ctx.caller.id}`, EMAIL_SENDS);
  await enforceRateLimit(ctx.store, `email-change:to:${address}`, EMAIL_SENDS);
  const code = newEmailCode();
  const code_hash = await codeHash(ctx, email, code);
  const expires_at = new Date(ctx.now().getTime() + PENDING_MS).toISOString();
  await keepEmailCode(ctx, account, code_hash, expires_at);
  await ctx.steps.saveEmailChange(ctx.caller.id, { new_email: email, code_hash, expires_at });
  await sendCode(mail, {
    to: email,
    subject: `Your ${ctx.appName} code`,
    text: [
      `Your code is ${code}. It works for 10 minutes.`,
      `Someone signed in to an ${ctx.appName} account asked to use this email address for it. If it was not you, ignore this email: nothing changes without the code.`,
    ].join('\n\n'),
  });
  return { ok: true };
}

/** The old mailbox hears of it first-hand; the new one gets the notice of every change. */
async function tellOldAddress(ctx: Ctx, mail: EmailSender, to: string): Promise<void> {
  try {
    await mail.send({
      to,
      subject: `Your ${ctx.appName} email address was changed`,
      text: [
        `Your ${ctx.appName} account now uses another email address. This one no longer signs in.`,
        'If you did not do this, contact us at once.',
      ].join('\n\n'),
    });
  } catch (error) {
    ctx.log.error('change-email.notice_failed', { ...safeFailure(error) });
  }
}

async function confirm(ctx: Ctx, mail: EmailSender, code: string): Promise<Output> {
  const change = await ctx.steps.getEmailChange(ctx.caller.id);
  const account = await lockKey(ctx);
  // Without a change nothing can be right; a lock that lasts is still told.
  const typed = await codeHash(ctx, change?.new_email ?? '', code);
  await checkEmailCode(ctx, account, typed, async () => {
    await ctx.steps.deleteEmailChange(ctx.caller.id);
    await ctx.store.audit({
      actor_id: ctx.caller.id,
      action: 'email_code.locked',
      entity: 'email_codes',
      entity_id: ctx.caller.id,
      data: { purpose: 'email_change', minutes: 15 },
    });
  });
  if (!change) throw new AppError('code_expired');
  await ctx.steps.deleteEmailChange(ctx.caller.id);
  const old = await ctx.auth.getEmail(ctx.caller.id);
  if (!(await ctx.auth.changeEmail(ctx.caller.id, change.new_email))) {
    throw new AppError('email_taken');
  }
  await ctx.store.revokeSessions(ctx.caller.id, ctx.caller.sessionId);
  await ctx.steps.noteChange(ctx.caller.id, 'email_changed');
  if (old) await tellOldAddress(ctx, mail, old);
  return { ok: true };
}

export const spec: FunctionSpec<typeof input, Output> = {
  name: 'change-email',
  guard: { roles: ['parent'] },
  input,
  rateLimit: [
    { max: 10, windowS: 60 },
    { max: 40, windowS: 3600 },
  ],
  async run(ctx, body) {
    if (!ctx.email || !(await parentWhatsappOn(ctx))) throw new AppError('not_configured');
    return body.action === 'start'
      ? start(ctx, ctx.email, body.email)
      : confirm(ctx, ctx.email, body.code);
  },
};
