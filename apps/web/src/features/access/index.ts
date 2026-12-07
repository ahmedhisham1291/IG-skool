// Who may go where in the web panel: the route rules, the guard the proxy runs, and the
// signed-in staff member for server code. Server-side only: client components get what they
// need from here as props.

export {
  ROUTES,
  STAFF_ROLES,
  canReach,
  homeFor,
  isStaffRole,
  type StaffRole,
} from './model/routes';
export { decideAccess, destinationAfterSignIn, type SessionState } from './model/decide';
export { safeNextPath, withNext } from './model/next-path';
export {
  IDLE_PING_MS,
  IDLE_TIMEOUT_MS,
  IDLE_WARNING_MS,
  SEEN_COOKIE,
  seenCookieOptions,
  seenCookieValue,
} from './model/idle';
export { guardRequest } from './api/guard';
export { getCurrentStaff, type Staff } from './api/staff';
export { staffClient } from './api/staff-client';
export { requireRole } from './api/require-role';
