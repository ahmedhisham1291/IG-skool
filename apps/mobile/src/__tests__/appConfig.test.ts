import { buildConfig, codeSigningOf, googleServicesOf, identity } from '../../app.config';

describe('app config', () => {
  // docs/adr/0073: system picture-in-picture stays off; the username cannot follow the video there.
  it('keeps system picture-in-picture and background playback off', () => {
    const video = buildConfig({}).plugins?.find((p) => Array.isArray(p) && p[0] === 'expo-video');
    expect(video).toEqual([
      'expo-video',
      { supportsBackgroundPlayback: false, supportsPictureInPicture: false },
    ]);
  });

  // docs/adr/0152: iOS shows its own icon in dark mode and when the user tints the Home Screen.
  it('gives iOS a light, a dark and a tinted icon', () => {
    const { icon, ios } = buildConfig({});
    expect(ios?.icon).toEqual({
      light: icon,
      dark: './assets/images/icon-dark.png',
      tinted: './assets/images/icon-tinted.png',
    });
  });

  it('uses the working name and id when nothing is set', () => {
    const config = buildConfig({});
    expect(config.name).toBe('IG-Skool');
    expect(config.ios?.bundleIdentifier).toBe('com.igskool.app');
    expect(config.android?.package).toBe('com.igskool.app');
    expect(config.android?.allowBackup).toBe(false);
    expect(config.updates).toEqual({ enabled: false });
    expect(config.extra).toEqual({ observe: false });
  });

  it('takes the name and id from the environment, blanks counting as missing', () => {
    expect(identity({ APP_NAME: 'Maths Studio', APP_BUNDLE_ID: 'com.example.maths' })).toEqual({
      variant: 'production',
      name: 'Maths Studio',
      bundleId: 'com.example.maths',
    });
    expect(identity({ APP_NAME: '  ', APP_BUNDLE_ID: '' }).name).toBe('IG-Skool');
  });

  it('gives development and preview builds their own name and id', () => {
    expect(identity({ APP_VARIANT: 'development' })).toMatchObject({
      name: 'IG-Skool (dev)',
      bundleId: 'com.igskool.app.dev',
    });
    expect(identity({ APP_VARIANT: 'preview' }).bundleId).toBe('com.igskool.app.preview');
  });

  it('refuses a malformed id, variant or project id', () => {
    expect(() => identity({ APP_BUNDLE_ID: 'com.ig-skool.app' })).toThrow('APP_BUNDLE_ID');
    expect(() => identity({ APP_BUNDLE_ID: 'igskool' })).toThrow('APP_BUNDLE_ID');
    expect(() => identity({ APP_VARIANT: 'staging' })).toThrow('APP_VARIANT');
    expect(() => buildConfig({ EAS_PROJECT_ID: 'not an id' })).toThrow('EAS_PROJECT_ID');
  });

  it('turns updates on and links the project once the EAS project id is set', () => {
    const id = '00000000-0000-4000-8000-000000000000';
    const config = buildConfig({ EAS_PROJECT_ID: id });
    expect(config.updates).toMatchObject({ url: `https://u.expo.dev/${id}` });
    expect(config.extra).toEqual({ observe: false, eas: { projectId: id } });
    expect(config.runtimeVersion).toEqual({ policy: 'fingerprint' });
  });

  // docs/adr/0179: updates are signed only when a certificate is given and updates are on, so a
  // leaked EXPO_TOKEN or a compromised Expo account cannot push an update the app will accept.
  it('signs updates only when a certificate is given and updates are on', () => {
    const id = '00000000-0000-4000-8000-000000000000';
    const cert = './certs/certificate.pem';
    // Updates on, no certificate: unsigned, as before.
    expect(buildConfig({ EAS_PROJECT_ID: id }).updates).not.toHaveProperty(
      'codeSigningCertificate',
    );
    // A certificate but no project id: updates are off entirely, so there is nothing to sign.
    expect(buildConfig({ CODE_SIGNING_CERTIFICATE: cert }).updates).toEqual({ enabled: false });
    // Both: updates are signed against the certificate.
    expect(buildConfig({ EAS_PROJECT_ID: id, CODE_SIGNING_CERTIFICATE: cert }).updates).toEqual({
      url: `https://u.expo.dev/${id}`,
      checkAutomatically: 'ON_LOAD',
      codeSigningCertificate: cert,
      codeSigningMetadata: { keyid: 'main', alg: 'rsa-v1_5-sha256' },
    });
    // Anything but a .pem path counts as missing, like google-services.json.
    expect(codeSigningOf('  ')).toBeUndefined();
    expect(codeSigningOf('/tmp/not-a-cert.txt')).toBeUndefined();
    expect(codeSigningOf('./certs/certificate.pem')).toBe('./certs/certificate.pem');
  });

  // docs/adr/0101: the Firebase file of Android push comes from an EAS file variable on the build
  // server. Without it the Android build still works and push on Android is off.
  it('adds the Firebase file for Android push only when it is given', () => {
    expect(buildConfig({}).android).not.toHaveProperty('googleServicesFile');
    expect(buildConfig({ GOOGLE_SERVICES_JSON: '  ' }).android).not.toHaveProperty(
      'googleServicesFile',
    );
    const path = '/home/expo/workingdir/env/google-services.json';
    const config = buildConfig({ GOOGLE_SERVICES_JSON: path });
    expect(config.android?.googleServicesFile).toBe(path);
    expect(config.ios).not.toHaveProperty('googleServicesFile');
    expect(config.android?.allowBackup).toBe(false);
    expect(googleServicesOf('/tmp/firebase-key.txt')).toBeUndefined();
    expect(googleServicesOf('eyJwcm9qZWN0X2luZm8iOnt9fQ==')).toBeUndefined();
  });

  it('keeps Android backup off and the unused permissions blocked', () => {
    const android = buildConfig({}).android;
    expect(android?.allowBackup).toBe(false);
    expect(android?.blockedPermissions).toEqual(
      expect.arrayContaining([
        'android.permission.RECORD_AUDIO',
        'android.permission.SYSTEM_ALERT_WINDOW',
      ]),
    );
  });
  // docs/adr/0105: children use the app, so no advertising id and no Observe unless asked for.
  it('blocks the advertising id permission on Android', () => {
    expect(buildConfig({}).android?.blockedPermissions).toContain(
      'com.google.android.gms.permission.AD_ID',
    );
  });

  it('never grants Observe consent in the build, even with APP_OBSERVE on', () => {
    const plugin = (vars: Parameters<typeof buildConfig>[0]) =>
      buildConfig(vars).plugins?.find((p) => Array.isArray(p) && p[0] === 'expo-observe');
    expect(plugin({})).toEqual(['expo-observe', { consent: 'not-granted' }]);
    expect(plugin({ APP_OBSERVE: 'yes' })).toEqual(['expo-observe', { consent: 'not-granted' }]);
    // The app grants it at run time, for an adult's session only (lib/observe.ts).
    expect(plugin({ APP_OBSERVE: 'on' })).toEqual(['expo-observe', { consent: 'not-granted' }]);
    expect(buildConfig({ APP_OBSERVE: 'on' }).extra).toEqual({ observe: true });
  });
});
