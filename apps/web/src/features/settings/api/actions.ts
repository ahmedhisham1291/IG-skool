'use server';

// Saves the settings page. Admins only: RLS refuses everyone else, check_app_setting() checks
// each value, and a trigger writes every change to audit_log.

import { adminSettingsSchema, consentNeedsNewVersion, type AdminSettings } from '@ig-skool/shared';
import { revalidatePath } from 'next/cache';

import { staffClient } from '@/features/access';
import { failWith, succeed, type ActionResult } from '@/lib/action-result';
import { dbError } from '@/lib/db-errors';
import { getSettings } from './queries';
import { rowsFromSettings } from './rows';

export async function saveSettings(input: AdminSettings): Promise<ActionResult<AdminSettings>> {
  const parsed = adminSettingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: 'bad_request' };
  try {
    const { supabase } = await staffClient(['admin']);
    const current = await getSettings();
    if (consentNeedsNewVersion(current.guardian_consent, parsed.data.guardian_consent)) {
      return { ok: false, code: 'bad_request' };
    }
    const before = new Map(rowsFromSettings(current).map((r) => [r.key, JSON.stringify(r.value)]));
    const changed = rowsFromSettings(parsed.data).filter(
      (row) => before.get(row.key) !== JSON.stringify(row.value),
    );
    if (changed.length > 0) {
      const { error } = await supabase.from('app_settings').upsert(changed, { onConflict: 'key' });
      if (error) throw dbError('settings: save', error);
    }
    revalidatePath('/admin/settings');
    return succeed(parsed.data);
  } catch (error) {
    return failWith(error, 'settings: save');
  }
}
