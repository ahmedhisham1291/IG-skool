// The shared auth guard: who is calling, with which role, and how strong the session is.
// The session check is the same rule as strong_session() in SQL: the session is live, adults
// need aal2, a kid needs the session registered in kid_sessions.
import type { Role } from '@ig-skool/shared';
import { AppError } from '@ig-skool/shared';
import type { Store, VerifyToken } from './ports.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface Caller {
  id: string;
  role: Role;
  aal: string | null;
  sessionId: string | null;
  strong: boolean;
  displayName: string | null;
  username: string | null;
}

export interface GuardRule {
  roles: readonly Role[];
  /** Let a weak session through (only register-session needs this). */
  allowWeakSession?: boolean;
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
  if (
    !claims.sessionId ||
    !UUID.test(claims.sessionId) ||
    !(await store.sessionActive(profile.id, claims.sessionId))
  ) {
    throw new AppError('unauthenticated');
  }

  let strong: boolean;
  if (profile.role === 'kid') {
    const session = claims.sessionId ? await store.getKidSession(profile.id) : null;
    strong = session !== null && session.session_id === claims.sessionId;
  } else {
    strong = claims.aal === 'aal2';
  }
  return {
    id: profile.id,
    role: profile.role,
    aal: claims.aal,
    sessionId: claims.sessionId,
    strong,
    displayName: profile.display_name,
    username: profile.username,
  };
}

export function authorize(caller: Caller, rule: GuardRule): void {
  if (!rule.roles.includes(caller.role)) throw new AppError('forbidden');
  if (!caller.strong && !rule.allowWeakSession) throw new AppError('weak_session');
}
