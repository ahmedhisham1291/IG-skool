// Production follows main by itself once CI passed (docs/adr/0083, 0091): the shape of the
// workflows that do it, read as text like the other workflow checks here. Run by CI (the checks job).
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { DEPLOY_PATHS } from './production-follows-ci.mjs';
import { AUTO_DEPLOYER, DEPLOYERS, SERVER_PATHS } from './server-check.mjs';

const read = (file) =>
  readFileSync(new URL(`../../.github/workflows/${file}`, import.meta.url), 'utf8');
const deploy = read('production-environment.yml');
const panel = read('production-panel.yml');
const testDeploy = read('deploy-test-server.yml');
const follow = read('production-follows-ci.yml');
const ciYml = read('ci.yml');

/** The text of one top-level job (two-space indent) of a workflow. */
function job(yml, id) {
  const start = yml.indexOf(`\n  ${id}:\n`);
  assert.ok(start >= 0, `no job ${id}`);
  const rest = yml.slice(start + 1);
  const next = rest.slice(1).search(/\n {2}[a-z][\w-]*:\n/);
  return next < 0 ? rest : rest.slice(0, next + 1);
}

/** The trigger paths of a workflow's push event. */
const pushPaths = (yml) => [...yml.matchAll(/^ {6}- '([^']+)'$/gm)].map((m) => m[1]);

