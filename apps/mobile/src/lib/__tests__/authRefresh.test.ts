import {
  REFRESH_PAUSE_BASE_MS,
  REFRESH_PAUSE_CAP_MS,
  RETRY_AFTER_CAP_MS,
  isRefreshGrant,
  refreshGate,
  refreshPauseMs,
  retryAfterMs,
  signedInGuard,
} from '../authRefresh';

const URL_BASE = 'https://project.example';
const REFRESH = `${URL_BASE}/auth/v1/token?grant_type=refresh_token`;

describe('refresh pauses', () => {
  it('reads Retry-After as seconds or a date', () => {
    expect(retryAfterMs('120', 0)).toBe(120_000);
    expect(retryAfterMs(new Date(90_000).toUTCString(), 30_000)).toBe(60_000);
    expect(retryAfterMs('soon', 0)).toBeNull();
    expect(retryAfterMs(null, 0)).toBeNull();
  });

  it('doubles with each refusal, keeps at least half, and never passes the cap', () => {
    expect(refreshPauseMs(1, null, () => 0)).toBe(REFRESH_PAUSE_BASE_MS / 2);
    expect(refreshPauseMs(1, null, () => 1)).toBe(REFRESH_PAUSE_BASE_MS);
    expect(refreshPauseMs(2, null, () => 1)).toBe(2 * REFRESH_PAUSE_BASE_MS);
    expect(refreshPauseMs(20, null, () => 1)).toBe(REFRESH_PAUSE_CAP_MS);
  });

  it('waits at least as long as Retry-After, up to its own cap', () => {
    expect(refreshPauseMs(1, 300_000, () => 0)).toBe(300_000);
    expect(refreshPauseMs(1, 24 * 3_600_000, () => 0)).toBe(RETRY_AFTER_CAP_MS);
  });

  it('spreads the phones that one Retry-After holds back, as it spreads the others', () => {
    expect(refreshPauseMs(1, 300_000, () => 1)).toBe(300_000 + REFRESH_PAUSE_BASE_MS / 2);
    expect(refreshPauseMs(1, 300_000, () => 0.5)).toBe(300_000 + REFRESH_PAUSE_BASE_MS / 4);
    expect(refreshPauseMs(1, 24 * 3_600_000, () => 1)).toBe(
      RETRY_AFTER_CAP_MS + REFRESH_PAUSE_BASE_MS / 2,
    );
  });

  it('knows the refresh grant', () => {
    expect(isRefreshGrant(REFRESH, { method: 'POST' })).toBe(true);
    expect(
      isRefreshGrant(`${URL_BASE}/auth/v1/token?grant_type=password`, { method: 'POST' }),
    ).toBe(false);
    expect(isRefreshGrant(REFRESH)).toBe(false);
  });
});

describe('refreshGate', () => {
  const clock = { now: () => 0, random: () => 0 };
  const status = (code: number) => jest.fn(async () => new Response('{}', { status: code }));

  it('turns a 429 into a lost connection and sends nothing until the pause passes', async () => {
    let now = 0;
    const next = status(429);
    const gated = refreshGate(next, { now: () => now, random: () => 0 });
    await expect(gated(REFRESH, { method: 'POST' })).rejects.toThrow(/network request failed/i);
    now = REFRESH_PAUSE_BASE_MS / 2 - 1;
    await expect(gated(REFRESH, { method: 'POST' })).rejects.toThrow(/network request failed/i);
    expect(next).toHaveBeenCalledTimes(1);
    now = REFRESH_PAUSE_BASE_MS / 2;
    await expect(gated(REFRESH, { method: 'POST' })).rejects.toThrow();
    expect(next).toHaveBeenCalledTimes(2);
  });

  it('passes a refused refresh token through, for auth-js to end the session', async () => {
    const gated = refreshGate(status(400), clock);
    await expect(gated(REFRESH, { method: 'POST' })).resolves.toMatchObject({ status: 400 });
  });

  it('leaves every other request alone, a 429 to a sign-in included', async () => {
    const gated = refreshGate(status(429), clock);
    const signIn = `${URL_BASE}/auth/v1/token?grant_type=password`;
    await expect(gated(signIn, { method: 'POST' })).resolves.toMatchObject({ status: 429 });
  });
});

describe('signedInGuard', () => {
  const next = jest.fn(async () => new Response('[]', { status: 200 }));
  const options = (signedIn: boolean) => ({
    url: URL_BASE,
    anonKey: 'sample publishable value',
    signedIn: () => signedIn,
  });
  beforeEach(() => next.mockClear());

  it('does not send a database or function request as nobody while someone is signed in', async () => {
    const guarded = signedInGuard(next, options(true));
    const anon = { headers: { Authorization: 'Bearer sample publishable value' } };
    await expect(guarded(`${URL_BASE}/rest/v1/rpc/strong_session`, anon)).rejects.toThrow(
      /network request failed/i,
    );
    await expect(guarded(`${URL_BASE}/functions/v1/save-progress`, {})).rejects.toThrow();
    expect(next).not.toHaveBeenCalled();
  });

  it('sends requests with the user token, auth requests and requests while signed out', async () => {
    await signedInGuard(next, options(true))(`${URL_BASE}/rest/v1/profiles`, {
      headers: new Headers({ Authorization: 'Bearer a user token' }),
    });
    await signedInGuard(next, options(true))(REFRESH, { method: 'POST' });
    await signedInGuard(next, options(false))(`${URL_BASE}/functions/v1/kid-sign-in`, {});
    expect(next).toHaveBeenCalledTimes(3);
  });

  it('knows the project address however its host is written', async () => {
    const anon = { headers: { Authorization: 'Bearer sample publishable value' } };
    const upper = signedInGuard(next, { ...options(true), url: 'https://Project.EXAMPLE/' });
    await expect(upper(`${URL_BASE}/rest/v1/rpc/strong_session`, anon)).rejects.toThrow();
    const lower = signedInGuard(next, options(true));
    await expect(
      lower('https://PROJECT.example:443/functions/v1/save-progress', {}),
    ).rejects.toThrow();
    await lower('https://elsewhere.example/rest/v1/profiles', anon);
    expect(next).toHaveBeenCalledTimes(1);
  });
});
