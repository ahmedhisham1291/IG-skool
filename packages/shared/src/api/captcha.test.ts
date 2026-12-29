import { describe, expect, it } from 'vitest';
import { parseCaptchaMessage, turnstileSiteKeySchema } from './captcha.ts';

describe('captcha messages', () => {
  it('reads the four messages of the Turnstile page', () => {
    expect(
      parseCaptchaMessage(JSON.stringify({ source: 'igs-captcha', type: 'token', token: 'pass' })),
    ).toEqual({ source: 'igs-captcha', type: 'token', token: 'pass' });
    expect(parseCaptchaMessage('{"source":"igs-captcha","type":"expired"}')?.type).toBe('expired');
    expect(parseCaptchaMessage('{"source":"igs-captcha","type":"error"}')?.type).toBe('error');
    expect(parseCaptchaMessage('{"source":"igs-captcha","type":"interactive"}')).toEqual({
      source: 'igs-captcha',
      type: 'interactive',
    });
    expect(parseCaptchaMessage('{"source":"igs-captcha","type":"tapped"}')?.type).toBe('tapped');
  });

  it('ignores anything else', () => {
    expect(parseCaptchaMessage('not json')).toBeNull();
    expect(parseCaptchaMessage('{"type":"token","token":"pass"}')).toBeNull();
    expect(
      parseCaptchaMessage('{"source":"igs-captcha","type":"token","token":"pass","url":"x"}'),
    ).toBeNull();
    expect(parseCaptchaMessage('{"source":"igs-captcha","type":"navigate"}')).toBeNull();
    expect(parseCaptchaMessage('x'.repeat(5000))).toBeNull();
  });

  it('accepts only site-key shaped values', () => {
    expect(turnstileSiteKeySchema.safeParse('1x00000000000000000000AA').success).toBe(true);
    expect(turnstileSiteKeySchema.safeParse('"><script>').success).toBe(false);
  });
});
