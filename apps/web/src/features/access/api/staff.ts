// The signed-in staff member, for server components and server actions. The proxy already
// guards every route; panel layouts call this again so a page never trusts the proxy alone.

import 'server-only';
import { cache } from 'react';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isStaffRole, type StaffRole } from '../model/routes';

export interface Staff {
  id: string;
  email: string;
  displayName: string;
  role: StaffRole;
}

/** The staff member with a strong (aal2) session, or null. Throws when the profile cannot be read. */
export const getCurrentStaff = cache(async (): Promise<Staff | null> => {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub || claims.aal !== 'aal2') return null;

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role, display_name, deactivated_at')
    .eq('id', claims.sub)
    .maybeSingle();
  if (error) throw error;
  if (!profile || profile.deactivated_at || !isStaffRole(profile.role)) return null;

  return {
    id: claims.sub,
    email: typeof claims.email === 'string' ? claims.email : '',
    displayName: profile.display_name ?? '',
    role: profile.role,
  };
});
