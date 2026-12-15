// Session storage in the iOS keychain and the Android keystore (CLAUDE.md, "Security rules").
// SecureStore keeps values under about 2 KB, and a Supabase session is larger, so a value is
// split into chunks under one key prefix. The web build (gallery and screenshots only) keeps the
// session in memory: nothing is written to the browser's storage.
// The operations of one key run one after another, so two saves never mix their parts and the
// last one called is the one kept; a save writes its parts and count before it removes the parts
// it no longer needs, so the old value stays readable until the new one is in (docs/adr/0054).

import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { env } from './env';
import { fileMarker, storeForPlatform } from './firstRun';
import { authKeys } from './keptKeys';

export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

/** The low-level store the chunking runs on; replaced in tests. */
export interface RawStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

export const CHUNK_SIZE = 1800;

/** SecureStore keys may hold letters, digits, ".", "-" and "_" only. */
export function safeKey(key: string): string {
  return key.replace(/[^A-Za-z0-9._-]/g, '_');
}

export function chunkedStore(raw: RawStore, chunkSize = CHUNK_SIZE): KeyValueStore {
  const countKey = (key: string) => `${safeKey(key)}.n`;
  const partKey = (key: string, i: number) => `${safeKey(key)}.${i}`;

  // The pending work of each key; a failed operation does not stop the next one.
  const queues = new Map<string, Promise<unknown>>();
  function serial<T>(key: string, work: () => Promise<T>): Promise<T> {
    const id = safeKey(key);
    const next = (queues.get(id) ?? Promise.resolve()).then(work, work);
    const settled = next.catch(() => undefined);
    queues.set(id, settled);
    void settled.then(() => {
      if (queues.get(id) === settled) queues.delete(id);
    });
    return next;
  }

  const readCount = async (key: string) => Number((await raw.get(countKey(key))) ?? '0');
  const removeParts = (key: string, from: number, to: number) =>
    Promise.all(
      Array.from({ length: Math.max(0, to - from) }, (_, i) => raw.remove(partKey(key, from + i))),
    );

  return {
    getItem: (key) =>
      serial(key, async () => {
        const countText = await raw.get(countKey(key));
        if (countText === null) return null;
        const count = Number(countText);
        const parts = await Promise.all(
          Array.from({ length: count }, (_, i) => raw.get(partKey(key, i))),
        );
        if (parts.some((part) => part === null)) return null;
        return parts.join('');
      }),
    setItem: (key, value) =>
      serial(key, async () => {
        const oldCount = await readCount(key);
        const parts: string[] = [];
        for (let i = 0; i < value.length; i += chunkSize) parts.push(value.slice(i, i + chunkSize));
        await Promise.all(parts.map((part, i) => raw.set(partKey(key, i), part)));
        await raw.set(countKey(key), String(parts.length));
        await removeParts(key, parts.length, oldCount);
      }),
    removeItem: (key) =>
      serial(key, async () => {
        await removeParts(key, 0, await readCount(key));
        await raw.remove(countKey(key));
      }),
  };
}

const secureRaw: RawStore = {
  get: (key) => SecureStore.getItemAsync(key),
  set: (key, value) =>
    SecureStore.setItemAsync(key, value, {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    }),
  remove: (key) => SecureStore.deleteItemAsync(key),
};

export function memoryRaw(): RawStore {
  const map = new Map<string, string>();
  return {
    get: async (key) => map.get(key) ?? null,
    set: async (key, value) => {
      map.set(key, value);
    },
    remove: async (key) => {
      map.delete(key);
    },
  };
}

const isNative = Platform.OS === 'ios' || Platform.OS === 'android';

// On an iPhone every operation first waits for the first-run check of a new install (firstRun.ts).
export const secureStorage: KeyValueStore = storeForPlatform(
  Platform.OS,
  chunkedStore(isNative ? secureRaw : memoryRaw()),
  fileMarker,
  env.supabase ? authKeys(env.supabase.url) : [],
);
