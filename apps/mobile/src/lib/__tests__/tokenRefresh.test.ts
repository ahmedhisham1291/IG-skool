// The real Supabase client of the app (auth-js included) against a mocked Auth server: a refresh
// refused for load keeps the session and is not repeated in a burst; a refresh token Auth refuses
// as invalid still ends it (docs/adr/0077).

import { createClient } from '@supabase/supabase-js';

jest.mock('../env', () => ({
  env: {
    supabase: { url: 'https://project.example', anonKey: 'sample publishable value' },
    turnstile: null,
    webUrl: null,
    gallery: false,
    sentry: null,
  },
}));

type Lib = {
  client: NonNullable<typeof import('../supabase').supabase>;
  supabase: typeof import('../supabase');
  storage: typeof import('../secureStorage').secureStorage;
  session: typeof import('../session');
  db: typeof import('../db');
};

const KEY = 'sb-project-auth-token';
const KID = '7d0c8a52-3f1e-4a55-9b1e-0c2b5e6f7a81';
const START = Date.UTC(2026, 11, 14, 8, 0, 0);

function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

function renewed(): Response {
  return json(200, {
    access_token: 'renewed access value',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    refresh_token: 'renewed refresh value',
    user: { id: KID, aud: 'authenticated', role: 'authenticated' },
  });
}

/** Answers for the refresh grant, in order; every other request gets an empty success. */
let refreshAnswers: (() => Response)[] = [];
const fetchMock = jest.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  if (url.includes('grant_type=refresh_token')) {
    const next = refreshAnswers.shift();
    if (!next) throw new Error('no answer prepared');
    return next();
  }
  return json(200, []);
});

const refreshCalls = () =>
  fetchMock.mock.calls.filter(([input]) => String(input).includes('grant_type=refresh_token'))
    .length;

/** A fresh copy of the app's client, with an expired session already kept on the phone. */
async function loadWithExpiredSession(): Promise<Lib> {
  let lib: Lib | undefined;
  await jest.isolateModulesAsync(async () => {
    const { secureStorage } =
      jest.requireActual<typeof import('../secureStorage')>('../secureStorage');
    await secureStorage.setItem(
      KEY,
      JSON.stringify({
        access_token: 'expired access value',
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: Math.floor(START / 1000) - 600,
        refresh_token: 'kept refresh value',
        user: { id: KID, aud: 'authenticated', role: 'authenticated' },
      }),
    );
    const supabase = jest.requireActual<typeof import('../supabase')>('../supabase');
    if (!supabase.supabase) throw new Error('client missing');
    lib = {
      client: supabase.supabase,
      supabase,
      storage: secureStorage,
      session: jest.requireActual<typeof import('../session')>('../session'),
      db: jest.requireActual<typeof import('../db')>('../db'),
    };
  });
  if (!lib) throw new Error('not loaded');
  return lib;
}

function follow(lib: Lib): string[] {
  const events: string[] = [];
  lib.client.auth.onAuthStateChange((event) => {
    events.push(event);
  });
  return events;
}

describe('token refresh refused for load', () => {
  const realFetch = globalThis.fetch;
  beforeEach(() => {
    jest.useFakeTimers({ now: START });
    fetchMock.mockClear();
    refreshAnswers = [];
    globalThis.fetch = fetchMock as typeof fetch;
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => {
    globalThis.fetch = realFetch;
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('keeps the session on a 429, sends no burst, and renews later', async () => {
    refreshAnswers = [() => json(429, { message: 'too many requests' }, { 'retry-after': '120' })];
    const lib = await loadWithExpiredSession();
    const events = follow(lib);
    const read = lib.client.auth.getSession();
    await jest.advanceTimersByTimeAsync(30_000);
    const answer = await read;
    expect(answer.data.session).toBeNull();
    expect(events).not.toContain('SIGNED_OUT');
    expect(await lib.storage.getItem(KEY)).not.toBeNull();
    expect(await lib.supabase.keptSessionUserId()).toBe(KID);
    // auth-js tried 8 times within its 30 seconds; only the first reached Auth.
    expect(refreshCalls()).toBe(1);

    // Within the pause, nothing reaches Auth; after it, one refresh does and succeeds.
    refreshAnswers = [renewed];
    await jest.advanceTimersByTimeAsync(60_000);
    expect(refreshCalls()).toBe(1);
    await jest.advanceTimersByTimeAsync(4 * 60_000);
    expect(refreshCalls()).toBe(2);
    expect(events).toContain('TOKEN_REFRESHED');
    expect(events).not.toContain('SIGNED_OUT');
    const { data } = await lib.client.auth.getSession();
    expect(data.session?.access_token).toBe('renewed access value');
    lib.client.auth.stopAutoRefresh();
  });

  it('sends no request as nobody while the refresh waits', async () => {
    refreshAnswers = [() => json(429, { message: 'too many requests' })];
    const lib = await loadWithExpiredSession();
    lib.session.useSessionStore.getState().set({ userId: KID });
    const call = lib.client.rpc('strong_session');
    await jest.advanceTimersByTimeAsync(40_000);
    const { data, error } = await call;
    expect(data).toBeNull();
    expect(error).not.toBeNull();
    expect(lib.db.dbError(error ?? {}, 'strong_session').code).toBe('network');
    expect(fetchMock.mock.calls.some(([input]) => String(input).includes('/rest/v1/'))).toBe(false);
    lib.client.auth.stopAutoRefresh();
  });

  it('still signs out when Auth refuses the refresh token as invalid', async () => {
    refreshAnswers = [
      () =>
        json(400, {
          code: 400,
          error_code: 'refresh_token_not_found',
          msg: 'Invalid Refresh Token: Refresh Token Not Found',
        }),
    ];
    const lib = await loadWithExpiredSession();
    const events = follow(lib);
    const read = lib.client.auth.getSession();
    await jest.advanceTimersByTimeAsync(1_000);
    expect((await read).data.session).toBeNull();
    expect(events).toContain('SIGNED_OUT');
    expect(await lib.storage.getItem(KEY)).toBeNull();
    expect(await lib.supabase.keptSessionUserId()).toBeNull();
    expect(refreshCalls()).toBe(1);
    lib.client.auth.stopAutoRefresh();
  });

  it('keeps the session where supabase-js would keep it by itself', async () => {
    const lib = await loadWithExpiredSession();
    const plain = createClient('https://project.example', 'sample publishable value', {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    expect(lib.supabase.authStorageKey('https://project.example')).toBe(
      (plain.auth as unknown as { storageKey: string }).storageKey,
    );
    lib.client.auth.stopAutoRefresh();
  });
});
