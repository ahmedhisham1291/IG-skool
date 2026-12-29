import { createTokenKeeper, type TokenDeps } from '../model/tokenKeeper';

function deps(overrides: Partial<TokenDeps<string>> = {}) {
  let token = 'ExpoPushToken[first]';
  const calls: string[] = [];
  const value: TokenDeps<string> = {
    platform: 'ios',
    getToken: async () => token,
    register: async (t, platform) => {
      calls.push(`register ${t} ${platform}`);
    },
    unregister: async (t) => {
      calls.push(`unregister ${t}`);
    },
    hasSession: async () => true,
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
    await keeper.sync('a new system token');
    expect(keeper.current()).toBe('ExpoPushToken[second]');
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
    const second = keeper.sync();
    await new Promise((r) => setTimeout(r, 0));
    d.setToken('ExpoPushToken[second]');
    expect(order).toEqual(['start ExpoPushToken[first]']);
    release();
    await first;
    await new Promise((r) => setTimeout(r, 0));
    release();
    await second;
    expect(order).toEqual([
      'start ExpoPushToken[first]',
      'end ExpoPushToken[first]',
      'start ExpoPushToken[second]',
      'end ExpoPushToken[second]',
    ]);
  });

  it('waits for a registration still in flight before it removes the token', async () => {
    let finish: () => void = () => undefined;
    const d = deps();
    const register = d.value.register;
    d.value.register = (t, platform) =>
      new Promise<void>((resolve) => {
        finish = () => void register(t, platform).then(resolve);
      });
    const keeper = createTokenKeeper(d.value);
    const syncing = keeper.sync();
    await new Promise((r) => setTimeout(r, 0));
    const releasing = keeper.release();
    finish();
    await syncing;
    await releasing;
    expect(d.calls).toEqual([
      'register ExpoPushToken[first] ios',
      'unregister ExpoPushToken[first]',
    ]);
    expect(keeper.current()).toBeNull();
    d.value.register = register;
    await keeper.sync();
    expect(d.calls.at(-1)).toBe('register ExpoPushToken[first] ios');
  });

  it('removes the device token at sign-out even when this run registered nothing', async () => {
    const d = deps();
    const keeper = createTokenKeeper(d.value);
    await keeper.release();
    expect(d.calls).toEqual(['unregister ExpoPushToken[first]']);
  });

  it('signs out quietly when the device token cannot be read', async () => {
    const d = deps({
      getToken: async () => {
        throw new Error('no permission');
      },
    });
    const keeper = createTokenKeeper(d.value);
    await expect(keeper.release()).resolves.toBeUndefined();
    expect(d.calls).toEqual([]);
  });

  it('asks the server nothing when no session is left (the host stopping after a sign-out)', async () => {
    let session = true;
    const d = deps({ hasSession: async () => session });
    const keeper = createTokenKeeper(d.value);
    await keeper.sync();
    await keeper.release();
    session = false;
    await keeper.release();
    await keeper.sync();
    await keeper.release();
    expect(d.calls).toEqual([
      'register ExpoPushToken[first] ios',
      'unregister ExpoPushToken[first]',
      'register ExpoPushToken[first] ios',
    ]);
    expect(keeper.current()).toBeNull();
  });

  it('asks again at sign-out after a registration whose answer was lost', async () => {
    const d = deps();
    const keeper = createTokenKeeper(d.value);
    await keeper.sync();
    await keeper.release();
    const register = d.value.register;
    d.value.register = async (t, platform) => {
      await register(t, platform);
      throw new Error('answer lost');
    };
    await expect(keeper.sync()).rejects.toThrow('answer lost');
    await keeper.release();
    expect(d.calls).toEqual([
      'register ExpoPushToken[first] ios',
      'unregister ExpoPushToken[first]',
      'register ExpoPushToken[first] ios',
      'unregister ExpoPushToken[first]',
    ]);
  });

  it('removes a new token whose registration lands while the release waits', async () => {
    let land: () => void = () => undefined;
    const d = deps();
    const keeper = createTokenKeeper(d.value);
    await keeper.sync();
    const register = d.value.register;
    d.value.register = (t, platform) =>
      new Promise<void>((resolve) => {
        land = () => void register(t, platform).then(resolve);
      });
    d.setToken('ExpoPushToken[second]');
    const syncing = keeper.sync('a new system token');
    await new Promise((r) => setTimeout(r, 0));
    const releasing = keeper.release();
    land();
    await syncing;
    await releasing;
    expect(d.calls).toEqual([
      'register ExpoPushToken[first] ios',
      'register ExpoPushToken[second] ios',
      'unregister ExpoPushToken[second]',
    ]);
  });

  it("removes the next person's token after a removal that hung", async () => {
    const d = deps();
    const unregister = d.value.unregister;
    let hang = true;
    d.value.unregister = (t) => {
      if (!hang) return unregister(t);
      hang = false;
      d.calls.push(`unregister ${t} (no answer)`);
      return new Promise<void>(() => undefined);
    };
    const keeper = createTokenKeeper(d.value);
    await keeper.sync();
    void keeper.release();
    await new Promise((r) => setTimeout(r, 0));
    await keeper.sync();
    await keeper.release();
    expect(d.calls).toEqual([
      'register ExpoPushToken[first] ios',
      'unregister ExpoPushToken[first] (no answer)',
      'register ExpoPushToken[first] ios',
      'unregister ExpoPushToken[first]',
    ]);
  });

  it('asks again after a removal that failed', async () => {
    let fail = true;
    const d = deps();
    const unregister = d.value.unregister;
    d.value.unregister = async (t) => {
      if (fail) throw new Error('offline');
      await unregister(t);
    };
    const keeper = createTokenKeeper(d.value);
    await keeper.sync();
    await expect(keeper.release()).rejects.toThrow('offline');
    fail = false;
    await keeper.release();
    expect(d.calls).toEqual([
      'register ExpoPushToken[first] ios',
      'unregister ExpoPushToken[first]',
    ]);
  });
});
