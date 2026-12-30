import { AppError } from '@ig-skool/shared';

import { DetailedError } from '@/lib/functions';
import { toAuthError } from '../api/authErrors';
import {
  expectNewSession,
  fetchSecondStep,
  removeMethod,
  sendSignInCode,
  startTotp,
  verifyStep,
} from '../api/mfa';
import { codeFromRedirect } from '../api/oauth';
import { signInWithKidCode } from '../api/kidSignIn';
import { signInAdult } from '../api/auth';
import { resetByWhatsapp } from '../api/recovery';
import { authMessage } from '../model/messages';
import { strings } from '@/strings';

const mockCallFunction = jest.fn();
jest.mock('@/lib/functions', () => {
  const actual = jest.requireActual('@/lib/functions');
  return { ...actual, callFunction: (...a: unknown[]) => mockCallFunction(...a) };
});
jest.mock('@/lib/deviceId', () => ({ getDeviceId: async () => 'device-1234567890abcdef' }));
jest.mock('@/lib/supabase', () => ({ supabase: null }));

type Parse = (data: unknown) => unknown;

describe('signInWithKidCode', () => {
  beforeEach(() => mockCallFunction.mockReset());

  it('sends the code, the device id and the pass, and refuses an odd answer', async () => {
    mockCallFunction.mockImplementation(async (_n: string, _b: unknown, o: { parse: Parse }) =>
      o.parse({ access_token: '' }),
    );
    await expect(signInWithKidCode('48207153', 'a pass')).rejects.toMatchObject({
      code: 'internal',
    });
    expect(mockCallFunction).toHaveBeenCalledWith(
      'kid-sign-in',
      { code: '48207153', device_id: 'device-1234567890abcdef', turnstile_token: 'a pass' },
      expect.anything(),
    );
  });

  it('sends no pass while Turnstile is off, and never a malformed code', async () => {
    mockCallFunction.mockResolvedValue({ access_token: 'a', refresh_token: 'b' });
    await expect(signInWithKidCode('48207153')).rejects.toMatchObject({
      code: 'not_configured',
    });
    expect(mockCallFunction.mock.calls[0][1]).toEqual({
      code: '48207153',
      device_id: 'device-1234567890abcdef',
    });
    await expect(signInWithKidCode('4820 7153')).rejects.toBeDefined();
    expect(mockCallFunction).toHaveBeenCalledTimes(1);
  });

  it('words a code that did not work for the kid', async () => {
    mockCallFunction.mockRejectedValue(new AppError('code_invalid'));
    const error = await signInWithKidCode('00000000').catch((e: unknown) => e);
    expect(authMessage(error, 'kid').message).toBe(strings.auth.signIn.codeInvalid);
    expect(authMessage(new AppError('rate_limited'), 'kid').message).toBe(
      strings.errors.rate_limited,
    );
  });
});

describe('Supabase Auth errors', () => {
  it('keep our own reasons and never the server message', () => {
    const wrong = toAuthError({
      code: 'invalid_credentials',
      status: 400,
      message: 'Invalid login credentials',
    });
    expect(wrong).toBeInstanceOf(DetailedError);
    expect(authMessage(wrong, 'adult')).toEqual({
      message: strings.auth.signIn.failedAdult,
      code: 'SI-101',
    });
    expect(toAuthError({ code: 'otp_expired' }).code).toBe('code_expired');
    expect(toAuthError({ status: 429 }).code).toBe('rate_limited');
    expect(toAuthError({ name: 'AuthRetryableFetchError', status: 0 }).code).toBe('network');
    const odd = toAuthError({ code: 'odd', message: 'leaks input@example.com' });
    expect(odd.code).toBe('internal');
    expect(odd.message).not.toContain('example.com');
  });

  it('answer "not configured" when there is no Supabase project', async () => {
    await expect(signInAdult('a@example.com', 'pw')).rejects.toMatchObject({
      code: 'not_configured',
    });
  });
});

describe('OAuth and TOTP helpers', () => {
  it('accepts only our own redirect with a code', () => {
    expect(codeFromRedirect('igskool://auth/callback?code=abcdef123456')).toBe('abcdef123456');
    expect(codeFromRedirect('evil://auth/callback?code=abcdef123456')).toBeNull();
    expect(codeFromRedirect('igskool://auth/callback?error=denied')).toBeNull();
    expect(codeFromRedirect('igskool://auth/callback?code=<script>')).toBeNull();
  });
});

