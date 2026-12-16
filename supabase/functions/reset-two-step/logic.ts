// reset-two-step: after checking the person's identity outside the app, an admin removes a
// user's second sign-in step (WhatsApp number and authenticator app, adr 0026) and signs them out
// everywhere. The user enrols again at the next sign-in, and is told by email.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import { safeFailure } from '../_shared/log_safe.ts';
import { whatsappChannelOn } from '../_shared/second_step.ts';
import type { Deps, FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

/** The way back in names WhatsApp only while WhatsApp codes are offered (W170). */
export function nextSignInLine(whatsapp: boolean): string {
  const step = whatsapp ? 'a WhatsApp number or an authenticator app' : 'an authenticator app';
  return `You have been signed out everywhere. At your next sign-in you will set up ${step} again.`;
}

async function tellUser(ctx: Deps, userId: string): Promise<boolean> {
  if (!ctx.email) return false;
  const to = await ctx.auth.getEmail(userId);
  if (!to) return false;
  const whatsapp = await whatsappChannelOn(ctx);
  try {
    await ctx.email.send({
      to,
      subject: `Your ${ctx.appName} two-step sign-in was reset`,
      text: [
        `An administrator removed the second sign-in step of your ${ctx.appName} account, after checking who you are.`,
        nextSignInLine(whatsapp),
        'If you did not ask for this, contact us at once.',
      ].join('\n\n'),
    });
    return true;
  } catch (error) {
    ctx.log.error('reset-two-step.email_failed', { ...safeFailure(error) });
    return false;
  }
}

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'reset-two-step',
  guard: { roles: ['admin'] },
  input,
  rateLimit: [{ max: 20, windowS: 3600 }],
  async run(ctx, body) {
    const { store, caller } = ctx;
    if (body.user_id === caller.id)
      throw new AppError('forbidden', 'Ask another admin to reset your second step.');
    const target = await store.getProfile(body.user_id);
    if (!target) throw new AppError('not_found');
    if (target.role === 'kid') throw new AppError('forbidden', 'Kids have no second step.');

    const removed = await ctx.steps.resetAll(target.id);
    await store.revokeSessions(target.id, null);
    const emailed = await tellUser(ctx, target.id);
    await audit(store, caller, 'user.reset_two_step', 'profiles', target.id, {
      removed_methods: removed,
      emailed,
    });
    return { ok: true };
  },
};
