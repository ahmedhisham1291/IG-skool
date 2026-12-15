// delete-family: a parent deletes the whole family account: every kid, then the parent. The
// audit entry keeps only ids, and survives because audit_log has no foreign keys. Rows cascade from
// the auth users; their stored files are queued and removed by storage-cleanup (docs/DATA_MAP.md).
//
// A create-kid from the parent's second device can land while the kids are deleted. Deleting the
// parent would cascade that kid's profile but leave its Auth user (with the kid's names in its
// metadata), so the kids are listed again until none is left before the parent goes. A create-kid
// already past its guard that lands in the last milliseconds before the parent's deletion is the
// accepted remainder. The parent is not deactivated first: a failure halfway must leave the
// parent able to try again.
//
// Before anything is deleted, the family's free weeks used are kept under keyed hashes of the
// parent's sign-in identities (trial_memory, 12 months, adr 0083), so a new account of the same
// person does not get them again. Off while TRIAL_MEMORY_KEY is not set.
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import type { AuthAdmin, Store } from '../_shared/ports.ts';
import { callerMemoryHashes } from '../_shared/trial_memory.ts';
import { input, type output } from './schema.ts';

/** Listings of the kids before giving up; each one after the first finds only late kids. */
export const MAX_KID_ROUNDS = 5;

/** Deletes the parent's kids until a listing finds none; pushes each deleted id to `deleted`. */
async function deleteKids(
  store: Store,
  auth: AuthAdmin,
  parentId: string,
  first: { id: string }[],
  deleted: string[],
): Promise<void> {
  let kids = first;
  for (let round = 1; kids.length > 0; round++) {
    if (round > MAX_KID_ROUNDS) throw new Error('delete-family.kids_keep_coming: rounds used up');
    for (const kid of kids) {
      await auth.deleteUser(kid.id);
      deleted.push(kid.id);
    }
    kids = await store.listKids(parentId);
  }
}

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
    const memory = await callerMemoryHashes(ctx);
    if (memory.length > 0) await ctx.billing.rememberTrials(caller.id, memory);
    const deleted: string[] = [];
    try {
      await deleteKids(store, auth, caller.id, kids, deleted);
      await auth.deleteUser(caller.id);
      deleted.push(caller.id);
    } finally {
      // Auth keeps its own audit trail with the email of each sign-in: remove the family's, also
      // for the users deleted before a failure.
      if (deleted.length > 0) await store.purgeAuthAudit(deleted);
    }
    return { ok: true };
  },
};
