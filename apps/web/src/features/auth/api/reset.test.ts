import { beforeEach, describe, expect, it, vi } from 'vitest';

// "Forgot password?" on the panel's sign-in page: the reset code by email (the template parents
// use too), then the code on the page. The answer never says whether an address is registered.

vi.mock('server-only', () => ({}));
const env = vi.hoisted(() => ({
  supabase: { url: 'https://abc.supabase.co', anonKey: 'anon value' } as {
    url: string;
    anonKey: string;
  } | null,
  turnstile: null as { siteKey: string } | null,
  sentry: null,
  gallery: false,
  appName: 'IG Skoool',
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
type AuthAnswer = { data: unknown; error: { code?: string; status?: number } | null };
const resetPasswordForEmail = vi.fn<(...args: unknown[]) => Promise<AuthAnswer>>(async () => ({
  data: {},
  error: null,
}));
const verifyOtp = vi.fn<(...args: unknown[]) => Promise<AuthAnswer>>(async () => ({
  data: { user: { id: userId } },
  error: null,
}));
const signOut = vi.fn(async () => ({ error: null }));
const from = vi.fn(() => ({
  select: () => ({
    eq: () => ({
      maybeSingle: async () => ({ data: { role, deactivated_at: null }, error: null }),
    }),
  }),
}));
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    auth: { resetPasswordForEmail, verifyOtp, signOut },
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
  env.turnstile = null;
  vi.clearAllMocks();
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
  it('answers a known and an unknown address with the same words', async () => {
    const forKnown = await requestPasswordReset({ email: ` ${known.toUpperCase()} ` });
    const forUnknown = await requestPasswordReset({ email: unknown });
    // Auth refuses a second email to a real account within a minute: that must not show.
    resetPasswordForEmail.mockResolvedValueOnce({
      data: null,
      error: { code: 'over_email_send_rate_limit', status: 429 },
    });
    const forKnownAgain = await requestPasswordReset({ email: known });
    expect(forKnown).toEqual({ ok: true, data: undefined });
    expect(forUnknown).toEqual(forKnown);
    expect(forKnownAgain).toEqual(forKnown);
    expect(resetPasswordForEmail).toHaveBeenNthCalledWith(1, known, { captchaToken: undefined });
  });

  it('needs the Turnstile pass while Turnstile is on, and hands it to Auth', async () => {
    env.turnstile = { siteKey: 'a site key phrase' };
    expect(await requestPasswordReset({ email: known })).toEqual({
      ok: false,
      failure: 'captcha_failed',
    });
    expect(resetPasswordForEmail).not.toHaveBeenCalled();

    expect(await requestPasswordReset({ email: known, captchaToken: 'a pass phrase' })).toEqual({
      ok: true,
      data: undefined,
    });
    expect(resetPasswordForEmail).toHaveBeenCalledWith(known, { captchaToken: 'a pass phrase' });

    resetPasswordForEmail.mockResolvedValueOnce({ data: null, error: { code: 'captcha_failed' } });
    expect(await requestPasswordReset({ email: known, captchaToken: 'a pass phrase' })).toEqual({
      ok: false,
      failure: 'captcha_failed',
    });
  });

  it('refuses bad input before calling Auth', async () => {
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
    expect(resetPasswordForEmail).not.toHaveBeenCalled();
  });
});

describe('verifyResetCode', () => {
  it('checks the code once and goes on to set a password', async () => {
    expect(await outcome(() => verifyResetCode({ email: known, code: '123456' }))).toEqual({
      redirect: '/set-password',
    });
    expect(verifyOtp).toHaveBeenCalledTimes(1);
    expect(verifyOtp).toHaveBeenCalledWith({ email: known, token: '123456', type: 'recovery' });
  });

  it('answers a wrong code without saying whether the address exists', async () => {
    verifyOtp.mockResolvedValueOnce({ data: null, error: { code: 'otp_expired', status: 403 } });
    const wrong = await outcome(() => verifyResetCode({ email: known, code: '000000' }));
    verifyOtp.mockResolvedValueOnce({ data: null, error: { code: 'otp_expired', status: 403 } });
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

  it('refuses bad input before calling Auth', async () => {
    const bad = [
      { email: known, code: '12345' },
      { email: known, code: '12ab56' },
      { email: 'nope', code: '123456' },
      { email: known, code: '123456', type: 'invite' },
    ];
    for (const input of bad) {
      expect(await outcome(() => verifyResetCode(input))).toMatchObject({ ok: false });
    }
    expect(verifyOtp).not.toHaveBeenCalled();
  });
});
