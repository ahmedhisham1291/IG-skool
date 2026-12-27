// Where each role may go on the web. This is the one place the web's access rules live;
// the server (RLS and functions) enforces the data rules, this only routes people.

import type { Role } from '@ig-skool/shared';

export const STAFF_ROLES = ['admin', 'editor', 'teacher'] as const satisfies readonly Role[];
export type StaffRole = (typeof STAFF_ROLES)[number];

export function isStaffRole(role: unknown): role is StaffRole {
  return typeof role === 'string' && (STAFF_ROLES as readonly string[]).includes(role);
}

/** Everyone who may sign in on the web: staff, and parents (docs/adr/0122). Never a kid. */
export const WEB_ROLES = [...STAFF_ROLES, 'parent'] as const satisfies readonly Role[];
export type WebRole = (typeof WEB_ROLES)[number];

export function isWebRole(role: unknown): role is WebRole {
  return typeof role === 'string' && (WEB_ROLES as readonly string[]).includes(role);
}

export const ROUTES = {
  root: '/',
  signUp: '/sign-up',
  signUpConfirm: '/sign-up/confirm',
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
  support: '/support',
  family: '/family',
  plan: '/family/plan',
  parentSettings: '/family/settings',
  admin: '/admin',
  teacher: '/teacher',
} as const;

/** Areas of the web and who may enter them. The first matching prefix wins. */
const AREA_RULES: ReadonlyArray<{ prefix: string; roles: readonly WebRole[] }> = [
  { prefix: '/admin/people', roles: ['admin'] },
  { prefix: '/admin/classes', roles: ['admin'] },
  { prefix: '/admin/attachments', roles: ['admin'] },
  { prefix: '/admin/reports', roles: ['admin'] },
  { prefix: '/admin/settings', roles: ['admin'] },
  { prefix: '/admin', roles: ['admin', 'editor'] },
  { prefix: '/teacher', roles: ['teacher'] },
  { prefix: '/family', roles: ['parent'] },
  // Everyone may set a new password after a reset code.
  { prefix: '/set-password', roles: WEB_ROLES },
];

function underPrefix(path: string, prefix: string): boolean {
  return path === prefix || path.startsWith(`${prefix}/`);
}

/**
 * Whether a role may open a path. Paths outside every area are open to all staff and closed to
 * parents, so a new staff page is never open to a parent by omission.
 */
export function canReach(role: WebRole, path: string): boolean {
  const rule = AREA_RULES.find((r) => underPrefix(path, r.prefix));
  return rule ? rule.roles.includes(role) : isStaffRole(role);
}

/** The first page a role lands on. */
export function homeFor(role: WebRole): string {
  if (role === 'parent') return ROUTES.family;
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
  // The privacy policy, terms and support are public: the stores and the sign-up screen link to them.
  if (path === ROUTES.privacy || path === ROUTES.terms || path === ROUTES.support) return 'open';
  if (path === ROUTES.verify || path === ROUTES.setup) return 'second-step';
  if (path === ROUTES.signIn || path === ROUTES.resetPassword) return 'sign-in';
  if (path === ROUTES.signUp || path === ROUTES.signUpConfirm) return 'sign-in';
  if (path === ROUTES.setPassword) return 'set-password';
  if (path === ROUTES.root) return 'root';
  return 'panel';
}
