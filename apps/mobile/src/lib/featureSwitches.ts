// Feature switches (`feature.<name>` keys of app_settings) for the phone, read once per signed-in
// person and kept 10 minutes. A feature that is off shows no entry point. Infrastructure in
// src/lib (W37), so features read switches without importing the auth feature.
import {
  AppError,
  FEATURE_DEFAULTS,
  isFeatureOn,
  readFeatureSwitches,
  type FeatureName,
  type FeatureSwitches,
} from '@ig-skool/shared';
import { useQuery } from '@tanstack/react-query';
import { useCurrentUserId } from './session';
import { supabase } from './supabase';

/** Under the person's auth keys, so that a sign-out clears it with the rest of their data. */
export const featureSwitchesKey = (userId: string) => ['auth', userId, 'switches'] as const;

/** Feature switches from the public keys of app_settings. */
export async function fetchFeatureSwitches(): Promise<FeatureSwitches> {
  if (!supabase) throw new AppError('not_configured', 'supabase is not configured');
  const { data, error } = await supabase
    .from('app_settings')
    .select('key, value')
    .like('key', 'feature.%');
  if (error) throw new AppError('internal', 'settings read failed');
  return readFeatureSwitches(data ?? []);
}

export function featureSwitchesQuery(userId: string, enabled: boolean) {
  return {
    queryKey: featureSwitchesKey(userId),
    queryFn: fetchFeatureSwitches,
    enabled,
    staleTime: 10 * 60_000,
    retry: false,
  } as const;
}

/**
 * Whether a feature switch is on by a successful read: false until the switches have been read
 * and while the read fails. For a feature that must not start on the default (push tokens).
 */
export function useFeatureConfirmed(name: FeatureName): boolean {
  const userId = useCurrentUserId() ?? '';
  const switches = useQuery(featureSwitchesQuery(userId, userId !== ''));
  return switches.data !== undefined && isFeatureOn(switches.data, name);
}

/** Whether a feature switch is on; the default until read. */
export function useFeature(name: FeatureName): boolean {
  const userId = useCurrentUserId() ?? '';
  const switches = useQuery(featureSwitchesQuery(userId, userId !== ''));
  return isFeatureOn(switches.data ?? FEATURE_DEFAULTS, name);
}
