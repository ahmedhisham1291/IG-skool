// device-code: a parent gets a one-time code for one of their kids, to type on the kid's new
// device. Only its hash is stored; the code itself is answered once and never logged.
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import { issueAppCode } from '../_shared/device_codes.ts';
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
    const { code, expiresAt } = await issueAppCode(ctx, kid.id, ctx.caller.id);
    await audit(ctx.store, ctx.caller, 'device_code.create', 'profiles', kid.id, {
      channel: 'app',
    });
    return { code, expires_at: expiresAt };
  },
};
