// Who may go where in the web panel: the route rules and the signed-in staff member for server
// code; the proxy takes its guard from ./guard. Infrastructure every feature and route uses, so
// it lives in src/lib (W37; it was the access feature). Server-side only: client components get
// what they need from here as props. The staff member's Supabase client is data access and
// lives apart, in src/lib/data/staff-client.ts.

export {
  ROUTES,
  STAFF_ROLES,
  canReach,
  homeFor,
  isStaffRole,
  isWebRole,
  type StaffRole,
  type WebRole,
} from './routes';
export { decideAccess, destinationAfterSignIn, type SessionState } from './decide';
export { safeNextPath, withNext } from './next-path';
export { IDLE_PING_MS, IDLE_TIMEOUT_MS, IDLE_WARNING_MS } from './idle';
export { getCurrentStaff, type Staff } from './staff';
export { admittedRole } from './admitted';
export { getCurrentParent, type Parent } from './parent';
export { requireRole } from './require-role';
