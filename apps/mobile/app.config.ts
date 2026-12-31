// The app's Expo config, built from environment variables at build time (docs/RELEASE.md).
// APP_NAME and APP_BUNDLE_ID name the store app; APP_VARIANT (set by each eas.json profile)
// gives development and preview builds their own name and id so they sit beside the store app;
// EAS_PROJECT_ID links the EAS project for builds, updates and push. Blank means the default.
// GOOGLE_SERVICES_JSON is the path of the Firebase file for Android push (an EAS file variable,
// never committed; docs/adr/0101): without it the Android build works and push on Android is off.
// APP_OBSERVE=on turns Expo Observe on; anything else leaves it off on the phone (docs/adr/0105).
// Nothing here is secret: this file ends up in the app bundle.

import type { ConfigContext, ExpoConfig } from 'expo/config';

export const DEFAULTS = { name: 'IG-Skool', bundleId: 'com.igskool.app' } as const;
export const VARIANTS = ['development', 'preview', 'production'] as const;
export type Variant = (typeof VARIANTS)[number];

export interface BuildVars {
  APP_NAME?: string;
  APP_BUNDLE_ID?: string;
  APP_VARIANT?: string;
  EAS_PROJECT_ID?: string;
  /** Path of google-services.json on the build server (an EAS file variable). */
  GOOGLE_SERVICES_JSON?: string;
  /** Path of the Expo Updates code-signing certificate (a .pem). Blank: updates go unsigned. */
  CODE_SIGNING_CERTIFICATE?: string;
  APP_OBSERVE?: string;
}

const INK = '#0F2542';
// The midnight blue behind the mark in icon.png, so Android's icon looks like the iPhone's.
const ICON_GROUND = '#011338';
const PAPER = '#F5F7FA';
// Letters, digits and dots only: valid as an iOS bundle id and as an Android package.
const BUNDLE_ID = /^[a-zA-Z][a-zA-Z0-9]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/;
const PROJECT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const blank = (value: string | undefined) => value?.trim() || undefined;

function variantOf(value: string | undefined): Variant {
  const v = blank(value) ?? 'production';
  if (!(VARIANTS as readonly string[]).includes(v)) {
    throw new Error(`APP_VARIANT must be one of ${VARIANTS.join(', ')}`);
  }
  return v as Variant;
}

/** The store name and id, with a suffix for the development and preview builds. */
export function identity(vars: BuildVars) {
  const variant = variantOf(vars.APP_VARIANT);
  const name = blank(vars.APP_NAME) ?? DEFAULTS.name;
  const bundleId = blank(vars.APP_BUNDLE_ID) ?? DEFAULTS.bundleId;
  if (!BUNDLE_ID.test(bundleId)) throw new Error('APP_BUNDLE_ID is not a valid bundle id');
  if (variant === 'production') return { variant, name, bundleId };
  const suffix = variant === 'development' ? 'dev' : 'preview';
  return { variant, name: `${name} (${suffix})`, bundleId: `${bundleId}.${suffix}` };
}

function projectIdOf(value: string | undefined): string | undefined {
  const id = blank(value);
  if (id && !PROJECT_ID.test(id)) throw new Error('EAS_PROJECT_ID is not an EAS project id');
  return id;
}

/**
 * The Firebase file of Android push (FCM), or undefined: Android push is then off. Anything but
 * the path of a .json file counts as missing, so a command run off the build server (an update,
 * a fingerprint) never fails on it; the fingerprint leaves the file out (fingerprint.config.js).
 */
export function googleServicesOf(value: string | undefined): string | undefined {
  const path = blank(value);
  return path?.endsWith('.json') ? path : undefined;
}

/**
 * The Expo Updates code-signing certificate path, or undefined (updates then go unsigned, as
 * before). The certificate is public and is committed; the matching private key is a secret, is
 * never committed, and signs each `eas update` (docs/SETUP.md, docs/adr/0179). Signing is added
 * so that a leaked EXPO_TOKEN or a compromised Expo account cannot push an update the installed
 * app will accept: the app verifies every update against the embedded certificate. Changing the
 * certificate needs a new native build, so it is part of the fingerprint. Anything but a .pem
 * path counts as missing, so a command run off the build server never fails on it.
 */
