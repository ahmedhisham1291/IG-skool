// The Supabase client of a signed-in parent, for the server queries and actions of the parent
// area. RLS and the SQL functions decide which rows exist for them; this check gives everyone
// else a clear answer before a call is made (the parent's twin of staff-client.ts).

import 'server-only';
import { AppError } from '@ig-skool/shared';

import { getCurrentParent, type Parent } from '@/lib/access';
import { env } from '@/lib/env';
import { createSupabaseServerClient, type ServerSupabase } from '@/lib/supabase/server';

export interface ParentClient {
  parent: Parent;
  supabase: ServerSupabase;
}

export async function parentClient(): Promise<ParentClient> {
  if (!env.supabase) throw new AppError('not_configured');
  const parent = await getCurrentParent();
  if (!parent) throw new AppError('unauthenticated');
  return { parent, supabase: await createSupabaseServerClient() };
}
