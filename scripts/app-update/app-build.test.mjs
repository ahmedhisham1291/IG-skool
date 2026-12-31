// The "App build" workflow and the Android test profile, read as text like the other workflow
// checks here (docs/APP_UPDATES.md, docs/adr/0064). Run by CI (the checks job).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const yml = read('.github/workflows/app-build.yml');
const eas = JSON.parse(read('apps/mobile/eas.json'));
const release = read('scripts/app-update/release.sh');

/** The text of one top-level job (two-space indent) of the workflow. */
function job(id) {
  const start = yml.indexOf(`\n  ${id}:\n`);
  assert.ok(start >= 0, `no job ${id}`);
  const rest = yml.slice(start + 1);
  const next = rest.slice(1).search(/\n {2}[a-z][\w-]*:\n/);
  return next < 0 ? rest : rest.slice(0, next + 1);
}

test('the platform is a choice of ios (the default), android and android-apk', () => {
  assert.match(
    yml,
    /\n {6}platform:\n(?: {8}.*\n)*? {8}type: choice\n {8}options: \[ios, android, android-apk\]\n {8}default: ios\n/,
  );
  assert.match(yml, /group: app-build-\$\{\{ inputs\.target \}\}-\$\{\{ inputs\.platform \}\}/);
});

test('the Android job builds the test app only, from main, and submits nowhere', () => {
  const android = job('test-android');
  assert.match(
    android,
    /if: github\.ref == 'refs\/heads\/main' && inputs\.target == 'test' && startsWith\(inputs\.platform, 'android'\)/,
  );
  assert.match(android, /run: bash scripts\/app-update\/release\.sh build test android\n/);
  assert.match(android, /run: node scripts\/app-update\/server-check\.mjs test\n/);
  assert.match(android, /if \[ -n "\$EXPO_TOKEN" \]; then echo "on=true"/);
  assert.match(android, /persist-credentials: false/);
  assert.doesNotMatch(android, /ASC_APP_ID|auto-submit|submit|environment: production/);
  assert.doesNotMatch(android, /permissions:\n(?: {6}.*\n)*? {6}\w+: write/);
});

test('the iPhone jobs do not run for android', () => {
  assert.match(job('test'), /inputs\.target == 'test' && inputs\.platform == 'ios'/);
  assert.match(job('production'), /inputs\.target == 'production' && inputs\.platform == 'ios'/);
});

test('the Android store build needs main, the word production and the approval, and submits nowhere', () => {
  const android = job('production-android');
  assert.match(
    android,
    /if: github\.ref == 'refs\/heads\/main' && inputs\.target == 'production' && startsWith\(inputs\.platform, 'android'\)/,
  );
  assert.match(android, /environment: production\n/);
  assert.match(android, /\[ "\$CONFIRM" = production \]/);
  assert.match(android, /run: node scripts\/app-update\/server-check\.mjs production\n/);
  assert.match(
    android,
    /run: bash scripts\/app-update\/release\.sh build production "\$PLATFORM"\n/,
  );
  assert.match(android, /PLATFORM: \$\{\{ inputs\.platform \}\}\n/);
  assert.match(android, /persist-credentials: false/);
  assert.doesNotMatch(android, /ASC_APP_ID|auto-submit|submit/);
  assert.doesNotMatch(android, /permissions:\n(?: {6}.*\n)*? {6}\w+: write/);
  assert.doesNotMatch(yml, /android-production:/);
});

test('every action is pinned to a commit', () => {
  for (const [, ref] of yml.matchAll(/uses: ([^\s]+)/g)) {
    if (ref.startsWith('./')) continue;
    assert.match(ref, /@[0-9a-f]{40}$/, ref);
  }
});

test('the APK profile is the test app: same channel, environment, variant and version source', () => {
  const apk = eas.build['test-apk'];
  assert.deepEqual(apk, {
    extends: 'test',
    distribution: 'internal',
    android: { buildType: 'apk' },
  });
  // Nothing of its own that could change the app or the fingerprint: an update made for the
  // channel test with the profile test also fits this build (release.sh checks by fingerprint).
  assert.equal(eas.build.test.channel, 'test');
  assert.equal(eas.build.test.environment, 'preview');
  assert.equal(eas.build.test.env.APP_VARIANT, 'production');
  assert.equal(eas.cli.appVersionSource, 'remote');
  assert.match(release, /^apk_profile="\$profile-apk"$/m);
  assert.match(release, /test\) easenv=preview channel=test profile=test ;;/);
});

test('the live APK is the store app in another file format and nothing else', () => {
  assert.deepEqual(eas.build['production-apk'], {
    extends: 'production',
    distribution: 'internal',
    android: { buildType: 'apk' },
  });
  assert.equal(eas.build.production.channel, 'production');
  assert.equal(eas.build.production.environment, 'production');
  assert.equal(eas.submit['production-apk'], undefined);
});
