// reset-two-step: after checking the person's identity outside the app, an admin removes a
// user's second sign-in step (WhatsApp number and authenticator apps) and signs them out
// everywhere. The user enrols again at the next sign-in, and is told by email.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { Deps, FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

async function tellUser(ctx: Deps, userId: string): Promise<boolean> {
  if (!ctx.email) return false;
  const to = await ctx.auth.getEmail(userId);
  if (!to) return false;
  try {
    await ctx.email.send({
      to,
      subject: `Your ${ctx.appName} two-step sign-in was reset`,
      text: [
        `An administrator removed the second sign-in step of your ${ctx.appName} account, after checking who you are.`,
        'You have been signed out everywhere. At your next sign-in you will set up a WhatsApp number or an authenticator app again.',
        'If you did not ask for this, contact us at once.',
      ].join('\n\n'),
    });
    return true;
  } catch (error) {
    ctx.log.error('reset-two-step.email_failed', {
      message: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
}

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'reset-two-step',
  guard: { roles: ['admin'] },
  input,
  rateLimit: [{ max: 20, windowS: 3600 }],
  async run(ctx, body) {
    const { store, auth, caller } = ctx;
    if (body.user_id === caller.id)
      throw new AppError('forbidden', 'Ask another admin to reset your second step.');
    const target = await store.getProfile(body.user_id);
    if (!target) throw new AppError('not_found');
    if (target.role === 'kid') throw new AppError('forbidden', 'Kids have no second step.');

    const factors = await auth.listFactors(target.id);
    for (const factor of factors) await auth.deleteFactor(target.id, factor.id);
    await store.revokeSessions(target.id, null);
    const emailed = await tellUser(ctx, target.id);
    await audit(store, caller, 'user.reset_two_step', 'profiles', target.id, {
      removed_factors: factors.map((f) => f.type),
      emailed,
    });
    return { ok: true };
  },
};
