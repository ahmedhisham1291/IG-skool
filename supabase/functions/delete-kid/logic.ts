// delete-kid: a parent (or an admin, for a kid of their own account) deletes one kid with all the kid's data (the database cascades from the
// auth user to the profile and every row that belongs to the kid), then recomputes the family's
// paid places so that the next kid in creation order takes a freed place (adr 0085).
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import { requireOwnKid } from '../_shared/family.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { safeFailure } from '../_shared/log_safe.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'delete-kid',
  guard: { roles: ['parent', 'admin'] },
  input,
  rateLimit: [{ max: 20, windowS: 3600 }],
  async run(ctx, body) {
    const { store, auth, caller } = ctx;
    const kid = await requireOwnKid(store, caller.id, body.kid_id);
    await audit(store, caller, 'kid.delete', 'profiles', kid.id);
    await auth.deleteUser(kid.id);
    try {
      // Auth's audit trail of the kid: the deletion stands without it, and the prune removes it.
      await store.purgeAuthAudit([kid.id]);
    } catch (error) {
      ctx.log.error('delete-kid.purge_failed', { ...safeFailure(error) });
    }
    // An admin's own kids have no paid places (adr 0130).
    if (caller.role === 'admin') return { ok: true };
    try {
      await ctx.billing.recomputeFamily(caller.id);
    } catch (error) {
      // The kid is gone and a retry would answer not_found: the deletion stands, and the
      // family's next kid change or provider event recomputes it again.
      ctx.log.error('delete-kid.recompute_failed', { ...safeFailure(error) });
    }
    return { ok: true };
  },
};
