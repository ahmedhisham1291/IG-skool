// Session storage in the iOS keychain and the Android keystore (CLAUDE.md, "Security rules").
// SecureStore keeps values under about 2 KB, and a Supabase session is larger, so a value is
// split into chunks under one key prefix. The web build (gallery and screenshots only) keeps the
// session in memory: nothing is written to the browser's storage.

import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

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

  async function removeItem(key: string) {
    const count = Number((await raw.get(countKey(key))) ?? '0');
    await Promise.all(Array.from({ length: count }, (_, i) => raw.remove(partKey(key, i))));
    await raw.remove(countKey(key));
  }

  return {
    async getItem(key) {
      const countText = await raw.get(countKey(key));
      if (countText === null) return null;
      const count = Number(countText);
      const parts = await Promise.all(
        Array.from({ length: count }, (_, i) => raw.get(partKey(key, i))),
      );
      if (parts.some((part) => part === null)) return null;
      return parts.join('');
    },
    async setItem(key, value) {
      await removeItem(key);
      const parts: string[] = [];
      for (let i = 0; i < value.length; i += chunkSize) parts.push(value.slice(i, i + chunkSize));
      await Promise.all(parts.map((part, i) => raw.set(partKey(key, i), part)));
      await raw.set(countKey(key), String(parts.length));
    },
    removeItem,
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

export const secureStorage: KeyValueStore = chunkedStore(isNative ? secureRaw : memoryRaw());
