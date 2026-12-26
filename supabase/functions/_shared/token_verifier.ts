// The real token check. "Refused" (null) sends the caller to sign in again, and a kid then needs a
// new code from a parent, so it is said only of the token itself. Everything else (Auth down, slow,
// rate limited, refusing our own key, or answering something new) throws: the function answers
// `internal`, the failure is logged, and the phone tries again (docs/adr/0128, addendum).
import type { SupabaseClient } from '@supabase/supabase-js';
import { isAuthSessionMissingError } from '@supabase/supabase-js';
import { ServiceRefusal } from './log_safe.ts';
import type { TokenClaims, VerifyToken } from './ports.ts';

/** The codes that say the token is bad, or that its user or session is gone. */
const TOKEN_REFUSED = new Set([
  // auth-js itself: not a token, expired, or a signature that does not match Auth's key.
  'invalid_jwt',
  // Auth's answers when it is asked about the token (GET /user). auth-js turns
  // session_not_found into AuthSessionMissingError, which has no code.
  'bad_jwt',
  'user_not_found',
  'session_not_found',
  'session_expired',
]);

type AuthFailure = { code?: string; status?: number; message: string };

function isRefused(error: AuthFailure): boolean {
  return isAuthSessionMissingError(error) || TOKEN_REFUSED.has(error.code ?? '');
}

/** The failure in the form safeFailure() reads: the step, and the status or `time_limit`. */
function authFailure(error: AuthFailure): Error {
  return error.status
    ? new ServiceRefusal('auth.getClaims', error.status, error.code)
    : new Error(`auth.getClaims: ${error.message}`);
}

/** Whether the token's header and payload hold JSON objects; auth-js throws raw when not. */
function isReadable(token: string): boolean {
  try {
    return token
      .split('.')
      .slice(0, 2)
      .every((part) => {
        const bytes = Uint8Array.from(atob(part.replaceAll('-', '+').replaceAll('_', '/')), (c) =>
          c.charCodeAt(0),
        );
        const value: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
        return typeof value === 'object' && value !== null;
      });
  } catch {
    return false;
  }
}

/** Verifies an access token with Supabase Auth: its claims, or null when the token is refused. */
export function tokenVerifier(db: SupabaseClient): VerifyToken {
  return async (token: string): Promise<TokenClaims | null> => {
    const { data, error } = await db.auth.getClaims(token).catch((thrown: unknown) => {
      if (isReadable(token)) throw thrown;
      return { data: null, error: null };
    });
    if (error && !isRefused(error)) throw authFailure(error);
    if (!data?.claims?.sub) return null;
    const c = data.claims as Record<string, unknown>;
    return {
      sub: String(c.sub),
      sessionId: typeof c.session_id === 'string' ? c.session_id : null,
      isAnonymous: c.is_anonymous === true,
    };
  };
}
