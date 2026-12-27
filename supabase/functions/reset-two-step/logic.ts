// reset-two-step: after checking the person's identity outside the app, an admin removes a
// user's second sign-in step (WhatsApp number and authenticator app, adr 0026) and signs them out
// everywhere. The user enrols again at the next sign-in, and is told by email.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { safeFailure } from '../_shared/log_safe.ts';
import { whatsappChannelOn } from '../_shared/second_step.ts';
import type { Deps, FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

/** The way back in names WhatsApp only while WhatsApp codes are offered (W170). */
export function nextSignInLine(whatsapp: boolean): string {
  const step = whatsapp ? 'a WhatsApp number or an authenticator app' : 'an authenticator app';
  return `You have been signed out everywhere. At your next sign-in you will set up ${step} again.`;
}

/** The reset stands whatever happens here: a failure is logged, and a repeat sends the email again. */
async function tellUser(ctx: Deps, userId: string): Promise<void> {
  if (!ctx.email) return;
  try {
    const to = await ctx.auth.getEmail(userId);
    if (!to) return;
    const whatsapp = await whatsappChannelOn(ctx);
    await ctx.email.send({
      to,
      subject: `Your ${ctx.appName} two-step sign-in was reset`,
      text: [
        `An administrator removed the second sign-in step of your ${ctx.appName} account, after checking who you are.`,
        nextSignInLine(whatsapp),
        'If you did not ask for this, contact us at once.',
      ].join('\n\n'),
    });
  } catch (error) {
    ctx.log.error('reset-two-step.email_failed', { ...safeFailure(error) });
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

    // One transaction with the audit row: a call that fails has changed nothing.
    await ctx.steps.resetSecondStep(target.id, caller.id);
    await tellUser(ctx, target.id);
    return { ok: true };
  },
};
