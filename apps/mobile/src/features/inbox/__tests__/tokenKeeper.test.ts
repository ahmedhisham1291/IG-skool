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

  it('asks the server once: a second release with nothing registered since does nothing', async () => {
    const d = deps();
    const keeper = createTokenKeeper(d.value);
    await keeper.sync();
    await keeper.release();
    await keeper.release();
    expect(d.calls).toEqual([
      'register ExpoPushToken[first] ios',
      'unregister ExpoPushToken[first]',
    ]);
    await keeper.sync();
    await keeper.release();
    expect(d.calls.slice(2)).toEqual([
      'register ExpoPushToken[first] ios',
      'unregister ExpoPushToken[first]',
    ]);
  });

  it('tries the removal again at the next release when the last one failed', async () => {
    let fail = true;
    const d = deps();
    const unregister = d.value.unregister;
    d.value.unregister = async (t) => {
      if (fail) throw new Error('offline');
      await unregister(t);
    };
    const keeper = createTokenKeeper(d.value);
    await expect(keeper.release()).rejects.toThrow('offline');
    fail = false;
    await keeper.release();
    expect(d.calls).toEqual(['unregister ExpoPushToken[first]']);
  });

  it('waits a bounded time for a registration that hangs, and keeps nothing it ends with', async () => {
    jest.useFakeTimers();
    try {
      let finish: () => void = () => undefined;
      const d = deps();
      const register = d.value.register;
      d.value.register = (t, platform) =>
        new Promise<void>((resolve) => {
          finish = () => void register(t, platform).then(resolve);
        });
      const keeper = createTokenKeeper({ ...d.value, waitMs: 1000 });
      const syncing = keeper.sync();
      await jest.advanceTimersByTimeAsync(0);
      let done = false;
      const releasing = keeper.release().then(() => (done = true));
      await jest.advanceTimersByTimeAsync(999);
      expect(done).toBe(false);
      await jest.advanceTimersByTimeAsync(1);
      await releasing;
      expect(d.calls).toEqual(['unregister ExpoPushToken[first]']);
      finish();
      await syncing;
      expect(keeper.current()).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });

  it('sends no registration once a release has started, even when the token comes late', async () => {
    jest.useFakeTimers();
    try {
      let give: (t: string) => void = () => undefined;
      let slow = true;
      const d = deps();
      d.value.getToken = () => {
        if (!slow) return Promise.resolve('ExpoPushToken[first]');
        slow = false;
        return new Promise<string>((resolve) => (give = resolve));
      };
      const keeper = createTokenKeeper({ ...d.value, waitMs: 1000 });
      const syncing = keeper.sync();
      const queued = keeper.sync({ force: true });
      await jest.advanceTimersByTimeAsync(0);
      const releasing = keeper.release();
      await jest.advanceTimersByTimeAsync(1000);
      await releasing;
      give('ExpoPushToken[first]');
      await syncing;
      await queued;
      expect(d.calls).toEqual(['unregister ExpoPushToken[first]']);
      expect(keeper.current()).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });

  it('asks again at the next release after a registration whose answer was lost', async () => {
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

  it('shares a release still in flight instead of asking twice', async () => {
    let answer: () => void = () => undefined;
    const d = deps();
    const unregister = d.value.unregister;
    d.value.unregister = (t) =>
      new Promise<void>((resolve) => {
        answer = () => void unregister(t).then(resolve);
      });
    const keeper = createTokenKeeper(d.value);
    const first = keeper.release();
    await new Promise((r) => setTimeout(r, 0));
    const second = keeper.release();
    answer();
    await Promise.all([first, second]);
    expect(d.calls).toEqual(['unregister ExpoPushToken[first]']);
  });
});
