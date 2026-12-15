// The push token's life on this phone: registered once permission is granted, again when the
// system changes it, and removed before sign-out so the next person on the phone does not get
// these pushes. I/O comes in as functions, so the rules are tested without a phone.

export interface TokenDeps {
  platform: 'ios' | 'android' | null;
  getToken: () => Promise<string>;
  register: (token: string, platform: 'ios' | 'android') => Promise<void>;
  unregister: (token: string) => Promise<void>;
  /** How long a release waits for a registration in flight; 1500 ms when left out. */
  waitMs?: number;
}

/** Half of the 3-second budget of a sign-out (lib/signOutTasks), so the removal itself still has
 * time after a registration that hangs. */
export const RELEASE_WAIT_MS = 1500;

export interface TokenKeeper {
  /** Registers this phone's token unless it is already registered in this run. */
  sync: (options?: { force?: boolean }) => Promise<void>;
  /** Removes this device's token: after a registration still in flight (waited for at most
   * `waitMs`), and even when this run registered none (the switch was off), since the server keeps
   * it under the person it last registered for. Once removed, a second release with nothing
   * registered since asks the server nothing: after a sign-out there is no session to ask with. */
  release: () => Promise<void>;
  current: () => string | null;
}

export function createTokenKeeper(deps: TokenDeps): TokenKeeper {
  let current: string | null = null;
  let running: Promise<void> | null = null;
  let releasing: Promise<void> | null = null;
  /** True after a removal the server accepted, until the next registration is tried. */
  let released = false;
  /** Counts releases. A sync remembers the count it was asked under and sends nothing once a
   * release has started since; one that ends after a release keeps nothing. */
  let releases = 0;

  async function register(force: boolean, ticket: number): Promise<void> {
    const platform = deps.platform;
    if (!platform) return;
    const token = await deps.getToken();
    if (ticket !== releases) return;
    if (token === current && !force) return;
    // Whatever the answer, the server may now hold the token: a later release must ask.
    released = false;
    await deps.register(token, platform);
    if (ticket !== releases) return;
    current = token;
  }

  /** Waits for a registration in flight, at most `waitMs`, and never fails. */
  function settled(): Promise<void> {
    if (!running) return Promise.resolve();
    const done = running.catch(() => undefined);
    return new Promise((resolve) => {
      const timer = setTimeout(resolve, deps.waitMs ?? RELEASE_WAIT_MS);
      void done.then(() => {
        clearTimeout(timer);
        resolve();
      });
    });
  }

  async function removeToken(): Promise<void> {
    releases += 1;
    await settled();
    const token = current ?? (released ? null : await deviceToken());
    current = null;
    if (!token) return;
    await deps.unregister(token);
    released = true;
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
    sync(options) {
      // One registration at a time: a token change during a sync waits for it.
      const ticket = releases;
      const next = (running ?? Promise.resolve())
        .catch(() => undefined)
        .then(() => register(options?.force ?? false, ticket));
      running = next;
      return next;
    },
    release() {
      // A release asked while one runs (the host stopping during a sign-out) shares it.
      releasing ??= removeToken().finally(() => {
        releasing = null;
      });
      return releasing;
    },
    current: () => current,
  };
}
