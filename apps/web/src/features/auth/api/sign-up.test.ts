import { AppError } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// A parent's new account on the web (docs/adr/0122): the shared password policy, the robot
// check, and answers that never say whether an address is registered.
vi.mock('server-only', () => ({}));
vi.mock('@/lib/logger', () => ({ logger: { error: vi.fn() } }));
const env = vi.hoisted(() => ({
  supabase: { url: 'https://abc.supabase.co', anonKey: 'anon value' },
  turnstile: null as { siteKey: string } | null,
  parentWeb: true,
}));
vi.mock('@/lib/env', () => ({ env }));
const offer = vi.hoisted(() => ({ whatsapp: false }));
vi.mock('./queries', () => ({ isWhatsappOffered: async () => offer.whatsapp }));
const keepSignUpPhone = vi.hoisted(() => vi.fn());
vi.mock('./sign-up-phone', () => ({ keepSignUpPhone, forgetSignUpPhone: vi.fn() }));
vi.mock('next/navigation', () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));

type Answer = { data: unknown; error: { code?: string; status?: number } | null };
const auth = {
  setSession: vi.fn<(...args: unknown[]) => Promise<Answer>>(),
  updateUser: vi.fn<(...args: unknown[]) => Promise<Answer>>(),
  signOut: vi.fn<(...args: unknown[]) => Promise<{ error: { code: string } | null }>>(),
};
let role = 'parent';
/** The database's answer when it cannot be reached; null while it answers. */
let outage: { code: string } | null = null;
let hasSecondStep = false;
let required = true;
/** Our functions: parent-session, and email-code apart. */
const callFunction = vi.hoisted(() => vi.fn());
const emailCode = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase/functions', () => ({
  callFunction: (...args: unknown[]) =>
    args[1] === 'email-code' ? emailCode(args[2]) : callFunction(...args),
}));
vi.mock('./browser-id', () => ({ browserId: async () => 'the id of this browser' }));
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    auth,
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () =>
            outage
              ? { data: null, error: outage }
              : { data: { role, deactivated_at: null }, error: null },
        }),
      }),
    }),
    rpc: async () => ({
      data: [
        { role, strong: false, has_second_step: hasSecondStep, second_step_required: required },
      ],
      error: null,
    }),
  }),
}));

const { confirmEmailCode, resendEmailCode, signUp } = await import('./sign-up');

const email = 'nadia@example.com';
const phrase = 'Quiet harbour lantern! 4817';
const account = { email, password: phrase, confirm: phrase };
const tokens = { access_token: 'an access phrase', refresh_token: 'a refresh phrase' };
const SENT = { ok: true, data: undefined };

beforeEach(() => {
  vi.clearAllMocks();
  Object.assign(env, { turnstile: null, parentWeb: true });
  role = 'parent';
  outage = null;
  hasSecondStep = false;
  required = true;
  emailCode.mockImplementation(async (body: { action: string }) =>
    body.action === 'start' ? { ok: true } : tokens,
  );
  auth.setSession.mockResolvedValue({ data: { user: { id: 'someone' } }, error: null });
  auth.updateUser.mockResolvedValue({ data: {}, error: null });
  auth.signOut.mockResolvedValue({ error: null });
});