export function codeSigningOf(value: string | undefined): string | undefined {
  const path = blank(value);
  return path?.endsWith('.pem') ? path : undefined;
}

export function buildConfig(vars: BuildVars): ExpoConfig {
  const { name, bundleId } = identity(vars);
  const projectId = projectIdOf(vars.EAS_PROJECT_ID);
  const googleServicesFile = googleServicesOf(vars.GOOGLE_SERVICES_JSON);
  const certificate = codeSigningOf(vars.CODE_SIGNING_CERTIFICATE);
  const observe = blank(vars.APP_OBSERVE) === 'on';
  return {
    name,
    slug: 'ig-skool',
    scheme: 'igskool',
    // The App Store takes no new build under a version it has released (docs/RELEASE.md, "Before
    // every release").
    version: '1.1.0',
    orientation: 'portrait',
    // The app reads the phone's look for "System" (docs/adr/0169); its own colours do the rest.
    userInterfaceStyle: 'automatic',
    icon: './assets/images/icon.png',
    backgroundColor: PAPER,
    ios: {
      icon: {
        light: './assets/images/icon.png',
        dark: './assets/images/icon-dark.png',
        tinted: './assets/images/icon-tinted.png',
      },
      supportsTablet: true,
      bundleIdentifier: bundleId,
      // The app uses only standard HTTPS: no export compliance documents needed.
      config: { usesNonExemptEncryption: false },
    },
    android: {
      package: bundleId,
      allowBackup: false,
      ...(googleServicesFile ? { googleServicesFile } : {}),
      adaptiveIcon: {
        foregroundImage: './assets/images/adaptive-icon.png',
        monochromeImage: './assets/images/adaptive-monochrome.png',
        backgroundColor: ICON_GROUND,
      },
      // Nothing in the app records sound or reads the media library.
      blockedPermissions: [
        'android.permission.RECORD_AUDIO',
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
        'android.permission.SYSTEM_ALERT_WINDOW',
        // No advertising id, even if a library asks for it (Google Play Families policy, adr 0105).
        'com.google.android.gms.permission.AD_ID',
      ],
    },
    plugins: [
      'expo-router',
      'expo-secure-store',
      'expo-font',
      'expo-web-browser',
      ['expo-video', { supportsBackgroundPlayback: false, supportsPictureInPicture: false }],
      'expo-notifications',
      // Never granted at the first launch: nothing is collected before the role is known. The app
      // grants it at run time for an adult's session, and only with APP_OBSERVE=on (lib/observe.ts).
      ['expo-observe', { consent: 'not-granted' }],
      [
        'expo-splash-screen',
        { image: './assets/images/splash-icon.png', imageWidth: 160, backgroundColor: INK },
      ],
    ],
    experiments: { typedRoutes: true },
    web: { output: 'single', bundler: 'metro' },
    // The runtime version is the fingerprint of the native side (docs/adr/0064): an update reaches
    // only builds whose native code and native config are the same as the code it was made from.
    runtimeVersion: { policy: 'fingerprint' },
    // Updates are verified on the device against the embedded certificate once one is set, so a
    // leaked EXPO_TOKEN or a compromised Expo account cannot push code the app will run
    // (docs/adr/0179). Without a certificate they stay unsigned, as before.
    updates: projectId
      ? {
          url: `https://u.expo.dev/${projectId}`,
          checkAutomatically: 'ON_LOAD',
          ...(certificate
            ? {
                codeSigningCertificate: certificate,
                codeSigningMetadata: { keyid: 'main', alg: 'rsa-v1_5-sha256' },
              }
            : {}),
        }
      : { enabled: false },
    extra: projectId ? { observe, eas: { projectId } } : { observe },
  };
}

export default (_context: ConfigContext): ExpoConfig =>
  buildConfig({
    APP_NAME: process.env.APP_NAME,
    APP_BUNDLE_ID: process.env.APP_BUNDLE_ID,
    APP_VARIANT: process.env.APP_VARIANT,
    EAS_PROJECT_ID: process.env.EAS_PROJECT_ID,
    GOOGLE_SERVICES_JSON: process.env.GOOGLE_SERVICES_JSON,
    CODE_SIGNING_CERTIFICATE: process.env.CODE_SIGNING_CERTIFICATE,
    APP_OBSERVE: process.env.APP_OBSERVE,
  });
