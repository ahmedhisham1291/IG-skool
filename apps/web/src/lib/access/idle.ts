// Sign-out after 30 idle minutes (CLAUDE.md, "Security rules"). The server keeps the time of the
// last request in an httpOnly cookie and refuses a session that has been quiet for too long; the
// page warns two minutes before and signs out on time even when no request is made.

export const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
export const IDLE_WARNING_MS = 2 * 60 * 1000;
/** The browser pings the server at most this often while the user is active. */
export const IDLE_PING_MS = 5 * 60 * 1000;

export const SEEN_COOKIE = 'igs_seen';
/** Small allowance for clocks that drift between servers. */
const CLOCK_SKEW_MS = 60 * 1000;

/**
 * Whether a session must end for being idle. A missing or unreadable value counts as idle:
 * every way of signing in sets the cookie, so a session without it is not one we started.
 */
export function isIdleExpired(seen: string | undefined, now: number): boolean {
  if (!seen || !/^\d{10,16}$/.test(seen)) return true;
  const at = Number(seen);
  if (at > now + CLOCK_SKEW_MS) return true;
  return now - at > IDLE_TIMEOUT_MS;
}

export function seenCookieValue(now: number): string {
  return String(Math.floor(now));
}

export const seenCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 60 * 60 * 24,
};