describe('signUp', () => {
  it('asks for a code with the email only: a role in the request is refused', async () => {
    await expect(signUp(account)).resolves.toEqual(SENT);
    // The password waits in the page: the account is made at the right code (docs/adr/0136).
    expect(emailCode.mock.calls).toEqual([[{ action: 'start', purpose: 'sign_up', email }]]);
    emailCode.mockClear();
    const forged = { ...account, role: 'admin', data: { role: 'admin' } } as typeof account;
    await expect(signUp(forged)).resolves.toMatchObject({ ok: false });
    expect(emailCode).not.toHaveBeenCalled();
  });

  it('says how long a lock lasts and that codes were asked for too often', async () => {
    emailCode.mockRejectedValueOnce(
      new AppError('email_code_locked', undefined, { retryAfterS: 601 }),
    );
    await expect(signUp(account)).resolves.toEqual({
      ok: false,
      failure: 'email_code_locked',
      minutes: 11,
    });
    emailCode.mockRejectedValueOnce(new AppError('rate_limited'));
    await expect(signUp(account)).resolves.toEqual({ ok: false, failure: 'rate_limited' });
    emailCode.mockRejectedValueOnce(new AppError('not_configured'));
    await expect(signUp(account)).resolves.toMatchObject({ ok: false, failure: 'email_failed' });
    // The website went live before its server had the function (27 December 2026).
    emailCode.mockRejectedValueOnce(new AppError('unavailable', 'status 404'));
    await expect(signUp(account)).resolves.toEqual({
      ok: false,
      failure: 'sign_up_unavailable',
      ref: expect.stringMatching(/^[A-Z]{6}$/),
    });
  });

  it('refuses a weak, oversized or mistyped password before a code is asked for', async () => {
    const long = 'q'.repeat(100_000);
    for (const [password, confirm] of [
      ['short', 'short'],
      ['quiet harbour lantern 4817', 'quiet harbour lantern 4817'],
      [long, long],
      ['Nadia! nadia 12', 'Nadia! nadia 12'],
      [phrase, `${phrase}!`],
    ] as const) {
      const answer = await signUp({ email, password, confirm });
      expect(answer).toEqual({ ok: false, failure: 'weak_password' });
    }
    expect(emailCode).not.toHaveBeenCalled();
  });

  it('lets the server, not the request, say whether a number is needed (docs/adr/0131)', async () => {
    const phone = '+20 100 123 4821';
    // Not offered: a number in the request is refused, not kept.
    await expect(signUp({ ...account, phone })).resolves.toMatchObject({ ok: false });
    offer.whatsapp = true;
    try {
      for (const missing of [account, { ...account, phone: '' }]) {
        await expect(signUp(missing)).resolves.toEqual({ ok: false, failure: 'phone_invalid' });
      }
      expect(emailCode).not.toHaveBeenCalled();
      // The number is kept for its own step alike for every address, so a cookie tells nothing.
      await expect(signUp({ ...account, phone })).resolves.toEqual(SENT);
      emailCode.mockRejectedValueOnce(new AppError('rate_limited'));
      await expect(signUp({ ...account, phone })).resolves.toMatchObject({ ok: false });
      expect(keepSignUpPhone.mock.calls).toEqual([['+201001234821'], ['+201001234821']]);
    } finally {
      offer.whatsapp = false;
    }
  });

  it('needs the robot check while Turnstile is on, and passes it on', async () => {
    env.turnstile = { siteKey: 'site key' };
    await expect(signUp(account)).resolves.toEqual({ ok: false, failure: 'captcha_failed' });
    await signUp({ ...account, captchaToken: 'a pass' });
    expect(emailCode).toHaveBeenLastCalledWith(
      expect.objectContaining({ turnstile_token: 'a pass' }),
    );
    // The code is checked behind the robot check too.
    const typed = { email, code: '123456' };
    await expect(confirmEmailCode(typed)).resolves.toEqual({
      ok: false,
      failure: 'captcha_failed',
    });
    await expect(confirmEmailCode({ ...typed, captchaToken: 'another' })).rejects.toThrow();
    expect(emailCode).toHaveBeenLastCalledWith({
      action: 'check',
      purpose: 'sign_up',
      ...typed,
      turnstile_token: 'another',
    });
    expect(auth.setSession).toHaveBeenCalledWith(tokens);
  });

  it('does nothing while the web is closed to parents', async () => {
    env.parentWeb = false;
    for (const answer of [
      await signUp(account),
      await resendEmailCode({ email }),
      await confirmEmailCode({ email, code: '123456' }),
    ]) {
      expect(answer).toMatchObject({ ok: false, failure: 'not_configured' });
    }
    expect(emailCode).not.toHaveBeenCalled();
  });
});

