import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkEnvironment } from './check-eas-env.mjs';
import { classifyChanges } from './native-changes.mjs';

const pkg = (dependencies, extra = {}) => ({ name: '@ig-skool/mobile', dependencies, ...extra });
const BASE = pkg({ expo: '~58.1.1', zod: '^4.6.7', 'expo-video': '~58.0.14' });
const knownNative = (name) => ['expo-camera', 'react-native-maps', 'expo-video'].includes(name);

test('a JavaScript-only change can go out as an update', () => {
  const result = classifyChanges([
    'apps/mobile/src/features/learn/screens/LessonScreen.tsx',
    'packages/shared/src/marking/engine.ts',
    'apps/mobile/src/features/labs/model/pages.generated.ts',
  ]);
  assert.deepEqual(result, { verdict: 'js', reasons: [] });
});

test('a new native dependency needs a new build', () => {
  const result = classifyChanges(['apps/mobile/package.json', 'pnpm-lock.yaml'], {
    oldMobilePackage: BASE,
    newMobilePackage: pkg({ ...BASE.dependencies, 'expo-camera': '~58.0.1' }),
    isNativePackage: knownNative,
  });
  assert.equal(result.verdict, 'native');
  assert.deepEqual(result.reasons, ['native package expo-camera was added']);
});

test('a new JavaScript-only dependency can go out as an update', () => {
  const result = classifyChanges(['apps/mobile/package.json', 'pnpm-lock.yaml'], {
    oldMobilePackage: BASE,
    newMobilePackage: pkg({ ...BASE.dependencies, 'date-fns': '^4.0.0' }),
    isNativePackage: () => false,
  });
  assert.equal(result.verdict, 'js');
});

test('a package that is not installed is judged by its name', () => {
  const result = classifyChanges(['apps/mobile/package.json'], {
    oldMobilePackage: BASE,
    newMobilePackage: pkg({ ...BASE.dependencies, 'react-native-maps': '1.0.0' }),
    isNativePackage: () => undefined,
  });
  assert.equal(result.verdict, 'native');
});

test('an Expo SDK upgrade or a removed native package needs a new build', () => {
  const sdk = classifyChanges(['apps/mobile/package.json'], {
    oldMobilePackage: BASE,
    newMobilePackage: pkg({ ...BASE.dependencies, expo: '~59.0.0' }),
    isNativePackage: knownNative,
  });
  assert.deepEqual(sdk.reasons, ['the Expo SDK version changed']);
  const removed = classifyChanges(['apps/mobile/package.json'], {
    oldMobilePackage: BASE,
    newMobilePackage: pkg({ expo: '~58.1.1', zod: '^4.6.7' }),
    isNativePackage: knownNative,
  });
  assert.deepEqual(removed.reasons, ['expo-video was removed']);
});

test('a changed script or dev dependency alone ships nothing', () => {
  const result = classifyChanges(['apps/mobile/package.json'], {
    oldMobilePackage: { ...BASE, scripts: { a: 'x' } },
    newMobilePackage: { ...BASE, scripts: { a: 'y' }, devDependencies: { jest: '1' } },
    isNativePackage: knownNative,
  });
  assert.equal(result.verdict, 'none');
});

test('a plugin or permission change in app.config.ts needs a new build', () => {
  const result = classifyChanges(['apps/mobile/app.config.ts', 'apps/mobile/src/strings.ts']);
  assert.equal(result.verdict, 'native');
  assert.match(result.reasons[0], /app\.config\.ts/);
});

test('the icon, the build settings and native folders need a new build', () => {
  for (const file of [
    'apps/mobile/assets/images/icon.png',
    'apps/mobile/eas.json',
    'apps/mobile/ios/Podfile',
    'apps/mobile/plugins/withThing.js',
  ]) {
    assert.equal(classifyChanges([file]).verdict, 'native', file);
  }
});

test('docs, tests and the web panel do nothing', () => {
  const result = classifyChanges([
    'docs/APP_UPDATES.md',
    'apps/web/src/app/page.tsx',
    'apps/mobile/src/features/learn/__tests__/screens.test.tsx',
    'packages/shared/src/marking/engine.test.ts',
    'supabase/migrations/1_x.sql',
  ]);
  assert.deepEqual(result, { verdict: 'none', reasons: [] });
});

test('the EAS environment check names what is missing and hides the address', () => {
  const result = checkEnvironment('test', {
    EAS_PROJECT_ID: 'some project',
    EXPO_PUBLIC_SUPABASE_URL: 'https://test.example.com/',
    APP_NAME: ' ',
  });
  assert.deepEqual(result.missing, ['EXPO_PUBLIC_SUPABASE_ANON_KEY', 'APP_NAME']);
  assert.match(result.supabase, /^[0-9a-f]{64}$/);
  assert.equal(
    result.supabase,
    checkEnvironment('production', { EXPO_PUBLIC_SUPABASE_URL: 'https://TEST.example.com' })
      .supabase,
  );
  assert.deepEqual(checkEnvironment('production', {}).missing, [
    'EAS_PROJECT_ID',
    'EXPO_PUBLIC_SUPABASE_URL',
    'EXPO_PUBLIC_SUPABASE_ANON_KEY',
    'EXPO_PUBLIC_WEB_URL',
    'EXPO_PUBLIC_TURNSTILE_SITE_KEY',
  ]);
  assert.throws(() => checkEnvironment('staging', {}));
});
