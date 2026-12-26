// The session of the content actions: an editor's or admin's Supabase client, or a refusal.
// Not a server action itself: only the actions in this folder call it.
import 'server-only';

import { isAppError } from '@ig-skool/shared';

import { getCurrentStaff } from '@/lib/access';
import { createSupabaseServerClient, type ServerSupabase } from '@/lib/supabase/server';
import { failed, type ContentFailure } from '../model/result';

type Session = { ok: true; supabase: ServerSupabase } | { ok: false; failure: ContentFailure };

async function sessionOf(allowed: readonly string[]): Promise<Session> {
  try {
    const staff = await getCurrentStaff();
    if (!staff || !allowed.includes(staff.role)) return failed('forbidden');
    return { ok: true, supabase: await createSupabaseServerClient() };
  } catch (error) {
    return failed(isAppError(error) ? error.code : 'internal');
  }
}

/** An editor's or admin's Supabase client, or a refusal. */
export const editorSession = () => sessionOf(['editor', 'admin']);

/** An admin's Supabase client, or a refusal. */
export const adminSession = () => sessionOf(['admin']);
