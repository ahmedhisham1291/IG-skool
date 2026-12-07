// A warning on rooted or jailbroken phones (W20): there, other apps can read the keychain and the
// app's memory, so the session and the screen protections are weaker. The check is a heuristic
// (expo-device says so) and the warning does not block anyone; it is shown once per install.

import * as Device from 'expo-device';
import { useEffect } from 'react';
import { Alert, Platform } from 'react-native';
import { strings } from '@/strings';
import { logger } from './logger';
import { secureStorage, type KeyValueStore } from './secureStorage';

const WARNED_KEY = 'igskool.integrity_warned';

/** True when the warning should be shown now. Never throws: a failed check warns nobody. */
export async function shouldWarnAboutDevice(
  isRooted: () => Promise<boolean>,
  store: KeyValueStore,
): Promise<boolean> {
  try {
    if (await store.getItem(WARNED_KEY)) return false;
    if (!(await isRooted())) return false;
    await store.setItem(WARNED_KEY, '1');
    return true;
  } catch {
    logger.error('Device integrity check failed', { where: 'deviceIntegrity' });
    return false;
  }
}

export function useDeviceIntegrityWarning(): void {
  useEffect(() => {
    if (Platform.OS !== 'ios' && Platform.OS !== 'android') return;
    void shouldWarnAboutDevice(Device.isRootedExperimentalAsync, secureStorage).then((warn) => {
      if (warn)
        Alert.alert(strings.integrity.title, strings.integrity.body, [
          { text: strings.integrity.ok },
        ]);
    });
  }, []);
}
