// The Supabase client of a signed-in staff member with one of the given roles, for server
// queries and actions. RLS and the SQL functions refuse everyone else too; this check gives a
// clear answer and keeps the calls from being made at all.

import 'server-only';
import { AppError } from '@ig-skool/shared';

import { env } from '@/lib/env';
import { createSupabaseServerClient, type ServerSupabase } from '@/lib/supabase/server';
import type { StaffRole } from '../model/routes';
import { getCurrentStaff, type Staff } from './staff';

export async function staffClient(
  roles: readonly StaffRole[],
): Promise<{ staff: Staff; supabase: ServerSupabase }> {
  if (!env.supabase) throw new AppError('not_configured');
  const staff = await getCurrentStaff();
  if (!staff) throw new AppError('unauthenticated');
  if (!roles.includes(staff.role)) throw new AppError('forbidden');
  return { staff, supabase: await createSupabaseServerClient() };
}
