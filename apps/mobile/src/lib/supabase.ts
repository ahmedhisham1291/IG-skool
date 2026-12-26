// The one Supabase client of the phone app. Only src/lib and a feature's api/ may import it.
// It is null while EXPO_PUBLIC_SUPABASE_URL or the publishable key is missing: sign-in then
// answers "not_configured" and the rest of the app still runs.

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@ig-skool/shared';
import { AppState, Platform } from 'react-native';
import { refreshGate, signedInGuard } from './authRefresh';
import { env } from './env';
import { authStorageKey, sessionUserId } from './keptKeys';
import { secureStorage } from './secureStorage';
import { currentUserId } from './session';
import { timedFetch } from './timedFetch';

export type AppSupabaseClient = SupabaseClient<Database>;

export { authStorageKey };

function makeClient(): AppSupabaseClient | null {
  if (!env.supabase) return null;
  const { url, anonKey } = env.supabase;
  const client = createClient<Database>(url, anonKey, {
    auth: {
      storage: secureStorage,
      storageKey: authStorageKey(url),
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
    // A time limit on every request (docs/adr/0055); a refresh refused for load keeps the session
    // and nothing goes out as nobody while it waits (docs/adr/0077).
    global: {
      fetch: signedInGuard(refreshGate(timedFetch), {
        url,
        anonKey,
        signedIn: () => currentUserId() !== null,
      }),
    },
  });
  // Refresh tokens only while the app is in front (Supabase's guidance for React Native).
  if (Platform.OS !== 'web') {
    AppState.addEventListener('change', (state) => {
      if (state === 'active') client.auth.startAutoRefresh();
      else client.auth.stopAutoRefresh();
    });
  }
  return client;
}

export const supabase: AppSupabaseClient | null = makeClient();

/**
 * A client whose session lives in memory only and never becomes the app's own: the steps of a
 * password reset run on it, so that a refused password leaves the person where they are.
 */
export function oneTimeClient(): AppSupabaseClient | null {
  if (!env.supabase) return null;
  return createClient<Database>(env.supabase.url, env.supabase.anonKey, {
    auth: {
      storageKey: 'one-time',
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
    global: { fetch: timedFetch },
  });
}

/**
 * The user id of the session kept on this phone, read from storage without asking Auth. auth-js
 * answers "no session" while it cannot renew an expired access token (no connection, or Auth
 * refusing for load) although it keeps the session; the app then stays with that person and
 * waits, instead of showing the sign-in screen (docs/adr/0077). Null when nothing is kept.
 */
export async function keptSessionUserId(): Promise<string | null> {
  if (!env.supabase) return null;
  try {
    return sessionUserId(await secureStorage.getItem(authStorageKey(env.supabase.url)));
  } catch {
    return null;
  }
}
