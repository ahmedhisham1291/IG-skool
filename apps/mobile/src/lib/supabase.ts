// The one Supabase client of the phone app. Only src/lib and a feature's api/ may import it.
// It is null while EXPO_PUBLIC_SUPABASE_URL or the publishable key is missing: sign-in then
// answers "not_configured" and the rest of the app still runs.

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@ig-skool/shared';
import { AppState, Platform } from 'react-native';
import { env } from './env';
import { secureStorage } from './secureStorage';

export type AppSupabaseClient = SupabaseClient<Database>;

function makeClient(): AppSupabaseClient | null {
  if (!env.supabase) return null;
  const client = createClient<Database>(env.supabase.url, env.supabase.anonKey, {
    auth: {
      storage: secureStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: 'pkce',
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
