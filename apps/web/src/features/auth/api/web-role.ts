// The role of a signed-in user if it may use the web: an active admin, editor, teacher or parent
// (docs/adr/0122). Every way in (password, emailed link, reset code, sign-up) asks this before
// going further; a kid or a deactivated account gets null and is signed out.
import 'server-only';

import { admittedRole, type WebRole } from '@/lib/access';
import type { ServerSupabase } from '@/lib/supabase/server';

export async function webRole(supabase: ServerSupabase, userId: string): Promise<WebRole | null> {
  const { data } = await supabase
    .from('profiles')
    .select('role, deactivated_at')
    .eq('id', userId)
    .maybeSingle();
  return data && !data.deactivated_at ? admittedRole(data.role) : null;
}
