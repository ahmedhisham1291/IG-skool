// The server Supabase client of the auth actions, or null while Supabase is not configured.
import 'server-only';

import { env } from '@/lib/env';
import { createSupabaseServerClient, type ServerSupabase } from '@/lib/supabase/server';

export async function authClient(): Promise<ServerSupabase | null> {
  if (!env.supabase) return null;
  return createSupabaseServerClient();
}
