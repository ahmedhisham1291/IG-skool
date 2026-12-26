// change-email: a parent gives the account another email, for one who lost the old mailbox
// (docs/adr/0130). Supabase's own change asks both addresses, which that parent cannot answer, so
// the proof is a strong session plus a code sent to the new address:
//   start   { email }  sends a 6-digit code to the new address
//   confirm { code }   the new address replaces the old one, and the old one is told
// That an address belongs to another account is said only after its code: the caller reads its mail.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { timingSafeEqual } from '../_shared/codes.ts';
import type { EmailSender } from '../_shared/email.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import { safeFailure } from '../_shared/log_safe.ts';
import { enforceRateLimit } from '../_shared/rate_limit.ts';
import { PENDING_MS, whatsappChannelOn } from '../_shared/second_step.ts';
import { input, type output } from './schema.ts';

type Output = z.infer<typeof output>;

/** Codes sent, per parent and per address: the limits of the WhatsApp codes. */
export const EMAIL_SENDS = [
  { max: 1, windowS: 60 },
  { max: 3, windowS: 15 * 60 },
  { max: 10, windowS: 24 * 60 * 60 },
] as const;
export const WRONG_CODES = { max: 5, windowS: 600 } as const;

async function keyed(secret: string, text: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const mac = await crypto.subtle.sign('HMAC', key, encoder.encode(text));
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, '0')).join('');
}

function newCode(): string {
  // Values above the last full million are drawn again, so every code is equally likely.
  const limit = 4_294_000_000;
  let value: number;
  do value = crypto.getRandomValues(new Uint32Array(1))[0]!;
  while (value >= limit);
  return String(value % 1_000_000).padStart(6, '0');
}

const codeHash = (ctx: Ctx, email: string, code: string) =>
  keyed(ctx.codeSecret, `email-change:v1:${ctx.caller.id}:${email}:${code}`);

async function start(ctx: Ctx, mail: EmailSender, email: string): Promise<Output> {
  if (email === (await ctx.auth.getEmail(ctx.caller.id))?.toLowerCase()) {
    throw new AppError('conflict');
  }
  const address = await keyed(ctx.codeSecret, `email-send:v1:${email}`);
  await enforceRateLimit(ctx.store, `email-change:user:${ctx.caller.id}`, EMAIL_SENDS);
  await enforceRateLimit(ctx.store, `email-change:to:${address}`, EMAIL_SENDS);
  const code = newCode();
  await ctx.steps.saveEmailChange(ctx.caller.id, {
    new_email: email,
    code_hash: await codeHash(ctx, email, code),
    expires_at: new Date(ctx.now().getTime() + PENDING_MS).toISOString(),
  });
  await mail.send({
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
  if (!change || Date.parse(change.expires_at) <= ctx.now().getTime()) {
    throw new AppError('code_expired');
  }
  const tries = `email-change:check:${ctx.caller.id}`;
  if (!(await ctx.store.rateLimit(tries, WRONG_CODES.max, WRONG_CODES.windowS))) {
    // The code is spent with its tries: a new window does not give it five more.
    await ctx.steps.deleteEmailChange(ctx.caller.id);
    throw new AppError('code_locked');
  }
  if (!timingSafeEqual(await codeHash(ctx, change.new_email, code), change.code_hash)) {
    throw new AppError('code_invalid');
  }
  await ctx.store.releaseRateLimit(tries, WRONG_CODES.windowS);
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
    if (!ctx.email || !(await whatsappChannelOn(ctx))) throw new AppError('not_configured');
    return body.action === 'start'
      ? start(ctx, ctx.email, body.email)
      : confirm(ctx, ctx.email, body.code);
  },
};
