// two-step-whatsapp: the WhatsApp number of an adult's second step (adr 0026).
//   start   { phone }  keeps the number as pending and sends a code to it (set up or change)
//   confirm { code }   checks the code against the pending number kept here, never one from the
//                      request; at first set-up the session becomes strong. A number verified by
//                      another account is refused as phone_taken, and only here: the caller has
//                      just proved that the number is in their hands (adr 0123)
//   send               a sign-in code to the verified number
//   remove             drops the number while an authenticator app stays
// A first-step session may only set up the first method, or replace a lost number after a code sent
// to the account's email (docs/adr/0130); anything else needs a strong session.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import { maskPhone } from '../_shared/codes.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import {
  ADULT_ROLES,
  checkWhatsappCode,
  countryAllowed,
  isReviewAccount,
  PENDING_MS,
  refuseWhileLocked,
  requireAvailable,
  reviewNumber,
  sendWhatsappCode,
  whatsappSetupMode,
  verifiedNumber,
} from '../_shared/second_step.ts';
import { input, type output } from './schema.ts';

type Input = z.infer<typeof input>;
type Output = z.infer<typeof output>;

async function start(ctx: Ctx, body: Extract<Input, { action: 'start' }>): Promise<Output> {
  await whatsappSetupMode(ctx);
  await requireAvailable(ctx, 'whatsapp');
  if (!countryAllowed(body.phone, ctx.secondStep.countryCodes)) {
    throw new AppError('phone_unsupported');
  }
  await refuseWhileLocked(ctx, 'whatsapp');
  await sendWhatsappCode(ctx, body.phone, body.turnstile_token);
  const expires = new Date(ctx.now().getTime() + PENDING_MS).toISOString();
  const number = (await isReviewAccount(ctx)) ? reviewNumber(ctx.caller.id) : body.phone;
  await ctx.steps.setWhatsappPending(ctx.caller.id, number, expires);
  return { ok: true, masked: maskPhone(body.phone) };
}

async function confirm(ctx: Ctx, code: string): Promise<Output> {
  const mode = await whatsappSetupMode(ctx);
  const firstOnly = mode === 'first';
  await requireAvailable(ctx, 'whatsapp');
  const row = await ctx.steps.getWhatsapp(ctx.caller.id);
  const pending = row?.pending_phone_e164;
  if (
    !pending ||
    !row.pending_expires_at ||
    Date.parse(row.pending_expires_at) <= ctx.now().getTime()
  ) {
    throw new AppError('code_expired');
  }
  await checkWhatsappCode(ctx, pending, code);
  if (!(await ctx.steps.confirm(ctx.caller.id, 'whatsapp', firstOnly, null, pending))) {
    throw new AppError(firstOnly ? 'weak_session' : 'code_expired');
  }
  if (mode !== 'change') {
    await ctx.steps.markVerified(ctx.caller.sessionId, ctx.caller.id, 'whatsapp');
  }
  const changed = verifiedNumber(row) !== null;
  await audit(
    ctx.store,
    ctx.caller,
    changed ? 'two_step.whatsapp_changed' : 'two_step.whatsapp_added',
    'profiles',
    ctx.caller.id,
    { first: firstOnly, ...(mode === 'replace' ? { after_email_code: true } : {}) },
  );
  if (changed) {
    // Whoever holds the old number is out, and the person is told.
    if (mode === 'replace') await ctx.store.revokeSessions(ctx.caller.id, ctx.caller.sessionId);
    await ctx.steps.noteChange(ctx.caller.id, 'number_changed');
  }
  return { ok: true, masked: maskPhone(pending) };
}

async function send(ctx: Ctx, turnstileToken: string | undefined): Promise<Output> {
  await requireAvailable(ctx, 'whatsapp');
  const phone = verifiedNumber(await ctx.steps.getWhatsapp(ctx.caller.id));
  if (!phone) throw new AppError('not_found');
  await refuseWhileLocked(ctx, 'whatsapp');
  await sendWhatsappCode(ctx, phone, turnstileToken);
  return { ok: true, masked: maskPhone(phone) };
}

async function remove(ctx: Ctx): Promise<Output> {
  if (!ctx.caller.strong) throw new AppError('weak_session');
  if (!(await ctx.steps.remove(ctx.caller.id, 'whatsapp'))) throw new AppError('last_step');
  await audit(ctx.store, ctx.caller, 'two_step.whatsapp_removed', 'profiles', ctx.caller.id);
  return { ok: true };
}

export const spec: FunctionSpec<typeof input, Output> = {
  name: 'two-step-whatsapp',
  guard: { roles: ADULT_ROLES, allowWeak: true },
  input,
  rateLimit: [
    { max: 10, windowS: 60 },
    { max: 40, windowS: 3600 },
  ],
  run(ctx, body) {
    switch (body.action) {
      case 'start':
        return start(ctx, body);
      case 'confirm':
        return confirm(ctx, body.code);
      case 'send':
        return send(ctx, body.turnstile_token);
      case 'remove':
        return remove(ctx);
    }
  },
};
