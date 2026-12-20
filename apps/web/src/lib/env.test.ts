import { describe, expect, it } from 'vitest';
import { parseEnv } from './env';

describe('parseEnv', () => {
  it('turns every service off when nothing is set', () => {
    expect(parseEnv({})).toEqual({
      supabase: null,
      turnstile: null,
      sentry: null,
      appName: 'IG Skoool',
      gallery: false,
    });
  });

  it('reads a configured service and treats blank values as missing', () => {
    const env = parseEnv({
      NEXT_PUBLIC_SUPABASE_URL: 'https://project.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'publishable',
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: '',
      APP_NAME: 'Maths Room',
    });
    expect(env.supabase).toEqual({ url: 'https://project.supabase.co', anonKey: 'publishable' });
    expect(env.turnstile).toBeNull();
    expect(env.appName).toBe('Maths Room');
  });

  it('turns the gallery on only with the exact value "on"', () => {
    expect(parseEnv({ WEB_GALLERY: 'on' }).gallery).toBe(true);
    expect(parseEnv({ WEB_GALLERY: 'yes' }).gallery).toBe(false);
  });

  it('keeps a service off when only part of it is set', () => {
    expect(parseEnv({ NEXT_PUBLIC_SUPABASE_ANON_KEY: 'k' }).supabase).toBeNull();
  });

  it('refuses a malformed value and names the variable only', () => {
    expect(() => parseEnv({ SENTRY_DSN: 'ftp://x' })).toThrow(
      'Invalid environment variables: SENTRY_DSN',
    );
  });
});
