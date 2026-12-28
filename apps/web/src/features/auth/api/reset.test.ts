import { AppError } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// "Forgot password?" on the panel's sign-in page: the reset code by email (email-code, as
// for parents), then the code on the page. The answer never says whether an address is registered.

vi.mock('server-only', () => ({}));
const env = vi.hoisted(() => ({
  supabase: { url: 'https://abc.supabase.co', anonKey: 'anon value' } as {
    url: string;
    anonKey: string;
  } | null,
  turnstile: null as { siteKey: string } | null,
  sentry: null,
  gallery: false,
  appName: 'IG-Skool',
}));
vi.mock('@/lib/env', () => ({ env }));

class Redirect extends Error {
  constructor(readonly to: string) {
    super(`redirect ${to}`);
  }
}
vi.mock('next/navigation', () => ({
  redirect: (to: string) => {
    throw new Redirect(to);
  },
}));

const userId = '10000000-0000-4000-8000-000000000003';
let role = 'teacher';
let deactivated: string | null = null;
/** The database's answer when it cannot be reached; null while it answers. */
let outage: { code: string } | null = null;
type AuthAnswer = { data: unknown; error: { code?: string; status?: number } | null };
const tokens = { access_token: 'an access phrase', refresh_token: 'a refresh phrase' };
const emailCode = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase/functions', () => ({
  callFunction: (_client: unknown, _name: string, body: unknown) => emailCode(body),
}));
vi.mock('./browser-id', () => ({ browserId: async () => 'the id of this browser' }));
const setSession = vi.fn<(...args: unknown[]) => Promise<AuthAnswer>>(async () => ({
  data: { user: { id: userId } },
  error: null,
}));
const signOut = vi.fn(async () => ({ error: null }));
const from = vi.fn(() => ({
  select: () => ({
    eq: () => ({
      maybeSingle: async () =>
        outage
          ? { data: null, error: outage }
          : { data: { role, deactivated_at: deactivated }, error: null },
    }),
  }),
}));
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    auth: { setSession, signOut },
    from,
    rpc: vi.fn(async () => ({ data: [], error: null })),
  }),
}));

// Loaded by glob so this file typechecks before ./reset exists (the failing-first commit).
type Action = (input: unknown) => Promise<unknown>;
const missing =
  (name: string): Action =>
  async () => {
    throw new Error(`${name} does not exist yet`);
  };
const load = import.meta.glob<Partial<Record<string, Action>>>('./reset.ts')['./reset.ts'];
const reset = load ? await load() : {};
const requestPasswordReset = reset.requestPasswordReset ?? missing('requestPasswordReset');
const verifyResetCode = reset.verifyResetCode ?? missing('verifyResetCode');

const known = 'mona.teacher@example.com';
const unknown = 'nobody.here@example.com';

beforeEach(() => {
  role = 'teacher';
  deactivated = null;
  outage = null;
  env.turnstile = null;
  vi.clearAllMocks();
  emailCode.mockImplementation(async (body: { action: string }) =>
    body.action === 'start' ? { ok: true } : tokens,
  );
});

async function outcome(run: () => Promise<unknown>): Promise<unknown> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof Redirect) return { redirect: error.to };
    throw error;
  }
}

