// The "next" parameter that brings a user back to the page they asked for after signing in.
// Only a path on this site is accepted, so the parameter can never send anyone elsewhere.

const ORIGIN = 'https://panel.invalid';

/** A safe same-site path with its query, or null. Sign-in pages are never a destination. */
export function safeNextPath(raw: unknown): string | null {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > 512) return null;
  let decoded: string;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return null;
  }
  // Check the value as given and once decoded, everywhere in it: a second "//", a backslash or
  // a CR/LF later in the value is refused just like one at the start.
  if (![raw, decoded].every(isPlainPath)) return null;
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

/** A path on this site: starts with one slash, no "//", backslash, control character or scheme. */
function isPlainPath(value: string): boolean {
  return (
    value.startsWith('/') &&
    !value.includes('//') &&
    !value.includes('\\') &&
    !/[\u0000-\u001f\u007f]/.test(value)
  );
}

/** `target` with `?next=` carrying where the user was going, when that is worth keeping. */
export function withNext(target: string, next: string | null): string {
  const safe = safeNextPath(next);
  if (!safe || safe === '/') return target;
  const joiner = target.includes('?') ? '&' : '?';
  return `${target}${joiner}next=${encodeURIComponent(safe)}`;
}
