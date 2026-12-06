// A random id for this installation, kept in the keychain. It names the device to
// `register-session` (one signed-in device per kid) and carries nothing about the person.

import { randomUUID } from 'expo-crypto';
import { secureStorage, type KeyValueStore } from './secureStorage';

const KEY = 'igskool.device_id';

export async function getDeviceId(store: KeyValueStore = secureStorage): Promise<string> {
  const existing = await store.getItem(KEY);
  if (existing) return existing;
  const id = randomUUID();
  await store.setItem(KEY, id);
  return id;
}
