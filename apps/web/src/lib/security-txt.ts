// The text of /.well-known/security.txt (RFC 9116) and of /robots.txt. Both are public by
// name: they say where to report a flaw and which pages a search engine may read, nothing else.
// The reporting rules themselves live once, in SECURITY.md.

/** Where a researcher writes; the same address as SECURITY.md and the support page. */
export const SECURITY_CONTACT = 'mailto:support@ig-skool.com?subject=Security';
export const SECURITY_POLICY_URL =
  'https://github.com/ahmedhisham1291/ig-skool/blob/main/SECURITY.md';

const DAY_MS = 24 * 60 * 60 * 1000;
/** RFC 9116 asks for an expiry of less than a year; the file is made on request, so it never lapses. */
const VALID_DAYS = 180;

export function securityTxt(now: Date): string {
  const expires = new Date(Math.floor(now.getTime() / DAY_MS) * DAY_MS + VALID_DAYS * DAY_MS);
  return [
    `Contact: ${SECURITY_CONTACT}`,
    `Expires: ${expires.toISOString()}`,
    'Preferred-Languages: en, ar',
    `Policy: ${SECURITY_POLICY_URL}`,
    '',
  ].join('\n');
}

/** The four public pages while the web is open to parents (docs/adr/0122); nothing otherwise. */
export const PUBLIC_PAGES = ['/$', '/privacy$', '/terms$', '/support$'] as const;

export function robotsRules(parentWeb: boolean): {
  userAgent: string;
  allow?: string[];
  disallow: string;
} {
  return parentWeb
    ? { userAgent: '*', allow: [...PUBLIC_PAGES], disallow: '/' }
    : { userAgent: '*', disallow: '/' };
}
