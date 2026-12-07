// For layouts of areas that only some staff roles may open. The proxy already sends everyone
// else away; this check runs again in the page's own render, so no page trusts the proxy alone.

import 'server-only';
import { redirect } from 'next/navigation';

import { ROUTES, homeFor, type StaffRole } from '../model/routes';
import { getCurrentStaff, type Staff } from './staff';

export async function requireRole(roles: readonly StaffRole[]): Promise<Staff> {
  const staff = await getCurrentStaff();
  if (!staff) redirect(ROUTES.signIn);
  if (!roles.includes(staff.role)) redirect(homeFor(staff.role));
  return staff;
}
