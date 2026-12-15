// The route guard with the real @supabase/ssr and auth-js clients against a mocked Auth server:
// a token refresh refused for load (429), an Auth fault (5xx) or no answer keeps the staff
// member's session cookies and answers "busy" without retrying; a refresh token Auth refuses as
// invalid still ends the session (docs/adr/0086).

import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/logger', () => ({ logger: { error: vi.fn() } }));
vi.mock('@/lib/env', () => ({
  env: { supabase: { url: 'https://project.example', anonKey: 'sample publishable value' } },
}));

const { guardRequest } = await import('./guard');
const { SIGN_OUT_WAIT_MS } = await import('./sign-out');

const COOKIE = 'sb-project-auth-token';
const STAFF = '10000000-0000-4000-8000-000000000001';

const b64 = (value: string) => Buffer.from(value).toString('base64url');

/** A token shaped like Auth's, built here so no token-looking literal sits in the source. */
function token(expiresAt: number): string {
  const header = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64(
    JSON.stringify({ sub: STAFF, exp: expiresAt, role: 'authenticated', session_id: 'one' }),
  );
  return `${header}.${body}.${b64('not a signature')}`;
}

const user = { id: STAFF, aud: 'authenticated', role: 'authenticated', email: 'a@example.com' };

/** The kept session; its access token expired 10 minutes ago unless `expiresInS` says otherwise. */
function sessionCookie(expiresInS = -600): string {
  const expiresAt = Math.floor(Date.now() / 1000) + expiresInS;
  const session = {
    access_token: token(expiresAt),
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: expiresAt,
    refresh_token: 'kept refresh value',
    user,
  };
  return `${COOKIE}=base64-${b64(JSON.stringify(session))}`;
}

function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

function renewed(): Response {
  const expiresAt = Math.floor(Date.now() / 1000) + 3600;
  return json(200, {
    access_token: token(expiresAt),
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: expiresAt,
    refresh_token: 'renewed refresh value',
    user,
  });
}

let refreshAnswer: () => Response | Promise<Response> = renewed;
const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  if (url.includes('grant_type=refresh_token')) return refreshAnswer();
  if (url.includes('/auth/v1/user')) return json(200, user);
  if (url.includes('/rpc/panel_access')) {
    return json(200, [
      {
        role: 'admin',
        strong: true,
        has_second_step: true,
        idle_expired: false,
        idle_limit_s: 1800,
      },
    ]);
  }
  return json(200, []);
});

const calls = (part: string) =>
  fetchMock.mock.calls.filter(([input]) => String(input).includes(part)).length;

function request(
  path: string,
  expiresInS?: number,
  headers: Record<string, string> = {},
  method = 'GET',
) {
  return new NextRequest(new URL(path, 'https://panel.test'), {
    method,
    headers: { ...headers, cookie: sessionCookie(expiresInS) },
  });
}

const FORWARDED = 'x-middleware-request-x-igs-refresh-refused';
const metaRefresh = async (response: Response) =>
  /http-equiv="refresh" content="(\d+)"/.exec(await response.text())?.[1];

/** Whether the response removes the session cookie in the browser. */
function removesSession(response: Response): boolean {
  const set = response.headers.getSetCookie().find((line) => line.startsWith(`${COOKIE}=`));
  return set !== undefined && /Max-Age=0/i.test(set);
}

