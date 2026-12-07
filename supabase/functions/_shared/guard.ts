// The shared auth guard: who is calling, with which role, and how strong the session is.
// The session check is the rule of strong_session() itself (session_strength() in SQL): the
// session is live, an adult's is in verified_sessions, a kid's is the one in kid_sessions.
import type { Role } from '@ig-skool/shared';
import { AppError } from '@ig-skool/shared';
import type { Store, VerifyToken } from './ports.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface Caller {
  id: string;
  role: Role;
  sessionId: string;
  strong: boolean;
  displayName: string | null;
  username: string | null;
}

export interface GuardRule {
  roles: readonly Role[];
  /** The second-step functions also serve a first-step session; they check strength themselves. */
  allowWeak?: boolean;
}

export function bearerToken(req: Request): string | null {
  const header = req.headers.get('authorization') ?? '';
  const match = /^Bearer\s+(\S+)$/i.exec(header);
  return match?.[1] ?? null;
}

export async function resolveCaller(
  token: string | null,
  verify: VerifyToken,
  store: Store,
): Promise<Caller> {
  if (!token) throw new AppError('unauthenticated');
  const claims = await verify(token);
  if (!claims || claims.isAnonymous) throw new AppError('unauthenticated');
  const profile = await store.getProfile(claims.sub);
  if (!profile || profile.deactivated_at) throw new AppError('unauthenticated');
  // A token outlives its session: refuse it once the session is signed out or revoked.
  if (!claims.sessionId || !UUID.test(claims.sessionId)) throw new AppError('unauthenticated');
  const strength = await store.sessionStrength(profile.id, claims.sessionId);
  if (strength === null) throw new AppError('unauthenticated');
  return {
    id: profile.id,
    role: profile.role,
    sessionId: claims.sessionId,
    strong: strength === 'strong',
    displayName: profile.display_name,
    username: profile.username,
  };
}

export function authorize(caller: Caller, rule: GuardRule): void {
  if (!rule.roles.includes(caller.role)) throw new AppError('forbidden');
  if (!caller.strong && !rule.allowWeak) throw new AppError('weak_session');
}
