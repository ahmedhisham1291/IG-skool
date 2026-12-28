// The Expo release tool comes from a committed lockfile under the repository's own supply chain
// rules, and is installed where no token is (docs/adr/0145). Run by CI (the checks job).
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const TOOL = 'scripts/app-update/eas-cli';
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const workflows = readdirSync(new URL('../../.github/workflows/', import.meta.url))
  .filter((file) => file.endsWith('.yml'))
  .map((file) => [file, read(`.github/workflows/${file}`)]);
const code = (text) => text.replace(/^\s*#.*$/gm, '');

/** The steps of a workflow or an action, as text. */
const stepsOf = (yml) => yml.split(/\n(?= +- (?:name|uses|run|id):)/);

test('the tool is one exact version from its own lockfile', () => {
  const { dependencies } = JSON.parse(read(`${TOOL}/package.json`));
  assert.deepEqual(Object.keys(dependencies), ['eas-cli']);
  assert.match(dependencies['eas-cli'], /^\d+\.\d+\.\d+$/);
  const lock = read(`${TOOL}/pnpm-lock.yaml`);
  assert.ok(lock.includes(`\n  eas-cli@${dependencies['eas-cli']}:\n`));
  // Outside the workspace: the lockfile the phone app is built from does not know it.
  assert.doesNotMatch(read('pnpm-lock.yaml'), /\beas-cli@/);
});

test('its lockfile follows the rules of the workspace, and no package of it runs a script', () => {
  const [root, own] = ['pnpm-workspace.yaml', `${TOOL}/pnpm-workspace.yaml`].map((f) =>
    code(read(f)),
  );
  const setting = (yml, key) => new RegExp(`^${key}: (.+)$`, 'm').exec(yml)?.[1];
  for (const key of ['minimumReleaseAge', 'strictDepBuilds']) {
    assert.ok(setting(root, key), key);
    assert.equal(setting(own, key), setting(root, key), key);
  }
  assert.doesNotMatch(own, /minimumReleaseAgeExclude|ignoreGhsas|dangerously|onlyBuilt/);
  const [, builds] = /^allowBuilds:\n((?: {2}.*\n)+)/m.exec(own);
  assert.doesNotMatch(builds, /: true/);
});

test('the install is frozen, in an action that is given no secret', () => {
  const action = code(read('.github/actions/release-tool/action.yml'));
  assert.match(action, /pnpm --dir scripts\/app-update\/eas-cli install --frozen-lockfile\n/);
  assert.doesNotMatch(action, /^inputs:/m);
  assert.doesNotMatch(action, /\$\{\{|\benv:/);
});

test('every job that runs release.sh installs the tool first; the token is only in its own steps', () => {
  let jobs = 0;
  for (const [file, yml] of workflows) {
    // A token of the whole workflow or job would be in the environment of every install.
    assert.doesNotMatch(yml, /^(?: {2}| {6})EXPO_TOKEN:/m, file);
    let installed = false;
    for (const step of stepsOf(code(yml))) {
      if (/^ +- /.test(step) && /uses: actions\/checkout@/.test(step)) installed = false;
      if (/uses: \.\/\.github\/actions\/release-tool\n/.test(step)) {
        assert.doesNotMatch(step, /secrets\./, file);
        installed = true;
      }
      if (/scripts\/app-update\/release\.sh/.test(step)) {
        assert.ok(installed, `${file}: release.sh without the installed tool`);
        jobs += 1;
      } else if (/EXPO_TOKEN: /.test(step)) {
        // The gate only looks whether the token is there.
        assert.match(step, /id: gate\n/, file);
        assert.doesNotMatch(step, /\b(node|pnpm|npm|bash|uses)\b/, file);
      }
    }
  }
  assert.equal(jobs, 6);
});

test('nothing beside EXPO_TOKEN is downloaded by a range or by `latest`', () => {
  for (const file of ['app-update.yml', 'app-build.yml']) {
    const yml = workflows.find(([name]) => name === file)[1];
    assert.doesNotMatch(code(yml), /\bnpx\b|\bpnpm dlx\b|@latest|EAS_CLI_VERSION/, file);
  }
});

test('CI audits the lockfile of the tool like the one of the workspace', () => {
  const ci = workflows.find(([name]) => name === 'ci.yml')[1];
  const job = ci.slice(ci.indexOf('\n  supply-chain:\n'));
  assert.match(job, /run: pnpm audit --audit-level high\n/);
  assert.match(job, /run: pnpm --dir scripts\/app-update\/eas-cli audit --audit-level high\n/);
  assert.match(job, /uses: \.\/\.github\/actions\/release-tool\n/);
});
