// Whether every lesson is open to everyone now (`app_settings.free_period`, docs/adr/0127), so
// that the panel can say when a choice about Pro has no effect yet. Access itself is decided in
// SQL. A failed read answers true, the state of the app until payments are switched on.

import 'server-only';
import { SETTING_KEYS } from '@ig-skool/shared';

import { logger } from './logger';
import type { ServerSupabase } from './supabase/server';

export async function freePeriodOn(supabase: ServerSupabase): Promise<boolean> {
  const { data, error } = await supabase
    .from('app_settings')
    .select('value')
    .eq('key', SETTING_KEYS.freePeriod)
    .maybeSingle();
  if (error) {
    logger.error('Could not read the free period', { reason: error.code });
    return true;
  }
  return data?.value !== false;
}