test('production deploys only by a run that names its commit: by hand or started by "Production follows CI"', () => {
  // No push trigger: a merge alone never starts a deploy (docs/adr/0091).
  assert.match(deploy, /\non:\n {2}# [^\n]*\n(?: {2}# [^\n]*\n)* {2}workflow_dispatch:\n/);
  assert.doesNotMatch(deploy, /^ {2}(push|workflow_run|pull_request\w*|schedule):/m);
  // What the follower watches is what "Deploy test server" watches, on production's side.
  const own = (p) =>
    p
      .replace('test-env/deploy.sh', 'prod-env/configure.sh')
      .replace('deploy-test-server', 'production-environment')
      .replace(/\/\*\*$/, '');
  assert.deepEqual(DEPLOY_PATHS, pushPaths(testDeploy).map(own));
  for (const path of SERVER_PATHS) {
    assert.ok(
      DEPLOY_PATHS.some((p) => path === p || path.startsWith(`${p}/`)),
      path,
    );
  }
  assert.deepEqual(AUTO_DEPLOYER.production, [
    'production-follows-ci.yml',
    'production-environment.yml',
  ]);
  assert.deepEqual(DEPLOYERS.production, ['production-environment.yml']);
});

test('every production run waits for a green CI of its own commit, outside the environment', () => {
  const wait = job(deploy, 'ci');
  assert.match(wait, /name: CI passed for this commit\n/);
  assert.doesNotMatch(wait, /^ +environment:/m);
  assert.doesNotMatch(wait, /secrets\./);
  assert.match(wait, /HEAD_SHA: \$\{\{ github\.sha \}\}/);
  assert.match(wait, /run: node scripts\/app-update\/production-follows-ci\.mjs ci$/);
  assert.match(wait, /actions: read\n/);
  const run = job(deploy, 'deploy');
  assert.match(run, /needs: ci\n/);
  assert.match(run, /if: github\.ref == 'refs\/heads\/main'\n/);
  assert.match(run, /environment: production\n/);
  assert.match(run, /run: bash scripts\/prod-env\/configure\.sh\n/);
  // The typed word and the panel address come from the inputs, by hand or from the follower.
  assert.match(run, /CONFIRM: \$\{\{ inputs\.confirm \}\}/);
  assert.match(run, /PANEL_URL: \$\{\{ inputs\.panel_url \}\}/);
  assert.match(
    deploy,
    /concurrency:\n {2}group: production-environment\n {2}cancel-in-progress: false\n/,
  );
});

test('the follower starts after each CI run on main, decides outside the environment and reads no secret', () => {
  assert.match(ciYml, /^name: CI\n/);
  assert.match(
    follow,
    /\non:\n {2}workflow_run:\n {4}workflows: \[CI\]\n {4}types: \[completed\]\n {4}branches: \[main\]\n\n/,
  );
  assert.doesNotMatch(follow, /^ +environment:/m);
  assert.doesNotMatch(follow, /secrets\./);
  assert.match(follow, /^permissions:\n {2}contents: read\n\n/m);
  const decide = job(follow, 'decide');
  assert.match(decide, /github\.event\.workflow_run\.event == 'push'/);
  assert.match(
    decide,
    /github\.event\.workflow_run\.head_repository\.full_name == github\.repository/,
  );
  assert.match(decide, /permissions:\n {6}contents: read\n {6}actions: write #/);
  // Today's switch and notice: off, the run ends green within seconds and reads nothing more.
  assert.match(decide, /AUTO_PANEL_URL: \$\{\{ vars\.PRODUCTION_PANEL_URL \}\}/);
  assert.match(decide, /if \[ -n "\$AUTO_PANEL_URL" \]/);
  assert.match(
    decide,
    /::notice title=Production follows CI::Automatic production deploys are off/,
  );
  // It runs main's own script, never the code of the CI run it follows.
  assert.doesNotMatch(follow, /ref:|head_branch/);
  assert.match(decide, /CI_SHA: \$\{\{ github\.event\.workflow_run\.head_sha \}\}/);
  assert.match(decide, /CI_CONCLUSION: \$\{\{ github\.event\.workflow_run\.conclusion \}\}/);
  assert.match(decide, /run: node scripts\/app-update\/production-follows-ci\.mjs decide\n/);
  assert.match(decide, /if: steps\.decide\.outputs\.deploy == 'true'\n/);
  assert.match(
    decide,
    /actions\/workflows\/production-environment\.yml\/dispatches" -f ref=main -f 'inputs\[confirm\]=production' -f "inputs\[panel_url\]=\$PANEL_URL"/,
  );
});

test('every action of the production workflows is pinned to a full commit', () => {
  for (const yml of [deploy, panel, follow]) {
    for (const [, ref] of yml.matchAll(/uses: ([^\s]+)/g)) {
      if (ref.startsWith('./')) continue;
      assert.match(ref, /@[0-9a-f]{40}$/, ref);
    }
  }
});

test('the production panel goes live only when its server holds the commit', () => {
  assert.match(panel, /\non:\n {2}push:\n {4}branches: \[main\]\n\n/);
  const server = job(panel, 'server');
  // The check name the owner picks in Vercel (docs/PRODUCTION_ENVIRONMENT.md).
  assert.match(server, /name: Production server holds this commit\n/);
  assert.doesNotMatch(panel, /^ +environment:/m);
  assert.doesNotMatch(panel, /secrets\.|: write/);
  assert.match(server, /WAIT_S: '2700'/);
  // At once when the server holds the commit; otherwise first the CI of the commit (no deploy
  // starts before it ends), then the deploy it starts (docs/adr/0091).
  assert.match(
    server,
    /WAIT_S=0 node scripts\/app-update\/server-check\.mjs production[\s\S]*node scripts\/app-update\/production-follows-ci\.mjs ci[\s\S]*node scripts\/app-update\/server-check\.mjs production/,
  );
  const minutes = Number(/timeout-minutes: (\d+)/.exec(server)[1]);
  const waits = Number(/CI_WAIT_S: '(\d+)'/.exec(server)[1]) + 2700 + 60;
  assert.ok(minutes * 60 > waits, 'the job outlives both waits');
  assert.match(server, /if \[ -n "\$AUTO_PANEL_URL" \]/);
  const docs = readFileSync(
    new URL('../../docs/PRODUCTION_ENVIRONMENT.md', import.meta.url),
    'utf8',
  );
  assert.ok(docs.includes('`Production server holds this commit`'));
  assert.ok(docs.includes('`PRODUCTION_PANEL_URL`'));
});

test('no expression is written into shell text', () => {
  for (const yml of [deploy, panel, follow]) {
    for (const block of yml.matchAll(/run: \|\n((?: {10,}[^\n]*\n|\n)+)/g)) {
      assert.doesNotMatch(block[1], /\$\{\{/);
    }
    assert.doesNotMatch(yml, /run: [^|\n]*\$\{\{/);
  }
});

test('no workflow asks setup-node for pnpm before pnpm is installed', () => {
  // setup-node v5 caches the package manager of package.json's packageManager by default and
  // fails when pnpm is not on the runner yet ("Unable to locate executable file: pnpm"). A step
  // either follows pnpm/action-setup in the shared setup action or turns that caching off.
  const dir = new URL('../../.github/workflows/', import.meta.url);
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.yml'))) {
    const steps = read(file).split(/\n(?= +- )/);
    steps.forEach((step, i) => {
      if (!/uses: actions\/setup-node@/.test(step)) return;
      const pnpmFirst = steps.slice(0, i).some((s) => /uses: pnpm\/action-setup@/.test(s));
      assert.ok(
        /\n +package-manager-cache: false\n/.test(`${step}\n`) || pnpmFirst,
        `${file}: setup-node without package-manager-cache: false`,
      );
    });
  }
});
