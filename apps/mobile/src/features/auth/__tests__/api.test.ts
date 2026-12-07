import { AppError } from '@ig-skool/shared';

import { DetailedError } from '@/lib/functions';
import { toAuthError } from '../api/client';
import { svgFromQr } from '../api/mfa';
import { codeFromRedirect } from '../api/oauth';
import { signInWithKidCode } from '../api/kidSignIn';
import { signInAdult } from '../api/auth';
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
    expect(authMessage(error, 'kid')).toBe(strings.auth.signIn.codeInvalid);
    expect(authMessage(new AppError('rate_limited'), 'kid')).toBe(strings.errors.rate_limited);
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
    expect(authMessage(wrong, 'adult')).toBe(strings.auth.signIn.failedAdult);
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

  it('draws the QR code from raw SVG or a data URL', () => {
    const svg = '<svg viewBox="0 0 1 1"></svg>';
    expect(svgFromQr(svg)).toBe(svg);
    expect(svgFromQr(`data:image/svg+xml;utf-8,${svg}`)).toBe(svg);
    expect(svgFromQr(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)).toBe(svg);
  });
});
