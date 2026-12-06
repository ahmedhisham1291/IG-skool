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
