// Apple and Google through Supabase OAuth with PKCE in the system browser. The redirect comes
// back to the app's scheme; only that exact URL is accepted (deep links are validated).
import { AppError } from '@ig-skool/shared';
import * as WebBrowser from 'expo-web-browser';
import type { SignInProvider } from '@/lib/env';
import { client, unwrap } from './client';

export type OAuthProvider = SignInProvider;

export const OAUTH_REDIRECT = 'igskool://auth/callback';

/** The PKCE code from the redirect, or null when the URL is not ours or carries no code. */
export function codeFromRedirect(url: string): string | null {
  if (!url.startsWith(`${OAUTH_REDIRECT}?`) && url !== OAUTH_REDIRECT) return null;
  const query = url.slice(OAUTH_REDIRECT.length + 1);
  const code = new URLSearchParams(query).get('code');
  return code && /^[A-Za-z0-9-_.]{8,}$/.test(code) ? code : null;
}

/** Returns false when the person closed the browser. */
export async function signInWithProvider(provider: OAuthProvider): Promise<boolean> {
  const auth = client().auth;
  const data = unwrap(
    await auth.signInWithOAuth({
      provider,
      options: { redirectTo: OAUTH_REDIRECT, skipBrowserRedirect: true },
    }),
  );
  if (!data.url) throw new AppError('internal', 'no oauth url');
  const result = await WebBrowser.openAuthSessionAsync(data.url, OAUTH_REDIRECT);
  if (result.type !== 'success') return false;
  const code = codeFromRedirect(result.url);
  if (!code) throw new AppError('bad_request', 'oauth redirect without a code');
  unwrap(await auth.exchangeCodeForSession(code));
  return true;
}
