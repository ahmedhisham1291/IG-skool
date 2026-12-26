// The signed-in parent, for the pages and queries of the parent area (docs/adr/0122).

import 'server-only';

import { getCurrentWebUser, type WebUser } from './web-user';

export type Parent = WebUser<'parent'>;

/** The parent with a strong session, or null: a staff member is nobody here. */
export async function getCurrentParent(): Promise<Parent | null> {
  const user = await getCurrentWebUser();
  return user?.role === 'parent' ? { ...user, role: user.role } : null;
}
