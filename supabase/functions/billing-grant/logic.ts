// billing-grant (adr 0085, 0127): an admin makes one kid Pro, with an optional end, or takes that
// back. It is an entitlement of its own: a paid subscription and its places are never touched.
// The reason and the admin go to audit_log, in the same transaction (set_kid_grant() in SQL).
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'billing-grant',
  guard: { roles: ['admin'] },
  input,
  rateLimit: [{ max: 60, windowS: 3600 }],
  async run(ctx, body) {
    const endsAt = body.pro ? (body.ends_at ?? null) : null;
    if (endsAt !== null && Date.parse(endsAt) <= ctx.now().getTime())
      throw new AppError('bad_request', 'Check these fields: ends_at.');
    const kid = await ctx.store.getProfile(body.kid_id);
    if (!kid || kid.role !== 'kid') throw new AppError('not_found');
    const changed = await ctx.billing.setGrant({
      adminId: ctx.caller.id,
      kidId: kid.id,
      on: body.pro,
      endsAt,
      reason: body.reason,
    });
    return { ok: true, changed };
  },
};
