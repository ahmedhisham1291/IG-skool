// The role of a signed-in user if it may use the web: an active admin, editor, teacher or parent
// (docs/adr/0122). Every way in (password, emailed link, reset code, sign-up) asks this before
// going further; a kid or a deactivated account gets null and is signed out. A profile that could
// not be read is not a refusal: the answer is a failure, and the caller signs nobody out for it.
import 'server-only';

import { AppError } from '@ig-skool/shared';

import { admittedRole, type WebRole } from '@/lib/access';
import { fromDbError } from '@/lib/results';
import type { ServerSupabase } from '@/lib/supabase/server';
import type { AuthResult } from '../model/failures';
import { failedCall } from './failure-from';

/**
 * `goOn`: where the person goes on after a failed read. The code, link or password is already
 * accepted and may work only once, and the route guard asks for the role again on every page.
 */
export async function webRole(
  supabase: ServerSupabase,
  userId: string,
  goOn: string,
): Promise<AuthResult<WebRole | null>> {
  const { data, error } = await supabase
    .from('profiles')
    .select('role, deactivated_at')
    .eq('id', userId)
    .maybeSingle();
  if (error) {
    const { message } = fromDbError('auth.web_role', error);
    return { ...failedCall(new AppError('unavailable', message)), goOn };
  }
  return { ok: true, data: data && !data.deactivated_at ? admittedRole(data.role) : null };
}
