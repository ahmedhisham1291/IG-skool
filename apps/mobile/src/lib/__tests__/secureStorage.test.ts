import { chunkedStore, memoryRaw, safeKey } from '../secureStorage';
import { getDeviceId } from '../deviceId';

describe('chunkedStore', () => {
  it('splits a long value into chunks and joins it back', async () => {
    const raw = memoryRaw();
    const store = chunkedStore(raw, 10);
    const value = 'x'.repeat(25) + 'end';
    await store.setItem('sb-auth-token', value);
    expect(await raw.get('sb-auth-token.n')).toBe('3');
    expect(await store.getItem('sb-auth-token')).toBe(value);
  });

  it('removes every chunk, also when a shorter value replaces a longer one', async () => {
    const raw = memoryRaw();
    const store = chunkedStore(raw, 4);
    await store.setItem('k', 'abcdefghij');
    await store.setItem('k', 'ab');
    expect(await raw.get('k.2')).toBeNull();
    await store.removeItem('k');
    expect(await store.getItem('k')).toBeNull();
    expect(await raw.get('k.0')).toBeNull();
  });

  it('answers null for a missing or broken value', async () => {
    const raw = memoryRaw();
    const store = chunkedStore(raw, 4);
    expect(await store.getItem('nothing')).toBeNull();
    await store.setItem('k', 'abcdefgh');
    await raw.remove('k.1');
    expect(await store.getItem('k')).toBeNull();
  });

  // A raw store whose writes can be held back, as a slow keychain write would be.
  function slowRaw() {
    const raw = memoryRaw();
    let held: ((value: string) => boolean) | null = null;
    let gate = Promise.resolve();
    const slow = {
      ...raw,
      set: async (key: string, value: string) => {
        if (held?.(value)) await gate;
        await raw.set(key, value);
      },
    };
    const hold = (which: (value: string) => boolean) => {
      let open: () => void = () => undefined;
      gate = new Promise((resolve) => (open = resolve));
      held = which;
      return () => {
        held = null;
        open();
      };
    };
    return { raw: slow, hold };
  }
  const tick = () => new Promise((r) => setTimeout(r, 0));

  it('keeps the newer of two saves when the older one finishes last', async () => {
    const { raw, hold } = slowRaw();
    const store = chunkedStore(raw, 4);
    const release = hold((value) => value.startsWith('old') || value.startsWith('valu'));
    const older = store.setItem('k', 'old-value-1');
    const newer = store.setItem('k', 'new');
    await tick();
    release();
    await Promise.all([older, newer]);
    expect(await store.getItem('k')).toBe('new');
  });

  it('lets a reader between two saves find a value', async () => {
    const { raw, hold } = slowRaw();
    const store = chunkedStore(raw, 4);
    await store.setItem('k', 'first value');
    const release = hold(() => true);
    const saving = store.setItem('k', 'second value');
    await tick();
    const read = store.getItem('k');
    await tick();
    release();
    await saving;
    expect(['first value', 'second value']).toContain(await read);
  });

  it('writes a new value before it removes the parts it no longer needs', async () => {
    const raw = memoryRaw();
    const order: string[] = [];
    const store = chunkedStore(
      {
        get: raw.get,
        set: async (key, value) => {
          order.push(`set ${key}`);
          await raw.set(key, value);
        },
        remove: async (key) => {
          order.push(`remove ${key}`);
          await raw.remove(key);
        },
      },
      4,
    );
    await store.setItem('k', 'abcdefghij');
    order.splice(0);
    await store.setItem('k', 'abcd');
    expect(order).toEqual(['set k.0', 'set k.n', 'remove k.1', 'remove k.2']);
    expect(await store.getItem('k')).toBe('abcd');
  });

  it('makes keys SecureStore accepts', () => {
    expect(safeKey('sb-abc:auth/token')).toBe('sb-abc_auth_token');
  });
});

describe('getDeviceId', () => {
  it('makes one id per install and keeps it', async () => {
    const store = chunkedStore(memoryRaw());
    const first = await getDeviceId(store);
    expect(first).toMatch(/^[A-Za-z0-9._:-]{16,200}$/);
    expect(await getDeviceId(store)).toBe(first);
  });
});
