// The guardian consent the parent reads before adding a child: the public `consent.guardian`
// setting, the one source of its words and version (docs/adr/0033). create-kid accepts only
// the version read here.
import {
  AppError,
  SETTING_KEYS,
  guardianConsentSchema,
  type GuardianConsent,
} from '@ig-skool/shared';
import { z } from 'zod';
import { db, parseResult } from '@/lib/db';

export async function fetchGuardianConsent(): Promise<GuardianConsent> {
  const result = await db()
    .from('app_settings')
    .select('value')
    .eq('key', SETTING_KEYS.guardianConsent)
    .maybeSingle();
  const row = parseResult(z.object({ value: guardianConsentSchema }).nullable(), result, 'consent');
  if (!row) throw new AppError('not_configured', 'no guardian consent text');
  return row.value;
}
