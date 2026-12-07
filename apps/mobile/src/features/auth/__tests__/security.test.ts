import { allowNavigation, captchaConfig, readCaptchaMessage } from '../model/captcha';
import { reasonFromSupabaseCode, sharedCodeFromSupabase } from '../model/errors';
import { canOpenSecurity, SECURITY_ROUTES } from '../model/route';
import { canRemove, changePasswordSchema, hasMethod, type Method } from '../model/security';
import type { Gate } from '../model/types';

const SITE = '1x00000000000000000000AA';

describe('captcha', () => {
  const config = captchaConfig('https://panel.example.com/', SITE)!;

  it('is off unless both the web address and a valid site key are set', () => {
    expect(captchaConfig(null, SITE)).toBeNull();
    expect(captchaConfig('https://panel.example.com', null)).toBeNull();
    expect(captchaConfig('https://panel.example.com', '"><script>')).toBeNull();
    expect(config).toEqual({
      origin: 'https://panel.example.com',
      pageUrl: `https://panel.example.com/captcha?sitekey=${SITE}`,
    });
  });

  it('lets the WebView open only the captcha page and Cloudflare frames', () => {
    expect(allowNavigation(config, config.pageUrl, true)).toBe(true);
    expect(allowNavigation(config, 'https://panel.example.com/sign-in', true)).toBe(false);
    expect(allowNavigation(config, 'https://evil.example.com/captcha', true)).toBe(false);
    expect(allowNavigation(config, 'https://challenges.cloudflare.com/x', true)).toBe(false);
    expect(allowNavigation(config, 'https://challenges.cloudflare.com/cdn-cgi/x', false)).toBe(
      true,
    );
    expect(allowNavigation(config, 'https://evil.example.com/', false)).toBe(false);
  });

  it('reads only our messages from the captcha page', () => {
    const data = JSON.stringify({ source: 'igs-captcha', type: 'token', token: 'pass' });
    expect(readCaptchaMessage(config, { url: config.pageUrl, data })).toEqual({
      source: 'igs-captcha',
      type: 'token',
      token: 'pass',
    });
    expect(
      readCaptchaMessage(config, { url: 'https://evil.example.com/captcha', data }),
    ).toBeNull();
    expect(
      readCaptchaMessage(config, { url: config.pageUrl, data: '{"type":"navigate"}' }),
    ).toBeNull();
  });
});

describe('security', () => {
  const app: Method = { factorId: 'a', kind: 'totp', maskedPhone: null };
  const wa: Method = { factorId: 'b', kind: 'whatsapp', maskedPhone: '+20 ••• ••• 4821' };

  it('never removes the last second step', () => {
    expect(canRemove([app], 'a')).toBe(false);
    expect(canRemove([app, wa], 'b')).toBe(true);
    expect(hasMethod([wa], 'totp')).toBe(false);
  });

  it('checks the new password with the shared policy and needs the current one', () => {
    const schema = changePasswordSchema({ firstName: 'Mona' });
    expect(schema.safeParse({ current: '', password: 'tall green river boats' }).success).toBe(
      false,
    );
    expect(schema.safeParse({ current: 'x', password: 'mona and the river' }).success).toBe(false);
    expect(schema.safeParse({ current: 'x', password: 'tall green river boats' }).success).toBe(
      true,
    );
  });

  it('opens only for a strong parent or teacher', () => {
    const strong = {
      status: 'signedIn',
      secondStep: {
        current: 'aal2',
        next: 'aal2',
        hasPhone: false,
        hasTotp: true,
        maskedPhone: null,
      },
      device: null,
      whatsappAvailable: false,
    } as const;
    expect(canOpenSecurity({ ...strong, role: 'parent' } as Gate)).toBe(true);
    expect(canOpenSecurity({ ...strong, role: 'teacher' } as Gate)).toBe(true);
    expect(canOpenSecurity({ ...strong, role: 'admin' } as Gate)).toBe(false);
    expect(
      canOpenSecurity({ ...strong, role: 'kid', device: { status: 'registered' } } as Gate),
    ).toBe(false);
    const weak = {
      ...strong,
      role: 'parent',
      secondStep: { ...strong.secondStep, current: 'aal1' },
    };
    expect(canOpenSecurity(weak as Gate)).toBe(false);
    expect(canOpenSecurity({ status: 'signedOut' })).toBe(false);
    expect(SECURITY_ROUTES.security).toBe('/security');
  });

  it('maps the new Auth answers', () => {
    expect(sharedCodeFromSupabase('captcha_failed')).toBe('captcha_failed');
    expect(sharedCodeFromSupabase('mfa_verification_rejected')).toBe('code_locked');
    expect(reasonFromSupabaseCode('current_password_mismatch')).toBe('current_password_wrong');
    expect(reasonFromSupabaseCode('reauthentication_needed')).toBe('reauthentication_needed');
  });
});
