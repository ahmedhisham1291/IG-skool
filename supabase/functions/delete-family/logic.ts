// delete-family: a parent deletes the whole family account: every kid, then the parent. The
// audit entry keeps only ids, and survives because audit_log has no foreign keys. Rows cascade from
// the auth users; their stored files are queued and removed by storage-cleanup (docs/DATA_MAP.md).
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'delete-family',
  guard: { roles: ['parent'] },
  input,
  rateLimit: [{ max: 5, windowS: 3600 }],
  async run(ctx) {
    const { store, auth, caller } = ctx;
    const kids = await store.listKids(caller.id);
    await audit(store, caller, 'family.delete', 'profiles', caller.id, {
      kid_ids: kids.map((k) => k.id),
    });
    for (const kid of kids) await auth.deleteUser(kid.id);
    await auth.deleteUser(caller.id);
    // Auth keeps its own audit trail with the email of each sign-in: remove the family's.
    await store.purgeAuthAudit([...kids.map((k) => k.id), caller.id]);
    return { ok: true };
  },
};
