// register-session: a signed-in kid registers this device and session. The registered device is
// accepted at once. A new device needs a code from the parent: from device-code, or sent to the
// parent's WhatsApp on request. Then the device and session id are stored in kid_sessions and
// every other session of the kid is signed out.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import { deviceKey, maskPhone, timingSafeEqual } from '../_shared/codes.ts';
import { consumeCode, parentWhatsApp, sendWhatsAppCode } from '../_shared/device_codes.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

type Output = z.infer<typeof output>;

async function register(
  ctx: Ctx,
  sessionId: string,
  deviceId: string,
  how: string,
): Promise<Output> {
  const { store, caller } = ctx;
  await store.upsertKidSession({
    kid_id: caller.id,
    device_id: deviceId,
    session_id: sessionId,
    started_at: ctx.now().toISOString(),
  });
  await store.revokeSessions(caller.id, sessionId);
  await audit(store, caller, 'kid_session.register', 'kid_sessions', caller.id, { how });
  return { status: 'registered' };
}

/** A code request carries a Turnstile pass while Turnstile is set up (CLAUDE.md). */
async function requireCaptcha(ctx: Ctx, token: string | undefined): Promise<void> {
  if (!ctx.captcha) return;
  if (!token || !(await ctx.captcha.verify(token))) throw new AppError('captcha_failed');
}

export const spec: FunctionSpec<typeof input, Output> = {
  name: 'register-session',
  // A kid's session is weak until this function registers it.
  guard: { roles: ['kid'], allowWeakSession: true },
  input,
  rateLimit: [{ max: 30, windowS: 15 * 60 }],
  async run(ctx, body) {
    const { store, caller } = ctx;
    const sessionId = caller.sessionId;
    if (!sessionId) throw new AppError('unauthenticated');

    const device = await deviceKey(body.device_id);
    const current = await store.getKidSession(caller.id);
    if (current && timingSafeEqual(current.device_id, device)) {
      return current.session_id === sessionId
        ? { status: 'registered' }
        : register(ctx, sessionId, device, 'same_device');
    }

    const kid = await store.getProfile(caller.id);
    const parentId = kid?.parent_id;
    if (!parentId) throw new AppError('forbidden');

    if (body.code !== undefined) {
      await consumeCode(ctx, caller.id, parentId, body.code);
      return register(ctx, sessionId, device, 'code');
    }

    const phone = await parentWhatsApp(ctx, parentId);
    if (body.send_whatsapp === true && phone) {
      await requireCaptcha(ctx, body.captcha_token);
      await sendWhatsAppCode(ctx, caller.id, parentId, phone);
      await audit(store, caller, 'device_code.create', 'profiles', caller.id, {
        channel: 'whatsapp',
      });
      return { status: 'code_required', whatsapp_available: true, sent_to: maskPhone(phone) };
    }
    return { status: 'code_required', whatsapp_available: phone !== null, sent_to: null };
  },
};
