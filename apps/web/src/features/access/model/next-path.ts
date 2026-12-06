// The "next" parameter that brings a user back to the page they asked for after signing in.
// Only a path on this site is accepted, so the parameter can never send anyone elsewhere.

const ORIGIN = 'https://panel.invalid';

/** A safe same-site path with its query, or null. Sign-in pages are never a destination. */
export function safeNextPath(raw: unknown): string | null {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > 512) return null;
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return null;
  // Control characters (tab, newline) can make browsers read a path as a host.
  if (/[\u0000-\u001f\u007f]/.test(raw)) return null;
  let url: URL;
  try {
    url = new URL(raw, ORIGIN);
  } catch {
    return null;
  }
  if (url.origin !== ORIGIN) return null;
  if (url.pathname === '/sign-in' || url.pathname.startsWith('/sign-in/')) return null;
  if (url.pathname.startsWith('/auth/')) return null;
  return `${url.pathname}${url.search}`;
}

/** `target` with `?next=` carrying where the user was going, when that is worth keeping. */
export function withNext(target: string, next: string | null): string {
  const safe = safeNextPath(next);
  if (!safe || safe === '/') return target;
  const joiner = target.includes('?') ? '&' : '?';
  return `${target}${joiner}next=${encodeURIComponent(safe)}`;
}
