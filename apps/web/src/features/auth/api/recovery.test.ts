import { AppError } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Sign-in by WhatsApp number and the reset by a WhatsApp code (docs/adr/0130), as server actions.
vi.mock('server-only', () => ({}));
const env = vi.hoisted(() => ({
  supabase: { url: 'https://abc.supabase.co', anonKey: 'anon value' },
  turnstile: null as { siteKey: string } | null,
  parentWeb: true,
}));
vi.mock('@/lib/env', () => ({ env }));
const forgetSignUpPhone = vi.hoisted(() => vi.fn());
vi.mock('./sign-up-phone', () => ({ forgetSignUpPhone }));
vi.mock('next/navigation', () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
const profile = { role: 'parent' };
const auth = {
  setSession: vi.fn(async () => ({ data: { user: { id: 'parent-id' } }, error: null })),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(async () => ({ error: null })),
};
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    auth,
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: { role: profile.role, deactivated_at: null } }),
        }),
      }),
    }),
    rpc: async () => ({
      data: [{ role: 'parent', strong: false, has_second_step: true }],
      error: null,
    }),
  }),
}));
const callFunction = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase/functions', () => ({ callFunction }));

import { signIn } from './actions';
import { finishPhoneReset, requestPhoneReset, signInByNumber, verifyPhoneReset } from './recovery';

const phone = '+20 100 123 4821';
const ticket = 'a1'.repeat(32);
const password = 'Tall green river boats!';

beforeEach(() => {
  vi.clearAllMocks();
  env.parentWeb = true;
  env.turnstile = null;
  profile.role = 'parent';
});

const tokens = { access_token: 'one', refresh_token: 'two' };
const signedIn = { data: { user: { id: 'parent-id' } }, error: null };
const byEmail = () => signIn({ email: 'mona@example.com', password });
const byNumber = () => signInByNumber({ phone, password });
const BOTH = [
  ['email', byEmail],
  ['number', byNumber],
] as const;

describe('the two ways of the first step', () => {
  beforeEach(() => {
    callFunction.mockResolvedValue(tokens);
    auth.signInWithPassword.mockResolvedValue(signedIn);
  });

  it('keep the tokens on the server and go on to the second step', async () => {
    await expect(byNumber()).rejects.toThrow('redirect:/sign-in/verify');
    expect(callFunction.mock.calls[0]?.slice(1, 3)).toEqual([
      'phone-sign-in',
      { phone: '+201001234821', password },
    ]);
    expect(auth.setSession).toHaveBeenCalledWith(tokens);
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
    await expect(byEmail()).rejects.toThrow('redirect:/sign-in/verify');
  });

  it.each(BOTH)('by %s: without a robot pass nobody is asked', async (_way, way) => {
    env.turnstile = { siteKey: 'site' };
    expect(await way()).toEqual({ ok: false, failure: 'captcha_failed' });
    expect(callFunction).not.toHaveBeenCalled();
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it.each(BOTH)('by %s: a role with no place on the web is signed out', async (_way, way) => {
    profile.role = 'kid';
    expect(await way()).toEqual({ ok: false, failure: 'no_web_access' });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it.each(BOTH)('by %s: a number left by a sign-up is forgotten', async (_way, way) => {
    await expect(way()).rejects.toThrow('redirect:/sign-in/verify');
    expect(forgetSignUpPhone).toHaveBeenCalledOnce();
  });

  it('take only their own kind, whatever a caller sends', async () => {
    for (const odd of [
      { email: phone, password },
      { identifier: { kind: 'phone', phone }, password },
      { email: 'mona@example.com', phone, password },
      { email: 'mona@example.com', password, kind: 'phone' },
    ]) {
      expect(await signIn(odd as never)).toMatchObject({ failure: 'invalid_credentials' });
    }
    for (const odd of [
      { phone: 'mona@example.com', password },
      { email: 'mona@example.com', password },
      { phone, password, kind: 'email' },
      { phone, password, checked: true },
      { phone: '', password },
    ]) {
      expect(await signInByNumber(odd as never)).toMatchObject({ failure: 'number_or_password' });
    }
    expect(callFunction).not.toHaveBeenCalled();
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it('has one answer for an unknown number and a wrong password', async () => {
    callFunction.mockRejectedValue(new AppError('credentials_wrong'));
    expect(await byNumber()).toEqual({ ok: false, failure: 'number_or_password' });
  });
});

describe('reset by WhatsApp', () => {
  it('asks, checks the code for a ticket, and sets the password with it', async () => {
    callFunction.mockResolvedValueOnce({ ok: true });
    expect(await requestPhoneReset({ phone })).toEqual({ ok: true, data: undefined });
    callFunction.mockResolvedValueOnce({ ok: true, ticket });
    expect(await verifyPhoneReset({ phone, code: '123456' })).toEqual({
      ok: true,
      data: { ticket },
    });
    callFunction.mockResolvedValueOnce({ ok: true });
    await expect(finishPhoneReset({ ticket, password, confirm: password })).rejects.toThrow(
      'redirect:/sign-in?reason=password_saved',
    );
    expect(callFunction.mock.calls.map((c) => c[2].action)).toEqual(['start', 'verify', 'finish']);
  });

  it('refuses a weak password, a mismatch and an odd ticket before asking the server', async () => {
    const weak = 'Summer sunshine!';
    expect(await finishPhoneReset({ ticket, password: weak, confirm: weak })).toMatchObject({
      failure: 'weak_password',
    });
    expect(await finishPhoneReset({ ticket, password, confirm: weak })).toMatchObject({
      failure: 'weak_password',
    });
    expect(await finishPhoneReset({ ticket: 'odd', password, confirm: password })).toMatchObject({
      failure: 'code_expired',
    });
    expect(callFunction).not.toHaveBeenCalled();
  });

  it('says a leaked password is leaked, and asks for the robot check while it is on', async () => {
    callFunction.mockRejectedValueOnce(new AppError('password_leaked'));
    expect(await finishPhoneReset({ ticket, password, confirm: password })).toMatchObject({
      failure: 'leaked_password',
    });
    env.turnstile = { siteKey: 'site' };
    expect(await requestPhoneReset({ phone })).toMatchObject({ failure: 'captcha_failed' });
  });

  it('is off while parents are not welcome on the web', async () => {
    env.parentWeb = false;
    expect(await byNumber()).toMatchObject({ failure: 'not_configured' });
    expect(await requestPhoneReset({ phone })).toMatchObject({ failure: 'not_configured' });
  });
});
