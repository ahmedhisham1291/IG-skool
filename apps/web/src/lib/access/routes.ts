// Where each role may go in the web panel. This is the one place the panel's access rules live;
// the server (RLS and functions) enforces the data rules, this only routes people.

import type { Role } from '@ig-skool/shared';

export const STAFF_ROLES = ['admin', 'editor', 'teacher'] as const satisfies readonly Role[];
export type StaffRole = (typeof STAFF_ROLES)[number];

export function isStaffRole(role: unknown): role is StaffRole {
  return typeof role === 'string' && (STAFF_ROLES as readonly string[]).includes(role);
}

export const ROUTES = {
  root: '/',
  signIn: '/sign-in',
  signOut: '/sign-out',
  resetPassword: '/sign-in/reset',
  verify: '/sign-in/verify',
  setup: '/sign-in/setup',
  setPassword: '/set-password',
  confirm: '/auth/confirm',
  captcha: '/captcha',
  gallery: '/gallery',
  privacy: '/privacy',
  terms: '/terms',
  admin: '/admin',
  teacher: '/teacher',
} as const;

/** Areas of the panel and who may enter them. The first matching prefix wins. */
const AREA_RULES: ReadonlyArray<{ prefix: string; roles: readonly StaffRole[] }> = [
  { prefix: '/admin/people', roles: ['admin'] },
  { prefix: '/admin/classes', roles: ['admin'] },
  { prefix: '/admin/attachments', roles: ['admin'] },
  { prefix: '/admin/reports', roles: ['admin'] },
  { prefix: '/admin/settings', roles: ['admin'] },
  { prefix: '/admin', roles: ['admin', 'editor'] },
  { prefix: '/teacher', roles: ['teacher'] },
];

function underPrefix(path: string, prefix: string): boolean {
  return path === prefix || path.startsWith(`${prefix}/`);
}

/** Whether a staff role may open a panel path. Paths outside every area are open to all staff. */
export function canReach(role: StaffRole, path: string): boolean {
  const rule = AREA_RULES.find((r) => underPrefix(path, r.prefix));
  return rule ? rule.roles.includes(role) : true;
}

/** The first page a role lands on. */
export function homeFor(role: StaffRole): string {
  return role === 'teacher' ? '/teacher/classes' : '/admin/content';
}

export type PathKind = 'open' | 'sign-in' | 'second-step' | 'set-password' | 'root' | 'panel';

export function classifyPath(path: string): PathKind {
  if (
    underPrefix(path, ROUTES.confirm) ||
    underPrefix(path, ROUTES.gallery) ||
    path === ROUTES.captcha
  )
    return 'open';
  // The privacy policy and terms are public: the stores and the sign-up screen link to them.
  if (path === ROUTES.privacy || path === ROUTES.terms) return 'open';
  if (path === ROUTES.verify || path === ROUTES.setup) return 'second-step';
  if (path === ROUTES.signIn || path === ROUTES.resetPassword) return 'sign-in';
  if (path === ROUTES.setPassword) return 'set-password';
  if (path === ROUTES.root) return 'root';
  return 'panel';
}
