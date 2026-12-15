// The signed-in staff member, for server components and server actions. The proxy already
// guards every route; panel layouts call this again so a page never trusts the proxy alone.

import 'server-only';
import { AppError } from '@ig-skool/shared';
import { cache } from 'react';

import { refreshRefused } from '@/lib/supabase/client';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isStaffRole, type StaffRole } from './routes';

export interface Staff {
  id: string;
  email: string;
  displayName: string;
  role: StaffRole;
}

/**
 * The staff member with a strong session, or null. Throws when the profile cannot be read, and
 * when Auth refused to renew the session for load: the person is still signed in, so the page
 * shows its error state instead of the sign-in page (docs/adr/0086).
 */
export const getCurrentStaff = cache(async (): Promise<Staff | null> => {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub && refreshRefused(supabase)) {
    throw new AppError('internal', 'The session could not be renewed');
  }
  if (!claims?.sub) return null;

  // strong_session() decides (adr 0026); a weak session reads only its own profile anyway.
  const [access, profileRead] = await Promise.all([
    supabase.rpc('strong_session'),
    supabase
      .from('profiles')
      .select('role, display_name, deactivated_at')
      .eq('id', claims.sub)
      .maybeSingle(),
  ]);
  if (access.error) throw access.error;
  if (access.data !== true) return null;
  const { data: profile, error } = profileRead;
  if (error) throw error;
  if (!profile || profile.deactivated_at || !isStaffRole(profile.role)) return null;

  return {
    id: claims.sub,
    email: typeof claims.email === 'string' ? claims.email : '',
    displayName: profile.display_name ?? '',
    role: profile.role,
  };
});
