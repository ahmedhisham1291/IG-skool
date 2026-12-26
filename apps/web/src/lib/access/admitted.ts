// Which roles the web admits now: staff always, a parent while the parent area is switched on
// (PARENT_WEB, docs/adr/0122), a kid never. The route guard, the signed-in person and every way
// in ask this one function, so the switch cannot be half on.

import 'server-only';

import { env } from '@/lib/env';
import { isWebRole, type WebRole } from './routes';

export function admittedRole(role: unknown): WebRole | null {
  if (!isWebRole(role)) return null;
  return role === 'parent' && !env.parentWeb ? null : role;
}
