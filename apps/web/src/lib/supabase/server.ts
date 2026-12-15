// The Supabase client for server components, server actions and route handlers.
// Create one per request; never share it.

import 'server-only';
import { AppError } from '@ig-skool/shared';
import { cookies } from 'next/headers';

import { env } from '@/lib/env';
import { createPanelClient, type PanelSupabase } from './client';

export type ServerSupabase = PanelSupabase;

export async function createSupabaseServerClient(): Promise<ServerSupabase> {
  if (!env.supabase) throw new AppError('not_configured', 'Supabase is not configured');
  const store = await cookies();
  return createPanelClient(env.supabase.url, env.supabase.anonKey, {
    getAll: () => store.getAll(),
    setAll(list) {
      // Server components cannot write cookies; the proxy refreshes the session for them.
      // Server actions and route handlers can, and do.
      try {
        for (const { name, value, options } of list) store.set(name, value, options);
      } catch {
        // Called from a server component: ignore.
      }
    },
  });
}
