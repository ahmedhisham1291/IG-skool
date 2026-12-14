// The one Supabase client of the phone app. Only src/lib and a feature's api/ may import it.
// It is null while EXPO_PUBLIC_SUPABASE_URL or the publishable key is missing: sign-in then
// answers "not_configured" and the rest of the app still runs.

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@ig-skool/shared';
import { AppState, Platform } from 'react-native';
import { refreshGate, signedInGuard } from './authRefresh';
import { env } from './env';
import { secureStorage } from './secureStorage';
import { currentUserId } from './session';
import { timedFetch } from './timedFetch';

export type AppSupabaseClient = SupabaseClient<Database>;

/**
 * Where the session is kept: the key supabase-js would choose itself, written out so that
 * `keptSessionUserId` reads the same entry (a different key would sign everyone out).
 */
export function authStorageKey(url: string): string {
  return `sb-${new URL(url).hostname.split('.')[0]}-auth-token`;
}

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
 * The user id of the session kept on this phone, read from storage without asking Auth. auth-js
 * answers "no session" while it cannot renew an expired access token (no connection, or Auth
 * refusing for load) although it keeps the session; the app then stays with that person and
 * waits, instead of showing the sign-in screen (docs/adr/0077). Null when nothing is kept.
 */
export async function keptSessionUserId(): Promise<string | null> {
  if (!env.supabase) return null;
  try {
    const raw = await secureStorage.getItem(authStorageKey(env.supabase.url));
    const kept: unknown = raw ? JSON.parse(raw) : null;
    if (typeof kept !== 'object' || kept === null || !('refresh_token' in kept)) return null;
    const user = 'user' in kept ? kept.user : null;
    const id = typeof user === 'object' && user !== null && 'id' in user ? user.id : null;
    return typeof id === 'string' && id !== '' ? id : null;
  } catch {
    return null;
  }
}
