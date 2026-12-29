// The push token's life on this phone: registered once permission is granted, again when the
// system changes it, and removed before sign-out so the next person on the phone does not get
// these pushes. I/O comes in as functions, so the rules are tested without a phone.

/** `System` is the token of Apple or Google that the Expo push token stands for. */
export interface TokenDeps<System> {
  platform: 'ios' | 'android' | null;
  getToken: (system?: System) => Promise<string>;
  register: (token: string, platform: 'ios' | 'android') => Promise<void>;
  unregister: (token: string) => Promise<void>;
  /** Whether a signed-in session is kept on this phone, read locally. */
  hasSession: () => Promise<boolean>;
}

export interface TokenKeeper<System> {
  /**
   * Registers this phone's token unless it is already registered in this run. A listener of token
   * changes passes the system token it was given: reading it anew would call the listener again,
   * without end.
   */
  sync: (system?: System) => Promise<void>;
  /** Removes this device's token: after a registration still in flight, and even when this run
   * registered none (the switch was off), since the server keeps it under the person it last
   * registered for. With no session left (the host stopping after a sign-out, whose own release
   * already ran) there is nobody to ask with, so it asks nothing. */
  release: () => Promise<void>;
  current: () => string | null;
}

export function createTokenKeeper<System>(deps: TokenDeps<System>): TokenKeeper<System> {
  let current: string | null = null;
  let running: Promise<void> | null = null;

  async function register(system?: System): Promise<void> {
    const platform = deps.platform;
    if (!platform) return;
    const token = await deps.getToken(system);
    if (token === current) return;
    await deps.register(token, platform);
    current = token;
  }

  /** The device's token, or null without push or when it cannot be read. */
  async function deviceToken(): Promise<string | null> {
    if (!deps.platform) return null;
    try {
      return await deps.getToken();
    } catch {
      return null;
    }
  }

  return {
    sync(system) {
      // One registration at a time: a token change during a sync waits for it.
      const next = (running ?? Promise.resolve())
        .catch(() => undefined)
        .then(() => register(system));
      running = next;
      return next;
    },
    async release() {
      await (running ?? Promise.resolve()).catch(() => undefined);
      const token = current ?? (await deviceToken());
      current = null;
      if (token && (await deps.hasSession())) await deps.unregister(token);
    },
    current: () => current,
  };
}
