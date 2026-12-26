// The signed-in staff member, for server components and server actions. The proxy already
// guards every route; panel layouts call this again so a page never trusts the proxy alone.

import 'server-only';

import { isStaffRole, type StaffRole } from './routes';
import { getCurrentWebUser, type WebUser } from './web-user';

export type Staff = WebUser<StaffRole>;

/** The staff member with a strong session, or null: a parent is nobody here. */
export async function getCurrentStaff(): Promise<Staff | null> {
  const user = await getCurrentWebUser();
  return user && isStaffRole(user.role) ? { ...user, role: user.role } : null;
}
