// release.sh against a fake eas command in a throwaway git repository: what it sends, and when
// it sends nothing. No network, no Expo account.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = join(dirname(fileURLToPath(import.meta.url)), 'release.sh');

// The fake eas: logs each call, answers from FAKE_* variables, runs env:exec for real with the
// values of env-<environment> in the fake's folder.
const FAKE = `#!/usr/bin/env bash
echo "$*" >>"$FAKE_DIR/calls"
case "$1" in
  whoami) if [ -n "$FAKE_REJECTED" ]; then echo '{"status":"token-rejected"}'; exit 1; fi
    echo '{"status":"signed-in","actor":{"type":"Robot"}}' ;;
  project:info) exit "\${FAKE_PROJECT_FAIL:-0}" ;;
  env:exec) set -a; . "$FAKE_DIR/env-$2"; set +a; bash -c "$3" ;;
  fingerprint:generate) echo '{"hash":"'"$FAKE_HASH"'"}' ;;
  build:list)
    for p in $FAKE_BUILT; do
      if [[ " $* " == *" --platform $p "* && " $* " == *" --fingerprint-hash $FAKE_BUILT_HASH "* ]]; then echo '[{"id":"one"}]'; exit 0; fi
    done
    echo '[]' ;;
  update) echo '[{"group":"group one"}]' ;;
  update:list) echo '{"currentPage":[{"group":"g2"},{"group":"g1"}]}' ;;
  update:rollback) echo '[]' ;;
  build) echo '[{"id":"b1d-42","app":{"slug":"ig-skool","ownerAccount":{"name":"owner-name"}}}]' ;;
esac
`;
const TEST_ENV =
  'EAS_PROJECT_ID=p\nEXPO_PUBLIC_SUPABASE_URL=https://test.example.com\nEXPO_PUBLIC_SUPABASE_ANON_KEY=public\nAPP_NAME="IG-Skool Test"\n';
const PROD_ENV =
  'EAS_PROJECT_ID=p\nEXPO_PUBLIC_SUPABASE_URL=https://prod.example.com\nEXPO_PUBLIC_SUPABASE_ANON_KEY=public\nEXPO_PUBLIC_WEB_URL=https://panel.example.com\nEXPO_PUBLIC_TURNSTILE_SITE_KEY=public\n';

function git(cwd, ...args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
}

function write(root, files) {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
}

/** A repository with one base commit and one merge commit that changes `files`. */
function setup(files = {}, envs = {}) {
  const root = mkdtempSync(join(tmpdir(), 'app-update-'));
  git(root, 'init', '-q');
  git(root, 'config', 'user.email', 'ci@example.com');
  git(root, 'config', 'user.name', 'ci');
  write(root, {
    'apps/mobile/package.json': JSON.stringify({ dependencies: { expo: '~58.1.1' } }),
    'apps/mobile/app.config.ts': 'export default {};\n',
    'apps/mobile/eas.json': '{"submit":{"production":{}}}\n',
    'apps/mobile/src/a.ts': 'export const a = 1;\n',
  });
  git(root, 'add', '.');
  git(root, 'commit', '-qm', 'base');
  const base = git(root, 'rev-parse', 'HEAD');
  write(root, { 'docs/x.md': 'docs\n', ...files });
  git(root, 'add', '.');
  git(root, 'commit', '-qm', 'Fix the lesson list (#7)');
  const fake = join(root, '.fake');
  write(root, {
    '.fake/eas': FAKE,
    '.fake/env-preview': envs.preview ?? TEST_ENV,
    '.fake/env-production': envs.production ?? PROD_ENV,
  });
  return { root, base, fake };
}

function run({ root, base, fake }, args, env = {}, file = script) {
  const result = spawnSync('bash', [file, ...args], {
    cwd: root,
    encoding: 'utf8',
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      EAS_BIN: `bash ${join(fake, 'eas')}`,
      FAKE_DIR: fake,
      FAKE_HASH: 'none',
      FAKE_BUILT: 'ios',
      FAKE_BUILT_HASH: 'one',
      EXPO_TOKEN: 'not a real token',
      EAS_PROJECT_ID: 'p',
      BASE_SHA: base,
      ...env,
    },
  });
  let calls = '';
  try {
    calls = readFileSync(join(fake, 'calls'), 'utf8');
  } catch {
    calls = '';
  }
  return { ...result, calls };
}

