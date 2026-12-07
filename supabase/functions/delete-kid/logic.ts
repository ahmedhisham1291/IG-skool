// delete-kid: a parent deletes one kid with all the kid's data (the database cascades from the
// auth user to the profile and every row that belongs to the kid).
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import { requireOwnKid } from '../_shared/family.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'delete-kid',
  guard: { roles: ['parent'] },
  input,
  rateLimit: [{ max: 20, windowS: 3600 }],
  async run(ctx, body) {
    const { store, auth, caller } = ctx;
    const kid = await requireOwnKid(store, caller.id, body.kid_id);
    await audit(store, caller, 'kid.delete', 'profiles', kid.id);
    await auth.deleteUser(kid.id);
    await store.purgeAuthAudit([kid.id]);
    return { ok: true };
  },
};
