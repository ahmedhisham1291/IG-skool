// The feature switches (`app_settings` keys `feature.<name>`) for server code. The public keys
// are readable before the second step, so sign-in pages can use them.

import 'server-only';
import {
  FEATURE_DEFAULTS,
  isFeatureOn,
  readFeatureSwitches,
  type FeatureName,
  type FeatureSwitches,
} from '@ig-skool/shared';

import { logger } from './logger';
import { createSupabaseServerClient, type ServerSupabase } from './supabase/server';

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

/** Every switch, for a server component such as the panel's layout. */
export async function currentFeatureSwitches(): Promise<FeatureSwitches> {
  return getFeatureSwitches(await createSupabaseServerClient());
}

/** Whether one switch is on, for a page that hides its entry point when it is off. */
export async function featureOn(name: FeatureName): Promise<boolean> {
  return isFeatureOn(await currentFeatureSwitches(), name);
}
