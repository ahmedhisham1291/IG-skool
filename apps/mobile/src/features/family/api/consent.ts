// The guardian consent the parent reads before adding a child: the public `consent.guardian`
// setting, the one source of its words and version (docs/adr/0033). create-kid accepts only
// the version read here.
import {
  AppError,
  KID_CONSENT_RPC,
  SETTING_KEYS,
  guardianConsentSchema,
  kidConsentRow,
  type GuardianConsent,
  type KidConsent,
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

/** The consent kept for one of the parent's children; null when none is on record. */
export async function fetchKidConsent(kidId: string): Promise<KidConsent | null> {
  const result = await db().rpc(KID_CONSENT_RPC, { p_kid: kidId });
  return parseResult(z.array(kidConsentRow), result, 'kid consent')[0] ?? null;
}
