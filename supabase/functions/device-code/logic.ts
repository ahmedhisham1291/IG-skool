// device-code: a parent gets a one-time sign-in code for one of their kids (adr 0024): 8 random
// digits, valid for 10 minutes and one use, replacing the kid's older code. Only its keyed hash
// is stored; the code itself is answered once and never logged.
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import { issueKidCode } from '../_shared/device_codes.ts';
import { requireOwnKid } from '../_shared/family.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'device-code',
  guard: { roles: ['parent'] },
  input,
  rateLimit: [{ max: 30, windowS: 3600 }],
  async run(ctx, body) {
    const kid = await requireOwnKid(ctx.store, ctx.caller.id, body.kid_id);
    const { code, expiresAt } = await issueKidCode(ctx, kid.id, ctx.caller.id);
    await audit(ctx.store, ctx.caller, 'device_code.create', 'profiles', kid.id);
    return { code, expires_at: expiresAt };
  },
};
