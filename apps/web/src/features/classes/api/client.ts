// The Supabase client for the class pages, for the roles that may use them. RLS and the
// progress functions refuse everyone else too; this check gives a clear answer early.

import 'server-only';
import { AppError, isFeatureOn, type FeatureName } from '@ig-skool/shared';

import { getCurrentStaff, type Staff, type StaffRole } from '@/features/access';
import { env } from '@/lib/env';
import { getFeatureSwitches } from '@/lib/feature-switches';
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

/** Teachers read their own classes; admins may read any. */
export const TEACHING_ROLES = ['teacher', 'admin'] as const satisfies readonly StaffRole[];
export const ADMIN_ROLES = ['admin'] as const satisfies readonly StaffRole[];

/** Whether a feature switch is on (a feature that is off shows no entry point). */
export async function featureOn(name: FeatureName): Promise<boolean> {
  const switches = await getFeatureSwitches(await createSupabaseServerClient());
  return isFeatureOn(switches, name);
}
