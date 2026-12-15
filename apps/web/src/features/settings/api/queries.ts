// The settings page reads app_settings with the admin's session (RLS: admins read every key).

import 'server-only';
import type { AdminSettings } from '@ig-skool/shared';

import { staffClient } from '@/lib/data/staff-client';
import { fromDbError } from '@/lib/results';
import { SETTINGS_PAGE_KEYS, settingsFromRows } from './rows';

export async function getSettings(): Promise<AdminSettings> {
  const { supabase } = await staffClient(['admin']);
  const { data, error } = await supabase
    .from('app_settings')
    .select('key, value')
    .in('key', SETTINGS_PAGE_KEYS);
  if (error) throw fromDbError('settings: read', error);
  return settingsFromRows(data);
}
