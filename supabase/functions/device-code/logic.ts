// device-code: a parent gets a one-time sign-in code for one of their kids (adr 0025): 8 random
// digits, valid for 10 minutes and one use, replacing the kid's older code. Only its keyed hash
// is stored; the code itself is answered once and never logged.
// An admin may make one for any kid, for support (adr 0128): the same limits per kid, its own
// audit entry, and a notification to the kid's parent each time.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import { issueKidCode } from '../_shared/device_codes.ts';
import { requireReachableKid } from '../_shared/family.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'device-code',
  guard: { roles: ['parent', 'admin'] },
  input,
  rateLimit: [{ max: 30, windowS: 3600 }],
  async run(ctx, body) {
    const { kid, own } = await requireReachableKid(ctx.store, ctx.caller, body.kid_id);
    // No code for a disabled kid, or for a kid of a disabled parent (adr 0129).
    const parent = own ? null : await ctx.store.getProfile(kid.parent_id ?? '');
    if (kid.deactivated_at || parent?.deactivated_at) throw new AppError('account_disabled');
    const { code, expiresAt } = await issueKidCode(ctx, kid.id, ctx.caller.id);
    if (own) await audit(ctx.store, ctx.caller, 'device_code.create', 'profiles', kid.id);
    else await ctx.store.recordAdminKidCode(ctx.caller.id, kid.id);
    return { code, expires_at: expiresAt };
  },
};
