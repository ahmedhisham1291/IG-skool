import { describe, expect, it } from 'vitest';
import { parseEnv } from './env';

describe('parseEnv', () => {
  it('turns every service off when nothing is set', () => {
    expect(parseEnv({})).toEqual({
      supabase: null,
      turnstile: null,
      sentry: null,
      appName: 'IG-Skool',
      gallery: false,
      parentWeb: false,
      stores: { apple: null, google: null },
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

  it('opens the web to parents only with the exact value "on"', () => {
    expect(parseEnv({ PARENT_WEB: 'on' }).parentWeb).toBe(true);
    expect(parseEnv({ PARENT_WEB: 'true' }).parentWeb).toBe(false);
  });

  it("takes a store link only on that store's own host", () => {
    const apple = 'https://apps.apple.com/eg/app/ig-skool/id1';
    expect(parseEnv({ APP_STORE_URL: apple }).stores).toEqual({ apple, google: null });
    const google = 'https://play.google.com/store/apps/details?id=com.igskool.app';
    expect(parseEnv({ PLAY_STORE_URL: google }).stores).toEqual({ apple: null, google });
    for (const bad of [
      google,
      'http://apps.apple.com/x',
      'https://apps.apple.com.evil.test/x',
      'https://evilapple.com/x',
      'https://appsxapple.com/x',
      'https://evil.apps.apple.com/x',
      'https://apps.apple.com@evil.test/x',
      'https://someone@apps.apple.com/x',
      'https://apps.apple.com:8443/x',
      'https://evil.test/?to=https://apps.apple.com/x',
      'javascript:1',
      'apps.apple.com/x',
    ])
      expect(() => parseEnv({ APP_STORE_URL: bad }), bad).toThrow('APP_STORE_URL');
    for (const bad of [
      apple,
      'https://play.google.com@evil.test/x',
      'https://play.google.com.evil.test/x',
      'https://playxgoogle.com/x',
    ])
      expect(() => parseEnv({ PLAY_STORE_URL: bad }), bad).toThrow('PLAY_STORE_URL');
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