test('without EXPO_TOKEN the feature is off and nothing fails', () => {
  const r = run(setup({ 'apps/mobile/src/a.ts': 'export const a = 2;\n' }), ['update', 'test'], {
    EXPO_TOKEN: '',
  });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /EXPO_TOKEN is not set/);
  assert.equal(r.calls, '');
});

test('a JavaScript-only merge is published to the test channel of the builds that can run it', () => {
  const r = run(setup({ 'apps/mobile/src/a.ts': 'export const a = 2;\n' }), ['update', 'test'], {
    FAKE_HASH: 'one',
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(
    r.calls,
    /^update --channel test --environment preview --platform ios --message Fix the lesson list \(#7\) --non-interactive --json$/m,
  );
  assert.match(r.stdout, /sent\*\* to the channel `test`/);
});

test('a docs-only merge does nothing', () => {
  const r = run(setup(), ['update', 'test']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /changed nothing that ships/);
  assert.equal(r.calls, '');
});

test('a native change is not published and the summary says a new build is needed', () => {
  const r = run(
    setup({ 'apps/mobile/app.config.ts': "export default { plugins: ['expo-camera'] };\n" }),
    ['update', 'test'],
    { FAKE_HASH: 'one' },
  );
  assert.equal(r.status, 0);
  assert.match(r.stdout, /a new build is needed/);
  assert.match(r.stdout, /app\.config\.ts/);
  assert.doesNotMatch(r.calls, /^update /m);
});

test('a new native dependency is not published', () => {
  const r = run(
    setup({
      'apps/mobile/package.json': JSON.stringify({
        dependencies: { expo: '~58.1.1', 'expo-camera': '1' },
      }),
      'apps/mobile/node_modules/expo-camera/package.json': '{}',
      'apps/mobile/node_modules/expo-camera/expo-module.config.json': '{}',
    }),
    ['update', 'test'],
    { FAKE_HASH: 'one' },
  );
  assert.equal(r.status, 0);
  assert.match(r.stdout, /native package expo-camera was added/);
  assert.equal(r.calls, '');
});

test('no build with this fingerprint: nothing is published', () => {
  const r = run(setup({ 'apps/mobile/src/a.ts': 'export const a = 2;\n' }), ['update', 'test'], {
    FAKE_HASH: 'two',
  });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /No build on the channel `test`/);
  assert.doesNotMatch(r.calls, /^update /m);
});

test('production needs the typed confirmation', () => {
  const r = run(setup(), ['update', 'production'], { BASE_SHA: '', CONFIRM: 'yes' });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /Type the word production/);
  assert.equal(r.calls, '');
});

test('production refuses an EAS environment that holds the test address', () => {
  const s = setup({}, { production: PROD_ENV.replace('prod.example.com', 'test.example.com') });
  const r = run(s, ['update', 'production'], {
    BASE_SHA: '',
    CONFIRM: 'production',
    FAKE_HASH: 'one',
  });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /TEST project's address/);
  assert.doesNotMatch(r.calls, /^update /m);
});

test('a manual production run publishes to the production channel with its environment', () => {
  const r = run(setup(), ['update', 'production'], {
    BASE_SHA: '',
    CONFIRM: 'production',
    FAKE_HASH: 'one',
    FAKE_BUILT: 'ios android',
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.calls, /^update --channel production --environment production --platform all /m);
});

test('missing EAS values stop the run with the names', () => {
  const r = run(setup(), ['update', 'test'], { BASE_SHA: '', FAKE_HASH: 'one' });
  assert.equal(r.status, 0);
  const s = setup({}, { preview: 'EAS_PROJECT_ID=p\n' });
  const bad = run(s, ['update', 'test'], { BASE_SHA: '', FAKE_HASH: 'one' });
  assert.equal(bad.status, 1);
  assert.match(
    bad.stdout,
    /lacks EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY, APP_NAME/,
  );
});

test('a build is started on EAS and sent to TestFlight, with the app id in eas.json', () => {
  const s = setup();
  const off = run(s, ['build', 'test'], { BASE_SHA: '' });
  assert.equal(off.status, 0);
  assert.match(off.stdout, /ASC_APP_ID/);
  const r = run(s, ['build', 'test'], { BASE_SHA: '', ASC_APP_ID: '1234567890' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(
    r.calls,
    /^build --platform ios --profile test --non-interactive --no-wait --auto-submit --json$/m,
  );
  const eas = JSON.parse(readFileSync(join(s.root, 'apps/mobile/eas.json'), 'utf8'));
  assert.equal(eas.submit.test.ios.ascAppId, '1234567890');
});

test('an Android test build is an APK of the test app, sent nowhere, with its build page in the summary', () => {
  const s = setup();
  const summary = join(s.fake, 'summary.md');
  const r = run(s, ['build', 'test', 'android'], { BASE_SHA: '', GITHUB_STEP_SUMMARY: summary });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(
    r.calls,
    /^build --platform android --profile test-apk --non-interactive --no-wait --json$/m,
  );
  assert.doesNotMatch(r.calls, /--auto-submit|^submit /m);
  assert.doesNotMatch(r.stdout, /ASC_APP_ID/);
  const text = readFileSync(summary, 'utf8');
  assert.match(
    text,
    /https:\/\/expo\.dev\/accounts\/owner-name\/projects\/ig-skool\/builds\/b1d-42/,
  );
  assert.match(text, /tap \*\*Install\*\*/);
  const eas = JSON.parse(readFileSync(join(s.root, 'apps/mobile/eas.json'), 'utf8'));
  assert.equal(eas.submit.test, undefined);
});

test('an Android build needs the EAS values of the test app first', () => {
  const s = setup({}, { preview: 'EAS_PROJECT_ID=p\n' });
  const r = run(s, ['build', 'test', 'android'], { BASE_SHA: '' });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /lacks EXPO_PUBLIC_SUPABASE_URL/);
  assert.doesNotMatch(r.calls, /^build /m);
});

test('an Android store build is an App Bundle of production, sent nowhere, after the confirmation', () => {
  const s = setup();
  const unconfirmed = run(s, ['build', 'production', 'android'], { BASE_SHA: '' });
  assert.equal(unconfirmed.status, 1);
  assert.match(unconfirmed.stdout, /Type the word production/);
  assert.equal(unconfirmed.calls, '');
  const summary = join(s.fake, 'summary.md');
  const r = run(s, ['build', 'production', 'android'], {
    BASE_SHA: '',
    CONFIRM: 'production',
    GITHUB_STEP_SUMMARY: summary,
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(
    r.calls,
    /^build --platform android --profile production --non-interactive --no-wait --json$/m,
  );
  assert.doesNotMatch(r.calls, /--auto-submit|^submit |test-apk/m);
  assert.doesNotMatch(r.stdout, /ASC_APP_ID/);
  assert.match(
    readFileSync(summary, 'utf8'),
    /\.aab file .* Play Console, Testing, Internal testing/,
  );
  const eas = JSON.parse(readFileSync(join(s.root, 'apps/mobile/eas.json'), 'utf8'));
  assert.equal(eas.submit.production.ios, undefined);
});

test('an Android store build refuses an EAS environment that holds the test address', () => {
  const r = run(setup({}, { production: TEST_ENV }), ['build', 'production', 'android'], {
    BASE_SHA: '',
    CONFIRM: 'production',
  });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /holds the TEST project's address|lacks EXPO_PUBLIC_WEB_URL/);
  assert.doesNotMatch(r.calls, /^build /m);
});

test('the live app as an APK needs the confirmation and links its build page, sent nowhere', () => {
  const s = setup();
  const args = ['build', 'production', 'android-apk'];
  const unconfirmed = run(s, args, { BASE_SHA: '' });
  assert.equal(unconfirmed.status, 1);
  assert.match(unconfirmed.stdout, /Type the word production/);
  assert.equal(unconfirmed.calls, '');
  const summary = join(s.fake, 'summary.md');
  const r = run(s, args, {
    BASE_SHA: '',
    CONFIRM: 'production',
    GITHUB_STEP_SUMMARY: summary,
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(
    r.calls,
    /^build --platform android --profile production-apk --non-interactive --no-wait --json$/m,
  );
  assert.doesNotMatch(r.calls, /--auto-submit|^submit /m);
  const text = readFileSync(summary, 'utf8');
  assert.match(text, /projects\/ig-skool\/builds\/b1d-42/);
  assert.match(text, /install \*\*IG-Skool\*\*\./);
  assert.match(text, /Uninstall \*\*IG-Skool Test\*\*/);
});

test('the live APK refuses an EAS environment that holds the test address', () => {
  const r = run(setup({}, { production: TEST_ENV }), ['build', 'production', 'android-apk'], {
    BASE_SHA: '',
    CONFIRM: 'production',
  });
  assert.equal(r.status, 1);
  assert.doesNotMatch(r.calls, /^build /m);
});

test('android-apk of the test app is the Android test build', () => {
  const r = run(setup(), ['build', 'test', 'android-apk'], { BASE_SHA: '' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.calls, /^build --platform android --profile test-apk /m);
});

test('the platform only goes with a build', () => {
  const s = setup();
  for (const args of [
    ['update', 'test', 'android'],
    ['build', 'test', 'windows'],
  ]) {
    const bad = run(s, args, { BASE_SHA: '' });
    assert.equal(bad.status, 1);
    assert.match(bad.stdout, /^Use: /);
    assert.equal(bad.calls, '');
  }
});

test('once an Android test build has the fingerprint, test updates go to both platforms', () => {
  const r = run(setup({ 'apps/mobile/src/a.ts': 'export const a = 2;\n' }), ['update', 'test'], {
    FAKE_HASH: 'one',
    FAKE_BUILT: 'ios android',
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.calls, /^fingerprint:generate --build-profile test --platform android /m);
  assert.match(r.calls, /^update --channel test --environment preview --platform all /m);
});

test('a rollback undoes the latest update of the channel, or only a group of that channel', () => {
  const s = setup();
  const r = run(s, ['rollback', 'test'], { BASE_SHA: '' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.calls, /^update:rollback g2 /m);
  const other = run(s, ['rollback', 'test'], { BASE_SHA: '', GROUP_ID: 'from production' });
  assert.equal(other.status, 1);
  assert.match(other.stdout, /not one of the recent updates/);
});

test('a rejected token or a project it cannot open stops with a plain line', () => {
  const s = setup();
  const rejected = run(s, ['update', 'test'], { BASE_SHA: '', FAKE_REJECTED: '1' });
  assert.equal(rejected.status, 1);
  assert.match(rejected.stdout, /Expo refused EXPO_TOKEN/);
  assert.doesNotMatch(rejected.stdout + rejected.stderr, /not a real token/);
  const noProject = run(s, ['update', 'test'], { BASE_SHA: '', FAKE_PROJECT_FAIL: '1' });
  assert.equal(noProject.status, 1);
  assert.match(noProject.stdout, /cannot open the EAS project/);
});

test('check mode reads only and says what is missing', () => {
  const s = setup({}, { preview: 'EAS_PROJECT_ID=p\n' });
  const r = run(s, ['check', 'test'], { BASE_SHA: '' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /EXPO_TOKEN works \(a Robot token\)/);
  assert.match(r.stdout, /lacks EXPO_PUBLIC_SUPABASE_URL/);
  assert.doesNotMatch(r.calls, /^(update|build|update:rollback) /m);
});

/** release.sh as a job runs it: no EAS_BIN, the tool (or none) in the folder beside the script,
 * and an npx that would tell on itself. */
function runInstalled(tool) {
  const s = setup();
  const here = join(s.root, 'scripts/app-update');
  write(s.root, {
    'scripts/app-update/.keep': '',
    '.bin/npx': '#!/bin/sh\necho "npx $*" >>"$FAKE_DIR/calls"\n',
    ...(tool ? { 'scripts/app-update/eas-cli/node_modules/.bin/eas': FAKE } : {}),
  });
  for (const file of ['release.sh', 'check-eas-env.mjs', 'native-changes.mjs']) {
    copyFileSync(join(dirname(script), file), join(here, file));
  }
  const programs = [
    '.bin/npx',
    ...(tool ? ['scripts/app-update/eas-cli/node_modules/.bin/eas'] : []),
  ];
  for (const file of programs) execFileSync('chmod', ['+x', join(s.root, file)]);
  return run(
    s,
    ['check', 'test'],
    { BASE_SHA: '', EAS_BIN: '', PATH: `${join(s.root, '.bin')}:${process.env.PATH}` },
    join(here, 'release.sh'),
  );
}

test('the command is the tool installed from the lockfile, never npx or the latest version', () => {
  const r = runInstalled(true);
  assert.doesNotMatch(r.calls, /npx|latest/);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.calls, /^whoami --json$/m);
  const commands = readFileSync(script, 'utf8').replace(/^\s*#.*$/gm, '');
  assert.doesNotMatch(commands, /npx|dlx|@latest|:-latest/);
});

test('without the installed tool it stops with a line saying how to install it, and downloads nothing', () => {
  const r = runInstalled(false);
  assert.equal(r.calls, '');
  assert.equal(r.status, 1);
  assert.match(
    r.stdout,
    /release tool is not installed.*pnpm --dir scripts\/app-update\/eas-cli install --frozen-lockfile/,
  );
});
