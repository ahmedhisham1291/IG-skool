// The session of the content actions: an editor's or admin's Supabase client, or a refusal.
// Not a server action itself: only the actions in this folder call it.
import 'server-only';

import { isAppError } from '@ig-skool/shared';

import { getCurrentStaff } from '@/features/access';
import { createSupabaseServerClient, type ServerSupabase } from '@/lib/supabase/server';
import { failed, type ContentFailure } from '../model/result';

type Session = { ok: true; supabase: ServerSupabase } | { ok: false; failure: ContentFailure };

/** An editor's or admin's Supabase client, or a refusal. */
export async function editorSession(): Promise<Session> {
  try {
    const staff = await getCurrentStaff();
    if (!staff || (staff.role !== 'editor' && staff.role !== 'admin')) return failed('forbidden');
    return { ok: true, supabase: await createSupabaseServerClient() };
  } catch (error) {
    return failed(isAppError(error) ? error.code : 'internal');
  }
}
