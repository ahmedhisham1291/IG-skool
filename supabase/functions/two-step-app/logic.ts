// two-step-app: the authenticator app of an adult's second step (adr 0026).
//   start            a new 160-bit secret, kept encrypted as pending: { secret, uri, qr_svg }
//   confirm { code } proves the app has it; at first set-up the session becomes strong
//   remove           drops the app while a WhatsApp number stays
// A first-step session may only set up the first method; anything else needs a strong session.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import { qrSvg } from '../_shared/qr.ts';
import {
  ADULT_ROLES,
  countTry,
  PENDING_MS,
  refuseWhileLocked,
  requireAvailable,
  setupMode,
} from '../_shared/second_step.ts';
import { openSecret, sealSecret } from '../_shared/step_crypto.ts';
import { base32Encode, matchTotp, newTotpSecret, otpauthUri } from '../_shared/totp.ts';
import { input, type output } from './schema.ts';

type Output = z.infer<typeof output>;

async function stepKey(ctx: Ctx): Promise<CryptoKey> {
  await requireAvailable(ctx, 'totp');
  const key = ctx.secondStep.key;
  if (!key) throw new AppError('not_configured');
  return key;
}

async function start(ctx: Ctx): Promise<Output> {
  await setupMode(ctx);
  const key = await stepKey(ctx);
  const secret = newTotpSecret();
  const sealed = await sealSecret(key, ctx.caller.id, secret);
  const expires = new Date(ctx.now().getTime() + PENDING_MS).toISOString();
  await ctx.steps.setTotpPending(ctx.caller.id, sealed, expires);
  const account = (await ctx.auth.getEmail(ctx.caller.id)) ?? ctx.caller.displayName ?? 'account';
  const base32 = base32Encode(secret);
  const uri = otpauthUri(ctx.appName, account, base32);
  return { ok: true, secret: base32, uri, qr_svg: qrSvg(uri) };
}

async function confirm(ctx: Ctx, code: string): Promise<Output> {
  const { firstOnly } = await setupMode(ctx);
  const key = await stepKey(ctx);
  const row = await ctx.steps.getTotp(ctx.caller.id);
  const pending = row?.pending_secret_enc;
  if (
    !pending ||
    !row.pending_expires_at ||
    Date.parse(row.pending_expires_at) <= ctx.now().getTime()
  ) {
    throw new AppError('code_expired');
  }
  await refuseWhileLocked(ctx, 'totp');
  const step = await matchTotp(await openSecret(key, ctx.caller.id, pending), code, ctx.now());
  await countTry(ctx, 'totp', step !== null);
  if (!(await ctx.steps.confirm(ctx.caller.id, 'totp', firstOnly, step))) {
    throw new AppError(firstOnly ? 'weak_session' : 'code_expired');
  }
  if (firstOnly) await ctx.steps.markVerified(ctx.caller.sessionId, ctx.caller.id, 'totp');
  await audit(
    ctx.store,
    ctx.caller,
    row.confirmed_at ? 'two_step.app_changed' : 'two_step.app_added',
    'profiles',
    ctx.caller.id,
    { first: firstOnly },
  );
  return { ok: true };
}

async function remove(ctx: Ctx): Promise<Output> {
  if (!ctx.caller.strong) throw new AppError('weak_session');
  if (!(await ctx.steps.remove(ctx.caller.id, 'totp'))) throw new AppError('last_step');
  await audit(ctx.store, ctx.caller, 'two_step.app_removed', 'profiles', ctx.caller.id);
  return { ok: true };
}

export const spec: FunctionSpec<typeof input, Output> = {
  name: 'two-step-app',
  guard: { roles: ADULT_ROLES, allowWeak: true },
  input,
  rateLimit: [
    { max: 10, windowS: 60 },
    { max: 40, windowS: 3600 },
  ],
  run(ctx, body) {
    switch (body.action) {
      case 'start':
        return start(ctx);
      case 'confirm':
        return confirm(ctx, body.code);
      case 'remove':
        return remove(ctx);
    }
  },
};