describe('the code from the email', () => {
  it('is sent again the same way', async () => {
    await expect(resendEmailCode({ email })).resolves.toEqual(SENT);
    expect(emailCode).toHaveBeenCalledWith({ action: 'start', purpose: 'sign_up', email });
  });

  it('leads to the second step: set-up for a new account, the code for one that has it', async () => {
    await expect(confirmEmailCode({ email, code: '123456', password: phrase })).rejects.toThrow(
      'redirect:/sign-in/setup',
    );
    hasSecondStep = true;
    await expect(confirmEmailCode({ email, code: '123456', password: phrase })).rejects.toThrow(
      'redirect:/sign-in/verify',
    );
  });

  it('leads straight in while parents have no second step, on the one session', async () => {
    required = false;
    callFunction.mockResolvedValueOnce({ ok: true });
    await expect(confirmEmailCode({ email, code: '123456', password: phrase })).rejects.toThrow(
      'redirect:/family',
    );
    expect(callFunction.mock.calls[0]?.slice(1, 3)).toEqual([
      'parent-session',
      { device_id: 'the id of this browser', platform: 'web' },
    ]);
    // It could not become the one session: signed out, never left half in.
    callFunction.mockRejectedValueOnce(new AppError('weak_session'));
    await expect(confirmEmailCode({ email, code: '123456', password: phrase })).resolves.toEqual({
      ok: false,
      failure: 'session_expired',
    });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('makes the password that of the person who has the code, and ends every other session', async () => {
    const typed = { email, code: '123456', password: phrase };
    await expect(confirmEmailCode(typed)).rejects.toThrow('redirect:/sign-in/setup');
    expect(auth.updateUser).toHaveBeenCalledWith({ password: phrase });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'others' });
    // A second try after only the sign-out failed: Auth says it is the same one.
    const same = { code: 'same_password', status: 422 };
    auth.updateUser.mockResolvedValue({ data: {}, error: same });
    await expect(confirmEmailCode(typed)).rejects.toThrow('redirect:/sign-in/setup');
  });

  it('does not go on while another session of the account may live', async () => {
    required = false;
    auth.signOut.mockResolvedValue({ error: { code: 'unexpected_failure' } });
    await expect(confirmEmailCode({ email, code: '123456', password: phrase })).rejects.toThrow(
      'redirect:/set-password',
    );
    expect(callFunction).not.toHaveBeenCalled();
  });

  it('never goes on with a password that was not set: one is chosen first', async () => {
    required = false;
    // The page no longer holds it, or a caller sends one the policy refuses.
    for (const password of [undefined, 'short', 'Nadia! nadia 12']) {
      await expect(confirmEmailCode({ email, code: '123456', password })).rejects.toThrow(
        'redirect:/set-password',
      );
    }
    expect(auth.updateUser).not.toHaveBeenCalled();
    auth.updateUser.mockResolvedValue({ data: {}, error: { status: 500 } });
    await expect(confirmEmailCode({ email, code: '123456', password: phrase })).rejects.toThrow(
      'redirect:/set-password',
    );
    expect(callFunction).not.toHaveBeenCalled();
  });

  it('opens nothing with a wrong or an old code, or while codes are locked', async () => {
    const lock = new AppError('email_code_locked', undefined, { retryAfterS: 900 });
    for (const [error, expected] of [
      [new AppError('code_invalid'), { failure: 'code_wrong' }],
      [new AppError('code_expired'), { failure: 'code_expired' }],
      [lock, { failure: 'email_code_locked', minutes: 15 }],
    ] as const) {
      emailCode.mockRejectedValueOnce(error);
      const answer = await confirmEmailCode({ email, code: '123456', password: phrase });
      expect(answer).toEqual({ ok: false, ...expected });
    }
    expect(auth.setSession).not.toHaveBeenCalled();
  });

  it('keeps the parent signed in through an outage: the code is spent', async () => {
    outage = { code: 'PGRST000' };
    const answer = await confirmEmailCode({ email, code: '123456', password: phrase });
    expect(answer).toEqual({
      ok: false,
      failure: 'unavailable',
      ref: expect.stringMatching(/^[A-Z]{6}$/),
      goOn: '/set-password',
    });
    expect(auth.signOut).not.toHaveBeenCalled();
  });

  it('signs a kid out again', async () => {
    role = 'kid';
    await expect(confirmEmailCode({ email, code: '123456' })).resolves.toEqual({
      ok: false,
      failure: 'no_web_access',
    });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });
});
