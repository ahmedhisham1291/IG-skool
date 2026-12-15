// The panel's Supabase client with the real @supabase/ssr and auth-js against a mocked Auth
// server: what a refused token refresh leaves in the cookies of a server action or route handler,
// and what getCurrentStaff answers for a page (docs/adr/0086).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/logger', () => ({ logger: { error: vi.fn() } }));
vi.mock('@/lib/env', () => ({
  env: { supabase: { url: 'https://project.example', anonKey: 'sample publishable value' } },
}));

interface Written {
  name: string;
  value: string;
}
const jar = new Map<string, string>();
const written: Written[] = [];
const forwarded = new Headers();
vi.mock('next/headers', () => ({
  headers: async () => forwarded,
  cookies: async () => ({
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
    set: (name: string, value: string) => {
      written.push({ name, value });
    },
  }),
}));

const { createSupabaseServerClient } = await import('./server');
const { refreshRefusal } = await import('./client');
const { getCurrentStaff } = await import('@/lib/access/staff');

const COOKIE = 'sb-project-auth-token';
const STAFF = '10000000-0000-4000-8000-000000000001';
const user = { id: STAFF, aud: 'authenticated', role: 'authenticated', email: 'a@example.com' };
const b64 = (value: string) => Buffer.from(value).toString('base64url');

function token(expiresAt: number): string {
  const header = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64(JSON.stringify({ sub: STAFF, exp: expiresAt, role: 'authenticated' }));
  return `${header}.${body}.${b64('not a signature')}`;
}

/** Keeps a session whose access token expired 10 minutes ago unless `expiresInS` says otherwise. */
function keepSession(expiresInS = -600) {
  const expiresAt = Math.floor(Date.now() / 1000) + expiresInS;
  const session = {
    access_token: token(expiresAt),
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: expiresAt,
    refresh_token: 'kept refresh value',
    user,
  };
  jar.set(COOKIE, `base64-${b64(JSON.stringify(session))}`);
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

let refreshAnswer: () => Response = () => json(429, { message: 'too many requests' });
let otherAnswer: () => Response = () => json(200, []);
const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
  const url = String(input instanceof Request ? input.url : input);
  if (url.includes('grant_type=refresh_token')) return refreshAnswer();
  return otherAnswer();
});
const refreshCalls = () =>
  fetchMock.mock.calls.filter(([i]) => String(i).includes('grant_type=refresh_token')).length;

const removed = () => written.some((c) => c.name === COOKIE && c.value === '');
const restCalls = () => fetchMock.mock.calls.filter(([i]) => String(i).includes('/rest/')).length;

const realFetch = globalThis.fetch;
beforeEach(() => {
  jar.clear();
  written.length = 0;
  fetchMock.mockClear();
  refreshAnswer = () => json(429, { message: 'too many requests' });
  otherAnswer = () => json(200, []);
  forwarded.delete('x-igs-refresh-refused');
  globalThis.fetch = fetchMock as typeof fetch;
  keepSession();
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

describe('the panel client when Auth refuses a token refresh for load', () => {
  it('keeps the session cookies and has no user for this request', async () => {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getClaims();
    expect(data?.claims).toBeUndefined();
    expect(refreshRefusal(supabase)).toEqual({ retryAfterS: null });
    expect(removed()).toBe(false);
  });

  it('makes a page show its error state rather than the sign-in page', async () => {
    await expect(getCurrentStaff()).rejects.toMatchObject({ code: 'internal' });
    expect(removed()).toBe(false);
    expect(restCalls()).toBe(0);
  });

  it('still signs out of this browser when asked to', async () => {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.getClaims();
    await supabase.auth.signOut({ scope: 'local' });
    expect(removed()).toBe(true);
  });

  it('keeps this browser signed in when other sessions are signed out', async () => {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut({ scope: 'others' });
    expect(removed()).toBe(false);
  });

  it('still ends the session when Auth refuses the refresh token as invalid', async () => {
    refreshAnswer = () =>
      json(400, { code: 400, error_code: 'refresh_token_already_used', msg: 'Already used' });
    const supabase = await createSupabaseServerClient();
    await supabase.auth.getClaims();
    expect(refreshRefusal(supabase)).toBeNull();
    expect(removed()).toBe(true);
  });

  it('sends no refresh of its own when the proxy says it met a refusal', async () => {
    forwarded.set('x-igs-refresh-refused', '1');
    await expect(getCurrentStaff()).rejects.toMatchObject({ code: 'internal' });
    expect(refreshCalls()).toBe(0);
    expect(removed()).toBe(false);
  });

  it('lets a later removal through while the access token still works', async () => {
    keepSession(30);
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getSession();
    expect(data.session).not.toBeNull();
    expect(refreshRefusal(supabase)).not.toBeNull();
    expect(removed()).toBe(false);
    otherAnswer = () => json(403, { error_code: 'session_not_found', msg: 'Session not found' });
    await supabase.auth.getUser();
    expect(removed()).toBe(true);
  });
});

describe('the panel client and the other calls to Auth', () => {
  beforeEach(() => {
    jar.clear();
    otherAnswer = () => json(429, { error_code: 'over_request_rate_limit', msg: 'Too many' });
  });

  it('keeps the real 429 of password sign-in, the emailed code and the user lookup', async () => {
    const supabase = await createSupabaseServerClient();
    const signIn = await supabase.auth.signInWithPassword({
      email: 'a@example.com',
      password: 'a sample spaced phrase',
    });
    const code = await supabase.auth.verifyOtp({
      email: 'a@example.com',
      token: '000000',
      type: 'email',
    });
    const lookup = await supabase.auth.getUser('a sample access value');
    expect([signIn.error?.status, code.error?.status, lookup.error?.status]).toEqual([
      429, 429, 429,
    ]);
    expect(refreshRefusal(supabase)).toBeNull();
  });
});