const realFetch = globalThis.fetch;
beforeEach(() => {
  fetchMock.mockClear();
  refreshAnswer = renewed;
  globalThis.fetch = fetchMock as typeof fetch;
});
afterEach(() => {
  globalThis.fetch = realFetch;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('a token refresh refused for load on the panel', () => {
  it.each([
    ['with Retry-After', { 'retry-after': '120' }, 0, '150'],
    ['with Retry-After', { 'retry-after': '120' }, 0.9999, '210'],
    ['with a long Retry-After', { 'retry-after': '3600' }, 0, '330'],
    ['without Retry-After', {}, 0, '30'],
    ['without Retry-After', {}, 0.9999, '90'],
  ])(
    'keeps the session cookies on a 429 %s and answers busy once (random %s)',
    async (_name, headers, random, delay) => {
      vi.spyOn(Math, 'random').mockReturnValue(random);
      refreshAnswer = () => json(429, { message: 'too many requests' }, headers);
      const response = await guardRequest(request('/admin/content'), {});
      expect(calls('grant_type=refresh_token')).toBe(1);
      expect(removesSession(response)).toBe(false);
      expect(response.headers.get('location')).toBeNull();
      expect(response.status).toBe(503);
      expect(response.headers.get('retry-after')).toBe(delay);
      expect(await metaRefresh(response)).toBe(delay);
      expect(calls('/rest/v1/')).toBe(0);
    },
  );

  it('tells the page a refresh was refused while the access token still works', async () => {
    refreshAnswer = () => json(429, { message: 'too many requests' });
    const response = await guardRequest(request('/admin/content', 30), {});
    expect(response.status).toBe(200);
    expect(removesSession(response)).toBe(false);
    expect(response.headers.get(FORWARDED)).toBe('1');
  });

  it('never passes on the header when a browser sends it', async () => {
    const response = await guardRequest(
      request('/admin/content', undefined, { 'x-igs-refresh-refused': '1' }),
      {},
    );
    expect(response.status).toBe(200);
    expect(response.headers.get(FORWARDED)).toBeNull();
    expect(response.headers.get('x-middleware-override-headers')).not.toContain(
      'x-igs-refresh-refused',
    );
  });

  it('answers a 5xx the same way, without retrying inside the request', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'Date'] });
    refreshAnswer = () => json(503, { message: 'unavailable' });
    const response = await guardRequest(request('/admin/content'), {});
    expect(calls('grant_type=refresh_token')).toBe(1);
    expect(removesSession(response)).toBe(false);
    expect(response.status).toBe(503);
  });

  it('answers a refresh that got no answer the same way', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'Date'] });
    refreshAnswer = () => Promise.reject(new TypeError('fetch failed'));
    const response = await guardRequest(request('/admin/content'), {});
    expect(calls('grant_type=refresh_token')).toBe(1);
    expect(removesSession(response)).toBe(false);
    expect(response.status).toBe(503);
  });

  it('lets the next request in when the refresh then succeeds', async () => {
    const response = await guardRequest(request('/admin/content'), {});
    expect(response.status).toBe(200);
    expect(response.headers.get('location')).toBeNull();
    expect(removesSession(response)).toBe(false);
    expect(calls('/rpc/panel_access')).toBe(1);
  });

  it('still ends the session when Auth refuses the refresh token as invalid', async () => {
    refreshAnswer = () =>
      json(400, {
        code: 400,
        error_code: 'refresh_token_not_found',
        msg: 'Invalid Refresh Token: Refresh Token Not Found',
      });
    const response = await guardRequest(request('/admin/content'), {});
    expect(removesSession(response)).toBe(true);
    expect(response.headers.get('location')).toBe(
      'https://panel.test/sign-in?next=%2Fadmin%2Fcontent',
    );
  });
});

describe('signing out of the panel', () => {
  const signedOut = 'https://panel.test/sign-in?reason=signed_out';

  it('works while Auth refuses the refresh: the cookies go and the sign-in page follows', async () => {
    refreshAnswer = () => json(429, { message: 'too many requests' });
    const response = await guardRequest(request('/sign-out', undefined, {}, 'POST'), {});
    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe(signedOut);
    expect(removesSession(response)).toBe(true);
    expect(calls('grant_type=refresh_token')).toBe(1);
  });

  it('does not wait on a refresh that hangs', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    refreshAnswer = () => new Promise<Response>(() => {});
    const answer = guardRequest(request('/sign-out', undefined, {}, 'POST'), {});
    await vi.advanceTimersByTimeAsync(SIGN_OUT_WAIT_MS);
    const response = await answer;
    expect(response.headers.get('location')).toBe(signedOut);
    expect(removesSession(response)).toBe(true);
  });

  it('tells Auth when Auth answers, and reads nothing else', async () => {
    const response = await guardRequest(request('/sign-out', 3600, {}, 'POST'), {});
    expect(response.headers.get('location')).toBe(signedOut);
    expect(removesSession(response)).toBe(true);
    expect(calls('/auth/v1/logout')).toBe(1);
    expect(calls('/rpc/panel_access')).toBe(0);
  });
});
