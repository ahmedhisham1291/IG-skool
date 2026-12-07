import { parseEnv } from '../env';

describe('parseEnv', () => {
  it('turns every service off when nothing is set', () => {
    expect(parseEnv({})).toEqual({
      supabase: null,
      turnstile: null,
      webUrl: null,
      gallery: false,
      sentry: null,
    });
  });

  it('treats empty values from .env.example as missing', () => {
    const env = parseEnv({ EXPO_PUBLIC_SUPABASE_URL: '', EXPO_PUBLIC_SUPABASE_ANON_KEY: ' ' });
    expect(env.supabase).toBeNull();
  });

  it('reads a configured service', () => {
    const env = parseEnv({
      EXPO_PUBLIC_SUPABASE_URL: 'https://project.supabase.co',
      EXPO_PUBLIC_SUPABASE_ANON_KEY: 'publishable',
      EXPO_PUBLIC_WEB_URL: 'https://igskool.example',
    });
    expect(env.supabase).toEqual({ url: 'https://project.supabase.co', anonKey: 'publishable' });
    expect(env.webUrl).toBe('https://igskool.example');
  });

  it('keeps a service off when only part of it is set', () => {
    expect(parseEnv({ EXPO_PUBLIC_SUPABASE_URL: 'https://p.supabase.co' }).supabase).toBeNull();
  });

  it('turns the gallery on in development or with EXPO_PUBLIC_GALLERY=1 only', () => {
    expect(parseEnv({}, true).gallery).toBe(true);
    expect(parseEnv({ EXPO_PUBLIC_GALLERY: '1' }).gallery).toBe(true);
    expect(parseEnv({ EXPO_PUBLIC_GALLERY: 'yes' }).gallery).toBe(false);
  });

  it('refuses a malformed value and names the variable only', () => {
    expect(() => parseEnv({ EXPO_PUBLIC_SUPABASE_URL: 'not a url' })).toThrow(
      'Invalid environment variables: EXPO_PUBLIC_SUPABASE_URL',
    );
  });

  it('turns Sentry on with a DSN and refuses one that is not a DSN', () => {
    const dsn = 'https://publicpart@o1.ingest.example.io/42';
    expect(parseEnv({ EXPO_PUBLIC_SENTRY_DSN: dsn }).sentry).toEqual({ dsn });
    expect(() => parseEnv({ EXPO_PUBLIC_SENTRY_DSN: 'not a dsn' })).toThrow(
      'EXPO_PUBLIC_SENTRY_DSN',
    );
  });
});
