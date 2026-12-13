// The Supabase client of a signed-in staff member with one of the given roles, for server
// queries and actions in a feature's api/ folder. RLS and the SQL functions refuse everyone else
// too; this check gives a clear answer and keeps the calls from being made at all. The one copy
// (W37): src/lib/data is data access, which ESLint allows only in src/lib and a feature's api/.

import 'server-only';
import { AppError } from '@ig-skool/shared';

import { getCurrentStaff, type Staff, type StaffRole } from '@/lib/access';
import { env } from '@/lib/env';
import { createSupabaseServerClient, type ServerSupabase } from '@/lib/supabase/server';

export interface StaffClient {
  staff: Staff;
  supabase: ServerSupabase;
}

export async function staffClient(roles: readonly StaffRole[]): Promise<StaffClient> {
  if (!env.supabase) throw new AppError('not_configured');
  const staff = await getCurrentStaff();
  if (!staff) throw new AppError('unauthenticated');
  if (!roles.includes(staff.role)) throw new AppError('forbidden');
  return { staff, supabase: await createSupabaseServerClient() };
}