describe('second step (adr 0026)', () => {
  beforeEach(() => mockCallFunction.mockReset());
  const answer = (data: unknown) =>
    mockCallFunction.mockImplementation(async (_n: string, _b: unknown, o: { parse: Parse }) =>
      o.parse(data),
    );

  it('reads the state from two-step-state, never the aal level', async () => {
    answer({
      strong: false,
      methods: { whatsapp: { masked: '+20 ••• ••• 4821' }, totp: false },
      whatsapp_available: true,
      totp_available: false,
      can_replace_number: true,
    });
    await expect(fetchSecondStep()).resolves.toEqual({
      strong: false,
      required: true,
      hasPhone: true,
      hasTotp: false,
      maskedPhone: '+20 ••• ••• 4821',
      canReplaceNumber: true,
      whatsappAvailable: true,
      totpAvailable: false,
    });
    expect(mockCallFunction).toHaveBeenCalledWith('two-step-state', {}, expect.anything());
  });

  it('makes a parent session the one session, which is then the strong one (docs/adr/0132)', async () => {
    const state = {
      strong: false,
      methods: { whatsapp: null, totp: false },
      second_step_required: false,
      can_claim: true,
      whatsapp_available: false,
      totp_available: false,
    };
    const calls: string[] = [];
    mockCallFunction.mockImplementation(
      async (name: string, body: Record<string, unknown>, o: { parse: Parse }) => {
        calls.push(name);
        if (name === 'parent-session') {
          expect(body).toEqual({ device_id: expect.any(String), platform: 'app' });
          return o.parse({ ok: true });
        }
        const claimed = calls.includes('parent-session');
        return o.parse({ ...state, strong: claimed, can_claim: !claimed });
      },
    );
    await expect(fetchSecondStep()).resolves.toMatchObject({ strong: true, required: false });
    expect(calls).toEqual(['two-step-state', 'parent-session']);
    // Neither strong nor able to become so: an error with a way out, never a waiting screen.
    answer({ ...state, can_claim: false });
    await expect(fetchSecondStep()).rejects.toMatchObject({ code: 'weak_session' });
  });

  it('claims beside the question right after a password, once, and falls back to it (docs/adr/0155)', async () => {
    const state = {
      strong: false,
      methods: { whatsapp: null, totp: false },
      second_step_required: false,
      can_claim: true,
      whatsapp_available: false,
      totp_available: false,
    };
    const calls: string[] = [];
    let refuse = false;
    mockCallFunction.mockImplementation(
      async (name: string, _body: unknown, o: { parse: Parse }) => {
        calls.push(name);
        if (name === 'two-step-state') {
          return o.parse(
            refuse ? { ...state, second_step_required: true, can_claim: false } : state,
          );
        }
        if (refuse) throw new AppError('weak_session');
        return o.parse({ ok: true });
      },
    );
    expectNewSession(true);
    await expect(fetchSecondStep()).resolves.toMatchObject({ strong: true });
    expect([...calls].sort()).toEqual(['parent-session', 'two-step-state']);
    // A parent who still owes a second step, or staff: refused, and sent to that step.
    calls.length = 0;
    refuse = true;
    expectNewSession(true);
    await expect(fetchSecondStep()).resolves.toMatchObject({ strong: false, required: true });
    calls.length = 0;
    await fetchSecondStep();
    expect(calls).toEqual(['two-step-state']);
  });

  it('sends a sign-in code without a number, with the pass while Turnstile is on', async () => {
    answer({ ok: true, masked: '+20 ••• ••• 4821' });
    await expect(sendSignInCode('a pass')).resolves.toBe('+20 ••• ••• 4821');
    expect(mockCallFunction).toHaveBeenCalledWith(
      'two-step-whatsapp',
      { action: 'send', turnstile_token: 'a pass' },
      expect.anything(),
    );
    await sendSignInCode();
    expect(mockCallFunction).toHaveBeenLastCalledWith(
      'two-step-whatsapp',
      { action: 'send' },
      expect.anything(),
    );
  });

  it('verifies a code, removes by kind and refuses an odd set-up answer', async () => {
    answer({ ok: true });
    await verifyStep('totp', '123456');
    expect(mockCallFunction).toHaveBeenCalledWith(
      'two-step-verify',
      { method: 'totp', code: '123456' },
      expect.anything(),
    );
    await expect(verifyStep('totp', '12345')).rejects.toBeTruthy();
    await removeMethod('whatsapp');
    expect(mockCallFunction).toHaveBeenLastCalledWith(
      'two-step-whatsapp',
      { action: 'remove' },
      expect.anything(),
    );
    await expect(startTotp()).rejects.toMatchObject({ code: 'internal' });
  });
});

describe('reset by WhatsApp (docs/adr/0131)', () => {
  it('spends the code once and keeps its ticket while the password is refused', async () => {
    mockCallFunction.mockReset();
    const ticket = 'a1'.repeat(32);
    mockCallFunction
      .mockResolvedValueOnce({ ok: true, ticket })
      .mockRejectedValueOnce(new AppError('password_leaked'))
      .mockResolvedValueOnce({ ok: true });
    const phone = '+201001234821';
    await expect(resetByWhatsapp(phone, '123456', 'Summer sunshine!')).rejects.toMatchObject({
      code: 'password_leaked',
    });
    await resetByWhatsapp(phone, '123456', 'Tall green river boats!');
    expect(mockCallFunction.mock.calls.map((c) => c[1].action)).toEqual([
      'verify',
      'finish',
      'finish',
    ]);
    expect(mockCallFunction.mock.calls[2][1]).toEqual({
      action: 'finish',
      ticket,
      password: 'Tall green river boats!',
    });
  });
});
