// The shared auth guard: who is calling, with which role, and how strong the session is.
// The session check is the rule of strong_session() itself (session_strength() in SQL): the
// session is live, an adult's is in verified_sessions, a kid's is the one in kid_sessions.
// guard_call() runs it with the role and rate-limit checks in one database call (W36).
import type { Role } from '@ig-skool/shared';
import { AppError } from '@ig-skool/shared';
import type { Store, VerifyToken } from './ports.ts';
import type { Limit } from './rate_limit.ts';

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

/**
 * Who is calling, checked in one round trip (guard_call() in SQL): a valid token of a live session
 * of an active user, the role, the session strength the function needs, and its rate limits.
 * The error codes: unauthenticated, account_disabled, forbidden, weak_session, rate_limited.
 */
export async function guardCall(
  token: string | null,
  verify: VerifyToken,
  store: Store,
  rule: GuardRule,
  keyPrefix: string,
  limits: readonly Limit[],
): Promise<Caller> {
  if (!token) throw new AppError('unauthenticated');
  const claims = await verify(token);
  if (!claims || claims.isAnonymous) throw new AppError('unauthenticated');
  // A token outlives its session: refuse it once the session is signed out or revoked.
  if (!claims.sessionId || !UUID.test(claims.sessionId) || !UUID.test(claims.sub))
    throw new AppError('unauthenticated');
  const result = await store.guard({
    userId: claims.sub,
    sessionId: claims.sessionId,
    roles: rule.roles,
    allowWeak: rule.allowWeak === true,
    key: `${keyPrefix}:${claims.sub}`,
    limits,
  });
  if (result.outcome !== 'ok') throw new AppError(result.outcome);
  return {
    id: claims.sub,
    role: result.role,
    sessionId: claims.sessionId,
    strong: result.strong,
    displayName: result.display_name,
    username: result.username,
  };
}
