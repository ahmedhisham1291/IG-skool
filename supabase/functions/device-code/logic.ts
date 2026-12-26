// device-code: a parent gets a one-time sign-in code for one of their kids (adr 0025): 8 random
// digits, valid for 10 minutes and one use, replacing the kid's older code. Only its keyed hash
// is stored; the code itself is answered once and never logged.
// An admin may make one for any kid, for support (adr 0130): the same limits per kid, its own
// audit entry, and the kid's parent is told each time, by email and by notification. When neither
// can reach them no code is made.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { issueKidCode, limitKidCodes } from '../_shared/device_codes.ts';
import { requireReachableKid } from '../_shared/family.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import { mailParent } from '../_shared/parent_mail.ts';
import type { Profile } from '../_shared/ports.ts';
import { input, type output } from './schema.ts';

/**
 * Tells the parent before the code exists, so that none is made in silence. An admin whose own
 * kid it is has no inbox, and the notification switch can be off: then only the email counts.
 */
async function tellParent(ctx: Ctx, kid: Profile, parent: Profile | null): Promise<void> {
  if (!parent) throw new AppError('conflict', 'No parent to tell.');
  const mailed = await mailParent(ctx, parent.id, 'kid_code_made', kid.display_name ?? '');
  if (mailed) return;
  if (parent.role === 'parent' && (await ctx.steps.featureOn('notifications'))) return;
  throw new AppError('not_configured', 'The parent cannot be told, so no code is made.');
}

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'device-code',
  guard: { roles: ['parent', 'admin'] },
  input,
  rateLimit: [{ max: 30, windowS: 3600 }],
  async run(ctx, body) {
    const { kid, own } = await requireReachableKid(ctx.store, ctx.caller, body.kid_id);
    // No code for a disabled kid, or for a kid of a disabled parent (adr 0131).
    const parent = own ? null : await ctx.store.getProfile(kid.parent_id ?? '');
    if (kid.deactivated_at || parent?.deactivated_at) throw new AppError('account_disabled');
    await limitKidCodes(ctx, kid.id, own ? 'family' : 'support');
    if (!own) await tellParent(ctx, kid, parent);
    const { code, expiresAt } = await issueKidCode(ctx, kid.id, ctx.caller.id);
    return { code, expires_at: expiresAt };
  },
};
