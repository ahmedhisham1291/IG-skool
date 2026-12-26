// admin-delete-family: the deletion a disabled parent asks for by email (adr 0129). Disabling an
// account does not take away the right to have it deleted, but the parent cannot sign in to do it.
// Only a disabled parent's family is deleted here, with the same steps as delete-family.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import { removeFamily } from '../_shared/remove_family.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'admin-delete-family',
  guard: { roles: ['admin'] },
  input,
  rateLimit: [{ max: 10, windowS: 3600 }],
  async run(ctx, body) {
    const { store, caller } = ctx;
    const parent = await store.getProfile(body.parent_id);
    if (!parent || parent.role !== 'parent') throw new AppError('not_found');
    if (!parent.deactivated_at)
      throw new AppError('conflict', 'A parent who can sign in deletes the family themselves.');
    const kids = await store.listKids(parent.id);
    await audit(store, caller, 'family.delete_for_parent', 'profiles', parent.id, {
      kid_ids: kids.map((k) => k.id),
    });
    await removeFamily(ctx, parent.id, kids);
    return { ok: true };
  },
};
