// The role of a signed-in user if it may use the panel: an active admin, editor or teacher.
// Every way in (password, emailed link, reset code) asks this before going further.
import 'server-only';

import { isStaffRole, type StaffRole } from '@/lib/access';
import type { ServerSupabase } from '@/lib/supabase/server';

export async function staffRole(
  supabase: ServerSupabase,
  userId: string,
): Promise<StaffRole | null> {
  const { data } = await supabase
    .from('profiles')
    .select('role, deactivated_at')
    .eq('id', userId)
    .maybeSingle();
  if (!data || data.deactivated_at || !isStaffRole(data.role)) return null;
  return data.role;
}
