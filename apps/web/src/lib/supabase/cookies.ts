// Cookie settings for the Supabase session (CLAUDE.md, "Security rules"): httpOnly, secure and
// sameSite=lax. Because the session cookies are httpOnly, the browser never holds a token: every
// Supabase call of the web panel runs on the server (server components, server actions, proxy).

import type { CookieOptions } from '@supabase/ssr';

const secure = process.env.NODE_ENV === 'production';

export const authCookieOptions: CookieOptions = {
  httpOnly: true,
  secure,
  sameSite: 'lax',
  path: '/',
};

/** A cookie the server sets alongside the session (for example the idle timer). */
export interface PendingCookie {
  name: string;
  value: string;
  options: CookieOptions;
}
