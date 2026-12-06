import {
  AppError,
  isRole,
  readFeatureSwitches,
  type FeatureSwitches,
  type Role,
} from '@ig-skool/shared';
import { client } from './client';

export interface OwnProfile {
  id: string;
  role: Role;
  displayName: string | null;
  username: string | null;
}

/** The signed-in person's own profile row: readable even before the second step. */
export async function fetchOwnProfile(userId: string): Promise<OwnProfile> {
  const { data, error } = await client()
    .from('profiles')
    .select('id, role, display_name, username')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw new AppError('internal', 'profile read failed');
  if (!data || !isRole(data.role)) throw new AppError('not_found', 'profile missing');
  return {
    id: data.id,
    role: data.role,
    displayName: data.display_name,
    username: data.username,
  };
}

/** Feature switches from the public keys of app_settings. */
export async function fetchFeatureSwitches(): Promise<FeatureSwitches> {
  const { data, error } = await client()
    .from('app_settings')
    .select('key, value')
    .like('key', 'feature.%');
  if (error) throw new AppError('internal', 'settings read failed');
  return readFeatureSwitches(data ?? []);
}
