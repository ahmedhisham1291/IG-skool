// Ownership checks for ids that arrive in a request.
import { AppError } from '@ig-skool/shared';
import type { Caller } from './guard.ts';
import type { Profile, Store } from './ports.ts';

/**
 * The kid, when it belongs to the caller, or any kid when the caller is an admin (device-code).
 * Only the caller's own kid is `own`: the parent of another one must be told.
 */
export async function requireReachableKid(
  store: Store,
  caller: Pick<Caller, 'id' | 'role'>,
  kidId: string,
): Promise<{ kid: Profile; own: boolean }> {
  if (caller.role !== 'admin')
    return { kid: await requireOwnKid(store, caller.id, kidId), own: true };
  const kid = await store.getProfile(kidId);
  if (!kid || kid.role !== 'kid') throw new AppError('not_found');
  return { kid, own: kid.parent_id === caller.id };
}

/**
 * The kid, when it belongs to the parent. Another family's kid and a missing id answer the same
 * not_found, so a parent cannot probe other families.
 */
export async function requireOwnKid(
  store: Store,
  parentId: string,
  kidId: string,
): Promise<Profile> {
  const kid = await store.getProfile(kidId);
  if (!kid || kid.role !== 'kid' || kid.parent_id !== parentId) throw new AppError('not_found');
  return kid;
}
