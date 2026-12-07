import { shouldWarnAboutDevice } from '../deviceIntegrity';
import type { KeyValueStore } from '../secureStorage';

function memoryStore(): KeyValueStore {
  const map = new Map<string, string>();
  return {
    getItem: (k) => Promise.resolve(map.get(k) ?? null),
    setItem: (k, v) => {
      map.set(k, v);
      return Promise.resolve();
    },
    removeItem: (k) => {
      map.delete(k);
      return Promise.resolve();
    },
  };
}

describe('shouldWarnAboutDevice', () => {
  it('warns once on a rooted or jailbroken phone', async () => {
    const store = memoryStore();
    expect(await shouldWarnAboutDevice(() => Promise.resolve(true), store)).toBe(true);
    expect(await shouldWarnAboutDevice(() => Promise.resolve(true), store)).toBe(false);
  });

  it('stays quiet on a normal phone and when the check fails', async () => {
    expect(await shouldWarnAboutDevice(() => Promise.resolve(false), memoryStore())).toBe(false);
    expect(await shouldWarnAboutDevice(() => Promise.reject(new Error('x')), memoryStore())).toBe(
      false,
    );
  });
});
