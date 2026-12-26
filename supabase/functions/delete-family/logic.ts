// delete-family: a parent deletes the whole family account: every kid, then the parent
// (_shared/remove_family.ts). The audit entry keeps only ids, and survives because audit_log has
// no foreign keys.
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { removeFamily } from '../_shared/remove_family.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'delete-family',
  guard: { roles: ['parent'] },
  input,
  rateLimit: [{ max: 5, windowS: 3600 }],
  async run(ctx) {
    const { store, caller } = ctx;
    const kids = await store.listKids(caller.id);
    await audit(store, caller, 'family.delete', 'profiles', caller.id, {
      kid_ids: kids.map((k) => k.id),
    });
    await removeFamily(ctx, caller.id, kids);
    return { ok: true };
  },
};
