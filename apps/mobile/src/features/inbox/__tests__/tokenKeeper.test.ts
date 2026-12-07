import { createTokenKeeper, type TokenDeps } from '../model/tokenKeeper';

function deps(overrides: Partial<TokenDeps> = {}) {
  let token = 'ExpoPushToken[first]';
  const calls: string[] = [];
  const value: TokenDeps = {
    platform: 'ios',
    getToken: async () => token,
    register: async (t, platform) => {
      calls.push(`register ${t} ${platform}`);
    },
    unregister: async (t) => {
      calls.push(`unregister ${t}`);
    },
    ...overrides,
  };
  return { value, calls, setToken: (next: string) => (token = next) };
}

describe('push token keeper', () => {
  it('registers once per run, again when the token changes, and removes it at sign-out', async () => {
    const d = deps();
    const keeper = createTokenKeeper(d.value);
    await keeper.sync();
    await keeper.sync();
    expect(d.calls).toEqual(['register ExpoPushToken[first] ios']);
    d.setToken('ExpoPushToken[second]');
    await keeper.sync({ force: true });
    expect(keeper.current()).toBe('ExpoPushToken[second]');
    await keeper.release();
    await keeper.release();
    expect(d.calls).toEqual([
      'register ExpoPushToken[first] ios',
      'register ExpoPushToken[second] ios',
      'unregister ExpoPushToken[second]',
    ]);
    expect(keeper.current()).toBeNull();
  });

  it('does nothing without push on the device', async () => {
    const d = deps({ platform: null });
    const keeper = createTokenKeeper(d.value);
    await keeper.sync();
    await keeper.release();
    expect(d.calls).toEqual([]);
  });

  it('keeps no token when registering fails, and tries again next time', async () => {
    let fail = true;
    const d = deps({
      register: async () => {
        if (fail) throw new Error('offline');
      },
    });
    const keeper = createTokenKeeper(d.value);
    await expect(keeper.sync()).rejects.toThrow('offline');
    expect(keeper.current()).toBeNull();
    fail = false;
    await keeper.sync();
    expect(keeper.current()).toBe('ExpoPushToken[first]');
  });

  it('runs one registration at a time', async () => {
    const order: string[] = [];
    let release: () => void = () => undefined;
    const d = deps({
      register: (t) =>
        new Promise<void>((resolve) => {
          order.push(`start ${t}`);
          release = () => {
            order.push(`end ${t}`);
            resolve();
          };
        }),
    });
    const keeper = createTokenKeeper(d.value);
    const first = keeper.sync();
    const second = keeper.sync({ force: true });
    await new Promise((r) => setTimeout(r, 0));
    expect(order).toEqual(['start ExpoPushToken[first]']);
    release();
    await first;
    await new Promise((r) => setTimeout(r, 0));
    release();
    await second;
    expect(order).toEqual([
      'start ExpoPushToken[first]',
      'end ExpoPushToken[first]',
      'start ExpoPushToken[first]',
      'end ExpoPushToken[first]',
    ]);
  });
});
