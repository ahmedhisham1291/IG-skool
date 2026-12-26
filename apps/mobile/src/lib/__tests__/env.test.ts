import { parseBuild, parseEnv } from '../env';

describe('parseEnv', () => {
  it('turns every service off when nothing is set', () => {
    expect(parseEnv({})).toEqual({
      supabase: null,
      turnstile: null,
      webUrl: null,
      gallery: false,
      sentry: null,
      signInProviders: [],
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

  it('offers Apple and Google sign-in only when they are named', () => {
    expect(parseEnv({ EXPO_PUBLIC_SIGN_IN_PROVIDERS: ' ' }).signInProviders).toEqual([]);
    expect(parseEnv({ EXPO_PUBLIC_SIGN_IN_PROVIDERS: 'apple, google' }).signInProviders).toEqual([
      'apple',
      'google',
    ]);
    expect(() => parseEnv({ EXPO_PUBLIC_SIGN_IN_PROVIDERS: 'facebook' })).toThrow(
      'EXPO_PUBLIC_SIGN_IN_PROVIDERS',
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

describe('parseBuild', () => {
  // [extra from app.config.ts, the EAS config's project id, the project id push uses]
  const cases: [unknown, unknown, string | null][] = [
    [undefined, undefined, null],
    [{}, undefined, null],
    [{ eas: { projectId: 'from extra' } }, undefined, 'from extra'],
    [{ eas: { projectId: 'from extra' } }, 'from eas', 'from extra'],
    [undefined, 'from eas', 'from eas'],
    [{ eas: {} }, 'from eas', 'from eas'],
    [{ eas: { projectId: null } }, 'from eas', 'from eas'],
    [{ eas: { projectId: '' } }, 'from eas', null],
    [{ eas: { projectId: 7 } }, 'from eas', null],
    [{ eas: null }, '', null],
    [{}, 7, null],
  ];

  it.each(cases)('resolves the EAS project id as push always has (%#)', (extra, eas, id) => {
    expect(parseBuild(extra, eas).easProjectId).toBe(id);
  });

  it('turns Observe on only when the build says true', () => {
    expect(parseBuild({ observe: true }, undefined).observe).toBe(true);
    expect(parseBuild({ observe: 'on' }, undefined).observe).toBe(false);
    expect(parseBuild({ observe: false }, 'from eas').observe).toBe(false);
    expect(parseBuild(undefined, undefined).observe).toBe(false);
  });
});
