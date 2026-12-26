// two-step-verify: the second step at sign-in (adr 0026). A right code records the session of
// the caller's own token in verified_sessions, which is what strong_session() asks for. Five
// wrong codes lock the method for 10 minutes and sign the session out.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import {
  ADULT_ROLES,
  checkWhatsappCode,
  countTry,
  claimCheck,
  requireAvailable,
  verifiedNumber,
} from '../_shared/second_step.ts';
import { openSecret } from '../_shared/step_crypto.ts';
import { matchTotp } from '../_shared/totp.ts';
import { input, type output } from './schema.ts';

async function checkWhatsapp(ctx: Ctx, code: string): Promise<void> {
  const phone = verifiedNumber(await ctx.steps.getWhatsapp(ctx.caller.id));
  if (!phone) throw new AppError('not_found');
  await checkWhatsappCode(ctx, phone, code);
}

async function checkTotp(ctx: Ctx, code: string): Promise<void> {
  const row = await ctx.steps.getTotp(ctx.caller.id);
  if (!row?.secret_enc || !row.confirmed_at) throw new AppError('not_found');
  const key = ctx.secondStep.key;
  if (!key) throw new AppError('not_configured');
  await claimCheck(ctx, 'totp');
  const step = await matchTotp(
    await openSecret(await key, ctx.caller.id, row.secret_enc),
    code,
    ctx.now(),
  );
  // A step opens one session: a code seen on the screen or in transit cannot be replayed on another.
  const fresh = step !== null && (await ctx.steps.useTotpStep(ctx.caller.id, step));
  // On a session that already passed, the right code again is a repeat after a lost answer: it
  // gives nothing new, and counted as wrong it could sign that session out.
  const repeated = step !== null && ctx.caller.strong;
  await countTry(ctx, 'totp', fresh || repeated);
}

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'two-step-verify',
  guard: { roles: ADULT_ROLES, allowWeak: true },
  input,
  rateLimit: [
    { max: 10, windowS: 60 },
    { max: 40, windowS: 3600 },
  ],
  async run(ctx, body) {
    await requireAvailable(ctx, body.method);
    if (body.method === 'whatsapp') await checkWhatsapp(ctx, body.code);
    else await checkTotp(ctx, body.code);
    await ctx.steps.markVerified(ctx.caller.sessionId, ctx.caller.id, body.method);
    return { ok: true };
  },
};