describe('requestPasswordReset', () => {
  it('asks for the code of the typed address', async () => {
    const sent = await requestPasswordReset({ email: ` ${known.toUpperCase()} ` });
    expect(sent).toEqual({ ok: true, data: undefined });
    expect(emailCode.mock.calls).toEqual([[{ action: 'start', purpose: 'reset', email: known }]]);
  });

  it('says how long the codes of the address are locked', async () => {
    emailCode.mockRejectedValueOnce(
      new AppError('email_code_locked', undefined, { retryAfterS: 1 }),
    );
    expect(await requestPasswordReset({ email: known })).toEqual({
      ok: false,
      failure: 'email_code_locked',
      minutes: 1,
    });
  });

  it('needs the Turnstile pass while Turnstile is on, and hands it on', async () => {
    env.turnstile = { siteKey: 'a site key phrase' };
    expect(await requestPasswordReset({ email: known })).toEqual({
      ok: false,
      failure: 'captcha_failed',
    });
    expect(emailCode).not.toHaveBeenCalled();

    expect(await requestPasswordReset({ email: known, captchaToken: 'a pass phrase' })).toEqual({
      ok: true,
      data: undefined,
    });
    expect(emailCode).toHaveBeenCalledWith(
      expect.objectContaining({ turnstile_token: 'a pass phrase' }),
    );

    emailCode.mockRejectedValueOnce(new AppError('captcha_failed'));
    expect(await requestPasswordReset({ email: known, captchaToken: 'a pass phrase' })).toEqual({
      ok: false,
      failure: 'captcha_failed',
    });
  });

  it('refuses bad input before any call', async () => {
    const bad = [
      { email: 'not an email' },
      { email: '' },
      { email: `${'a'.repeat(250)}@example.com` },
      { email: known, redirectTo: 'https://evil.example' },
      { email: known, captchaToken: 'x'.repeat(4000) },
      null,
    ];
    for (const input of bad) {
      expect(await requestPasswordReset(input)).toMatchObject({ ok: false });
    }
    expect(emailCode).not.toHaveBeenCalled();
  });
});

describe('verifyResetCode', () => {
  it('checks the code once and goes on to set a password', async () => {
    expect(await outcome(() => verifyResetCode({ email: known, code: '123456' }))).toEqual({
      redirect: '/set-password',
    });
    expect(emailCode.mock.calls).toEqual([
      [{ action: 'check', purpose: 'reset', email: known, code: '123456' }],
    ]);
    expect(setSession).toHaveBeenCalledWith(tokens);
  });

  it('needs a Turnstile pass of its own while Turnstile is on', async () => {
    env.turnstile = { siteKey: 'a site key phrase' };
    const answer = await outcome(() => verifyResetCode({ email: known, code: '123456' }));
    expect(answer).toEqual({ ok: false, failure: 'captcha_failed' });
    expect(emailCode).not.toHaveBeenCalled();
  });

  it('answers a wrong code without saying whether the address exists', async () => {
    emailCode.mockRejectedValueOnce(new AppError('code_invalid'));
    const wrong = await outcome(() => verifyResetCode({ email: known, code: '000000' }));
    emailCode.mockRejectedValueOnce(new AppError('code_invalid'));
    const nobody = await outcome(() => verifyResetCode({ email: unknown, code: '000000' }));
    expect(wrong).toMatchObject({ ok: false });
    expect(nobody).toEqual(wrong);
  });

  it('lets no parent or kid into the panel with a reset code', async () => {
    for (const other of ['parent', 'kid']) {
      role = other;
      expect(await outcome(() => verifyResetCode({ email: known, code: '123456' }))).toEqual({
        redirect: '/sign-in?reason=refused',
      });
    }
    expect(signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('refuses a deactivated account and signs it out', async () => {
    deactivated = '2026-12-01T10:00:00Z';
    expect(await outcome(() => verifyResetCode({ email: known, code: '123456' }))).toEqual({
      redirect: '/sign-in?reason=refused',
    });
    expect(signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('tells an outage as one: the code is spent, so the person stays signed in and goes on', async () => {
    outage = { code: 'PGRST002' };
    expect(await outcome(() => verifyResetCode({ email: known, code: '123456' }))).toEqual({
      ok: false,
      failure: 'unavailable',
      ref: expect.stringMatching(/^[A-Z]{6}$/),
      goOn: '/set-password',
    });
    expect(signOut).not.toHaveBeenCalled();
  });

  it('refuses bad input before any call', async () => {
    const bad = [
      { email: known, code: '12345' },
      { email: known, code: '12ab56' },
      { email: 'nope', code: '123456' },
      { email: known, code: '123456', type: 'invite' },
    ];
    for (const input of bad) {
      expect(await outcome(() => verifyResetCode(input))).toMatchObject({ ok: false });
    }
    expect(emailCode).not.toHaveBeenCalled();
  });
});
