// The feature switches (`app_settings` keys `feature.<name>`) for server code. The public keys
// are readable before the second step, so sign-in pages can use them.

import 'server-only';
import { readFeatureSwitches, type FeatureSwitches, FEATURE_DEFAULTS } from '@ig-skool/shared';

import { logger } from './logger';
import type { ServerSupabase } from './supabase/server';

export async function getFeatureSwitches(supabase: ServerSupabase): Promise<FeatureSwitches> {
  const { data, error } = await supabase
    .from('app_settings')
    .select('key, value')
    .like('key', 'feature.%');
  if (error) {
    logger.error('Could not read the feature switches', { reason: error.code });
    return { ...FEATURE_DEFAULTS };
  }
  return readFeatureSwitches(data ?? []);
}
