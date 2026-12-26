// Deleting a whole family: every kid, then the parent; used by delete-family (the parent) and
// admin-delete-family (for a disabled parent). Rows cascade from the auth users; their stored
// files are queued and removed by storage-cleanup (docs/DATA_MAP.md).
//
// A create-kid from the parent's second device can land while the kids are deleted. Deleting the
// parent would cascade that kid's profile but leave its Auth user (with the kid's names in its
// metadata), so the kids are listed again until none is left before the parent goes. A create-kid
// already past its guard that lands in the last milliseconds before the parent's deletion is the
// accepted remainder. The parent is not disabled first: a failure halfway must leave the parent
// able to try again.
import type { Ctx } from './handler.ts';
import type { AuthAdmin, Store } from './ports.ts';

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

export async function removeFamily(
  { store, auth }: Pick<Ctx, 'store' | 'auth'>,
  parentId: string,
  kids: { id: string }[],
): Promise<void> {
  const deleted: string[] = [];
  try {
    await deleteKids(store, auth, parentId, kids, deleted);
    await auth.deleteUser(parentId);
    deleted.push(parentId);
  } finally {
    // Auth keeps its own audit trail with the email of each sign-in: remove the family's, also
    // for the users deleted before a failure.
    if (deleted.length > 0) await store.purgeAuthAudit(deleted);
  }
}
