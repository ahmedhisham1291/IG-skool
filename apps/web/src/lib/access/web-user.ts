// The signed-in person of the web (staff or parent), for server components and server actions.
// The proxy already guards every route; layouts, queries and actions ask again through
// getCurrentStaff() or getCurrentParent(), so a page never trusts the proxy alone. Nothing else
// calls this: a role is always chosen by one of those two.

import 'server-only';
import { AppError } from '@ig-skool/shared';
import { cache } from 'react';

import { refreshRefusal } from '@/lib/supabase/client';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { admittedRole } from './admitted';
import type { WebRole } from './routes';

export interface WebUser<R extends WebRole = WebRole> {
  id: string;
  email: string;
  displayName: string;
  role: R;
}

/**
 * The person with a strong session and a role that may use the web, or null. Throws when the
 * profile cannot be read, and when Auth refused to renew the session for load: the person is
 * still signed in, so the page shows its error state instead of the sign-in page
 * (docs/adr/0086).
 */
export const getCurrentWebUser = cache(async (): Promise<WebUser | null> => {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub && refreshRefusal(supabase)) {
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
  const role = profile && !profile.deactivated_at ? admittedRole(profile.role) : null;
  if (!profile || !role) return null;

  return {
    id: claims.sub,
    email: typeof claims.email === 'string' ? claims.email : '',
    displayName: profile.display_name ?? '',
    role,
  };
});
