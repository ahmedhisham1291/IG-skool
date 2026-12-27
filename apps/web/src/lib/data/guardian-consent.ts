// The guardian consent text a new child needs, for the parent area and the admin's People pages.

import 'server-only';
import { SETTING_KEYS, guardianConsentSchema, type GuardianConsent } from '@ig-skool/shared';

import { fromDbError } from '@/lib/results';
import type { ServerSupabase } from '@/lib/supabase/server';

/** The published text with its version, or null when none is published. */
export async function readGuardianConsent(
  supabase: ServerSupabase,
): Promise<GuardianConsent | null> {
  const { data, error } = await supabase
    .from('app_settings')
    .select('value')
    .eq('key', SETTING_KEYS.guardianConsent)
    .maybeSingle();
  if (error) throw fromDbError('guardian consent', error);
  return guardianConsentSchema.safeParse(data?.value).data ?? null;
}
