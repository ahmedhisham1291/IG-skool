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
  signUp: vi.fn<(...args: unknown[]) => Promise<Answer>>(),
  resend: vi.fn<(...args: unknown[]) => Promise<Answer>>(),
  verifyOtp: vi.fn<(...args: unknown[]) => Promise<Answer>>(),
  updateUser: vi.fn<(...args: unknown[]) => Promise<Answer>>(),
  signOut: vi.fn<(...args: unknown[]) => Promise<{ error: { code: string } | null }>>(),
};
let role = 'parent';
let hasSecondStep = false;
let required = true;
const callFunction = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase/functions', () => ({ callFunction }));
vi.mock('./browser-id', () => ({ browserId: async () => 'the id of this browser' }));
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    auth,
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: { role, deactivated_at: null }, error: null }),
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
const SENT = { ok: true, data: undefined };

beforeEach(() => {
  vi.clearAllMocks();
  Object.assign(env, { turnstile: null, parentWeb: true });
  role = 'parent';
  hasSecondStep = false;
  required = true;
  for (const call of [auth.signUp, auth.resend]) call.mockResolvedValue({ data: {}, error: null });
  auth.verifyOtp.mockResolvedValue({ data: { user: { id: 'someone' } }, error: null });
  auth.updateUser.mockResolvedValue({ data: {}, error: null });
  auth.signOut.mockResolvedValue({ error: null });
});

describe('signUp', () => {
  it('sends the email and the password only: a role in the request is refused', async () => {
    await expect(signUp(account)).resolves.toEqual(SENT);
    expect(auth.signUp).toHaveBeenCalledWith({
      email,
      password: phrase,
      options: { captchaToken: undefined },
    });
    auth.signUp.mockClear();
    const forged = { ...account, role: 'admin', data: { role: 'admin' } } as typeof account;
    await expect(signUp(forged)).resolves.toMatchObject({ ok: false });
    expect(auth.signUp).not.toHaveBeenCalled();
  });

  it('says the same for a new address, a registered one and one asked too often', async () => {
    for (const code of [
      undefined,
      'user_already_exists',
      'email_exists',
      'over_email_send_rate_limit',
    ]) {
      auth.signUp.mockResolvedValue({ data: {}, error: code ? { code, status: 422 } : null });
      await expect(signUp(account)).resolves.toEqual(SENT);
    }
  });

  it('refuses a weak, oversized or mistyped password before Auth is asked', async () => {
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
    expect(auth.signUp).not.toHaveBeenCalled();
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
      expect(auth.signUp).not.toHaveBeenCalled();
      // The number is kept for its own step alike for every address, so a cookie tells nothing.
      for (const error of [null, { code: 'over_email_send_rate_limit', status: 429 }]) {
        auth.signUp.mockResolvedValue({ data: {}, error });
        await expect(signUp({ ...account, phone })).resolves.toEqual(SENT);
      }
      expect(keepSignUpPhone.mock.calls).toEqual([['+201001234821'], ['+201001234821']]);
    } finally {
      offer.whatsapp = false;
    }
  });

  it('says so when the password is on a list of leaked ones', async () => {
    const error = { code: 'weak_password', status: 422, reasons: ['pwned'] };
    auth.signUp.mockResolvedValue({ data: {}, error });
    await expect(signUp(account)).resolves.toEqual({ ok: false, failure: 'leaked_password' });
  });

  it('needs the robot check while Turnstile is on, and passes it on', async () => {
    env.turnstile = { siteKey: 'site key' };
    await expect(signUp(account)).resolves.toEqual({ ok: false, failure: 'captcha_failed' });
    await signUp({ ...account, captchaToken: 'a pass' });
    expect(auth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({ options: { captchaToken: 'a pass' } }),
    );
  });

  it('does nothing while the web is closed to parents', async () => {
    env.parentWeb = false;
    for (const answer of [
      await signUp(account),
      await resendEmailCode({ email }),
      await confirmEmailCode({ email, code: '123456' }),
    ]) {
      expect(answer).toEqual({ ok: false, failure: 'not_configured' });
    }
    expect(auth.signUp).not.toHaveBeenCalled();
  });
});

describe('the code from the email', () => {
  it('is sent again with the same answer for every address', async () => {
    await expect(resendEmailCode({ email })).resolves.toEqual(SENT);
    auth.resend.mockResolvedValue({ data: {}, error: { code: 'user_not_found', status: 404 } });
    await expect(resendEmailCode({ email })).resolves.toEqual(SENT);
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

  it('answers one thing for a wrong, used or expired code and for an unknown address', async () => {
    auth.verifyOtp.mockResolvedValue({ data: {}, error: { code: 'otp_expired', status: 403 } });
    for (let i = 0; i < 2; i++) {
      await expect(confirmEmailCode({ email, code: '123456' })).resolves.toEqual({
        ok: false,
        failure: 'code_wrong',
      });
    }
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
