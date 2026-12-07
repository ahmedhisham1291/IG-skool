import { AppError } from '@ig-skool/shared';

import { DetailedError } from '@/lib/functions';
import { toAuthError } from '../api/client';
import { svgFromQr } from '../api/mfa';
import { codeFromRedirect } from '../api/oauth';
import { registerSession } from '../api/registerSession';
import { signInKid } from '../api/auth';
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

describe('registerSession', () => {
  beforeEach(() => mockCallFunction.mockReset());

  it('sends the Turnstile pass with a WhatsApp request only', async () => {
    mockCallFunction.mockImplementation(async (_n: string, _b: unknown, o: { parse: Parse }) =>
      o.parse({ status: 'code_required', whatsapp_available: true, sent_to: null }),
    );
    await registerSession({ sendWhatsapp: true, captchaToken: 'a pass' });
    await registerSession({ code: '123456', captchaToken: 'a pass' });
    expect(mockCallFunction.mock.calls[0][1]).toEqual({
      device_id: 'device-1234567890abcdef',
      send_whatsapp: true,
      captcha_token: 'a pass',
    });
    expect(mockCallFunction.mock.calls[1][1]).toEqual({
      device_id: 'device-1234567890abcdef',
      code: '123456',
    });
  });

  it('sends the device id and reads "registered"', async () => {
    mockCallFunction.mockImplementation(async (_n: string, _b: unknown, o: { parse: Parse }) =>
      o.parse({ status: 'registered' }),
    );
    await expect(registerSession()).resolves.toEqual({ status: 'registered' });
    expect(mockCallFunction).toHaveBeenCalledWith(
      'register-session',
      { device_id: 'device-1234567890abcdef' },
      expect.anything(),
    );
  });

  it('sends a code, or asks for WhatsApp, never both', async () => {
    mockCallFunction.mockImplementation(async (_n: string, _b: unknown, o: { parse: Parse }) =>
      o.parse({ status: 'code_required', whatsapp_available: true, sent_to: '+20 ••• 4821' }),
    );
    await registerSession({ code: '123456' });
    expect(mockCallFunction.mock.calls[0][1]).toEqual({
      device_id: 'device-1234567890abcdef',
      code: '123456',
    });
    const device = await registerSession({ sendWhatsapp: true });
    expect(mockCallFunction.mock.calls[1][1]).toEqual({
      device_id: 'device-1234567890abcdef',
      send_whatsapp: true,
    });
    expect(device).toEqual({
      status: 'code_required',
      whatsappAvailable: true,
      sentTo: '+20 ••• 4821',
    });
  });

  it('refuses an answer outside the contract', async () => {
    mockCallFunction.mockImplementation(async (_n: string, _b: unknown, o: { parse: Parse }) =>
      o.parse({ status: 'maybe' }),
    );
    await expect(registerSession()).rejects.toMatchObject({ code: 'internal' });
  });

  it("passes the function's code errors through for the screen", async () => {
    mockCallFunction.mockRejectedValue(new AppError('code_locked'));
    const error = await registerSession({ code: '000000' }).catch((e: unknown) => e);
    expect(authMessage(error, 'kid')).toBe(strings.errors.code_locked);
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
    expect(authMessage(wrong, 'kid')).toBe(strings.auth.signIn.failed);
    expect(authMessage(wrong, 'adult')).toBe(strings.auth.signIn.failedAdult);
    expect(toAuthError({ code: 'otp_expired' }).code).toBe('code_expired');
    expect(toAuthError({ status: 429 }).code).toBe('rate_limited');
    expect(toAuthError({ name: 'AuthRetryableFetchError', status: 0 }).code).toBe('network');
    const odd = toAuthError({ code: 'odd', message: 'leaks input@example.com' });
    expect(odd.code).toBe('internal');
    expect(odd.message).not.toContain('example.com');
  });

  it('answer "not configured" when there is no Supabase project', async () => {
    await expect(signInKid('omar', 'pw')).rejects.toMatchObject({ code: 'not_configured' });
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
