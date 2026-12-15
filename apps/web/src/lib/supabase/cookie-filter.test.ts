// The cookie filter and the refresh rules of the panel client, driven directly: what @supabase/ssr
// is handed for fetch and cookies (docs/adr/0086). client.test.ts runs the real libraries.

import type { CookieMethodsServer } from '@supabase/ssr';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/logger', () => ({ logger: { error: vi.fn() } }));

interface Handed {
  fetch: typeof fetch;
  setAll: NonNullable<CookieMethodsServer['setAll']>;
}
let handed: Handed | null = null;
/** What the stand-in auth-js does on signOut: set by each test. */
let onSignOut: () => Promise<void> = async () => {};
vi.mock('@supabase/ssr', () => ({
  createServerClient: (
    _url: string,
    _key: string,
    options: { global: { fetch: typeof fetch }; cookies: CookieMethodsServer },
  ) => {
    handed = { fetch: options.global.fetch, setAll: options.cookies.setAll! };
    return { auth: { signOut: async () => (await onSignOut(), { error: null }) } };
  },
}));

const { REFRESH_TIME_LIMIT_MS, createPanelClient, refreshRefusal, retryAfterS } =
  await import('./client');
const { logger } = await import('@/lib/logger');

const REFRESH = 'https://project.example/auth/v1/token?grant_type=refresh_token';
const COOKIE = 'sb-project-auth-token';
const removal = [{ name: COOKIE, value: '', options: {} }];

const written: string[][] = [];
function client() {
  return createPanelClient('https://project.example', 'sample publishable value', {
    getAll: () => [],
    setAll: (list) => {
      written.push(list.map((cookie) => `${cookie.name}=${cookie.value}`));
    },
  });
}
const refresh = () => handed!.fetch(REFRESH, { method: 'POST' });

const realFetch = globalThis.fetch;
beforeEach(() => {
  written.length = 0;
  onSignOut = async () => {};
  vi.mocked(logger.error).mockClear();
});
afterEach(() => {
  globalThis.fetch = realFetch;
  vi.useRealTimers();
});

describe('the cookie filter of the panel client', () => {
  it('drops only the first removal after a refusal; a later one goes through', async () => {
    globalThis.fetch = vi.fn(async () => new Response('', { status: 429 }));
    client();
    await refresh();
    handed!.setAll(removal, {});
    handed!.setAll(removal, {});
    expect(written).toEqual([[], [`${COOKIE}=`]]);
  });

  it('lets the removal through when the refusal happens inside a sign-out', async () => {
    globalThis.fetch = vi.fn(async () => new Response('', { status: 429 }));
    const supabase = client();
    onSignOut = async () => {
      await refresh();
      handed!.setAll(removal, {});
    };
    await supabase.auth.signOut({ scope: 'local' });
    expect(written).toEqual([[`${COOKIE}=`]]);
  });
});

describe('Retry-After', () => {
  it('reads seconds and an HTTP date, and nothing else', () => {
    const now = Date.parse('Tue, 15 Dec 2026 21:00:00 GMT');
    expect(retryAfterS('120', now)).toBe(120);
    expect(retryAfterS('Tue, 15 Dec 2026 21:02:00 GMT', now)).toBe(120);
    expect(retryAfterS('Tue, 15 Dec 2026 20:59:00 GMT', now)).toBe(0);
    expect(retryAfterS('soon', now)).toBeNull();
    expect(retryAfterS('2026 12', now)).toBeNull();
    expect(retryAfterS(null, now)).toBeNull();
  });

  it("keeps Auth's date for the busy page", async () => {
    const at = new Date(Date.now() + 90_000).toUTCString();
    globalThis.fetch = vi.fn(
      async () => new Response('', { status: 429, headers: { 'retry-after': at } }),
    );
    const supabase = client();
    await refresh();
    const seconds = refreshRefusal(supabase)?.retryAfterS ?? 0;
    expect(seconds).toBeGreaterThanOrEqual(89);
    expect(seconds).toBeLessThanOrEqual(90);
  });
});

describe('a refresh that hangs', () => {
  it('is given up after its own time limit and counts as a refusal', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    let aborted = false;
    globalThis.fetch = vi.fn(
      (_input: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>(() => {
          init?.signal?.addEventListener('abort', () => {
            aborted = true;
          });
        }),
    );
    const supabase = client();
    const answer = refresh();
    await vi.advanceTimersByTimeAsync(REFRESH_TIME_LIMIT_MS);
    expect((await answer).status).toBe(429);
    expect(aborted).toBe(true);
    expect(refreshRefusal(supabase)).toEqual({ retryAfterS: null });
    expect(logger.error).toHaveBeenCalledWith('Auth refused a token refresh', {
      reason: 'time_limit',
    });
  });

  it('is given up as well when the answer starts but its body stalls', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const stalled = new ReadableStream<Uint8Array>({ start: () => {} });
    globalThis.fetch = vi.fn(async () => new Response(stalled, { status: 200 }));
    const supabase = client();
    const answer = refresh();
    await vi.advanceTimersByTimeAsync(REFRESH_TIME_LIMIT_MS);
    expect((await answer).status).toBe(429);
    expect(refreshRefusal(supabase)).toEqual({ retryAfterS: null });
  });

  it('waits for a slow refresh until just before the platform would cut the request', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    globalThis.fetch = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          setTimeout(() => resolve(new Response('{}', { status: 200 })), 60_000);
        }),
    );
    const supabase = client();
    const answer = refresh();
    await vi.advanceTimersByTimeAsync(60_000);
    expect((await answer).status).toBe(200);
    expect(refreshRefusal(supabase)).toBeNull();
    expect(REFRESH_TIME_LIMIT_MS).toBeGreaterThanOrEqual(280_000);
    expect(REFRESH_TIME_LIMIT_MS).toBeLessThan(300_000);
  });
});
