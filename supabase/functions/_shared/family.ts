// Ownership checks for ids that arrive in a request.
import { AppError } from '@ig-skool/shared';
import type { Profile, Store } from './ports.ts';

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
