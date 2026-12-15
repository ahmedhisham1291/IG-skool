'use server';

// Saves the settings page, feature switches included. Admins only: staffClient refuses everyone
// else, so does RLS, check_app_setting() checks each value, and a trigger writes every change to
// audit_log. An unknown switch fails the strict schema. The page sends what it loaded with what it
// wants, and only the keys it changed are written (docs/adr/0093).

import { adminSettingsSchema, consentNeedsNewVersion, type AdminSettings } from '@ig-skool/shared';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { staffClient } from '@/lib/data/staff-client';
import { failureOf, fromDbError, ok, type ActionResult } from '@/lib/results';
import type { SettingsSave } from '../model/types';
import { getSettings } from './queries';
import { planSave } from './rows';

const saveSchema = z.strictObject({ loaded: adminSettingsSchema, wanted: adminSettingsSchema });

/**
 * `conflict`: a key this page changed was changed by someone else since it loaded. `bad_request`:
 * new consent words without a new version, or a version already published with other words.
 */
export async function saveSettings(input: SettingsSave): Promise<ActionResult<AdminSettings>> {
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: 'bad_request' };
  const { loaded, wanted } = parsed.data;
  try {
    const { supabase } = await staffClient(['admin']);
    const current = await getSettings();
    const plan = planSave(loaded, wanted, current);
    if (plan.stale) return { ok: false, code: 'conflict' };
    if (consentNeedsNewVersion(current.guardian_consent, plan.result.guardian_consent)) {
      return { ok: false, code: 'bad_request' };
    }
    if (plan.rows.length > 0) {
      const { error } = await supabase
        .from('app_settings')
        .upsert(plan.rows, { onConflict: 'key' });
      // The consent trigger keeps every published version with its words (consent_texts).
      if (error?.code === '23505') return { ok: false, code: 'bad_request' };
      if (error) throw fromDbError('settings: save', error);
    }
    revalidatePath('/admin/settings');
    return ok(plan.result);
  } catch (error) {
    return failureOf(error);
  }
}
