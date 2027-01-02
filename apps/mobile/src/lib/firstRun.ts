// A new install on an iPhone or iPad starts signed out (docs/adr/0095). The iOS keychain keeps an
// app's entries after the app is deleted, so without this a session (a parent's already past the
// second step), queued exams, saved answers and kept video progress came back after a reinstall.
// A marker file in the app's document directory is deleted with the app: when it is absent, the
// store writes it, reads it back, and only then removes what the app keeps about a person, before
// anything reads it. An unreadable or unwritable marker removes nothing. Android deletes an app's keystore
// entries with the app, so there the store is used as it is.

import { File, Paths } from 'expo-file-system';
import { keptKeys, readIndex, readOwnerIndex, readSavedIndex, sessionUserId } from './keptKeys';
import { logger } from './logger';
import type { KeyValueStore } from './secureStorage';

export interface InstallMarker {
  /** True when this install has run before; throws when that cannot be told. */
  present(): Promise<boolean>;
  write(): Promise<void>;
}

const MARKER_NAME = 'igskool.installed';

export const fileMarker: InstallMarker = {
  present: async () => {
    const exists: unknown = new File(Paths.document, MARKER_NAME).exists;
    if (typeof exists !== 'boolean') throw new Error('marker_unknown');
    return exists;
  },
  write: async () => {
    new File(Paths.document, MARKER_NAME).create({ overwrite: true });
  },
};

/** Removes the session and everything kept about a person; the device id and the device's own
 * flags (integrity warning shown, push offer) stay. */
export async function forgetKeptData(store: KeyValueStore, authKeys: string[]): Promise<void> {
  const [sessionKey] = authKeys;
  const userId = sessionKey ? sessionUserId(await store.getItem(sessionKey)) : null;
  const submits = readIndex(await store.getItem(keptKeys.examSubmitIndex));
  const answers = readSavedIndex(await store.getItem(keptKeys.examAnswersIndex));
  const owners = readOwnerIndex(await store.getItem(keptKeys.openPartsIndex));
  const keys = [
    ...authKeys,
    ...(userId ? [keptKeys.videoProgress(userId), keptKeys.openParts(userId)] : []),
    ...submits.map(keptKeys.examSubmit),
    keptKeys.examSubmitIndex,
    keptKeys.examSubmitOwners,
    ...answers.map((entry) => keptKeys.examAnswers(entry.id)),
    keptKeys.examAnswersIndex,
    ...owners.map(keptKeys.openParts),
    keptKeys.openPartsIndex,
    keptKeys.tours,
  ];
  for (const key of keys) await store.removeItem(key);
}

/**
 * On a first run the marker is written and read back before anything is removed, so a marker
 * that cannot be kept never signs anyone out at every start: then nothing is removed. A failed
 * removal after the marker exists is not tried again (at worst one install keeps old entries).
 */
export async function firstRunCheck(
  store: KeyValueStore,
  marker: InstallMarker,
  authKeys: string[],
): Promise<void> {
  try {
    if (await marker.present()) return;
  } catch {
    logger.error('install marker unreadable', { where: 'firstRun', reason: 'marker_unreadable' });
    return;
  }
  try {
    await marker.write();
    if ((await marker.present()) !== true) throw new Error('marker_not_written');
  } catch {
    logger.error('install marker not written', { where: 'firstRun', reason: 'marker_not_written' });
    return;
  }
  try {
    await forgetKeptData(store, authKeys);
  } catch {
    logger.error('first run cleanup failed', { where: 'firstRun', reason: 'cleanup_failed' });
  }
}

/** A store whose every operation waits for one check, run on the first operation. */
export function gatedStore(inner: KeyValueStore, check: () => Promise<void>): KeyValueStore {
  let ready: Promise<void> | null = null;
  const once = () => (ready ??= check().catch(() => undefined));
  return {
    getItem: async (key) => {
      await once();
      return inner.getItem(key);
    },
    setItem: async (key, value) => {
      await once();
      return inner.setItem(key, value);
    },
    removeItem: async (key) => {
      await once();
      return inner.removeItem(key);
    },
  };
}

/** The store of the app on this platform: on iOS behind the first-run check, elsewhere as is. */
export function storeForPlatform(
  os: string,
  inner: KeyValueStore,
  marker: InstallMarker,
  authKeys: string[],
): KeyValueStore {
  if (os !== 'ios') return inner;
  return gatedStore(inner, () => firstRunCheck(inner, marker, authKeys));
}
