// Production follows main by itself (docs/adr/0083): the shape of the two workflows that do it,
// read as text like the other workflow checks here. Run by CI (the checks job).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { AUTO_DEPLOYER, DEPLOYERS, SERVER_PATHS } from './server-check.mjs';

const read = (file) =>
  readFileSync(new URL(`../../.github/workflows/${file}`, import.meta.url), 'utf8');
const deploy = read('production-environment.yml');
const panel = read('production-panel.yml');
const testDeploy = read('deploy-test-server.yml');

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

test('a merge that changes server code starts the production deploy, as it starts the test one', () => {
  assert.match(deploy, /\non:\n {2}# [^\n]*\n {2}push:\n {4}branches: \[main\]\n {4}paths:\n/);
  assert.match(deploy, /\n {2}workflow_dispatch:\n/);
  const paths = pushPaths(deploy);
  for (const path of SERVER_PATHS) {
    assert.ok(
      paths.some((p) => p.endsWith('/**') && path.startsWith(p.slice(0, -2))),
      path,
    );
  }
  // Everything that makes the test server deploy makes the production one, on its own side.
  const own = (p) =>
    p
      .replace('test-env/deploy.sh', 'prod-env/configure.sh')
      .replace('deploy-test-server', 'production-environment');
  assert.deepEqual(paths, pushPaths(testDeploy).map(own));
  assert.equal(AUTO_DEPLOYER.production, 'production-environment.yml');
  assert.ok(DEPLOYERS.production.includes(AUTO_DEPLOYER.production));
});

test('before the owner sets the switch, a merge run deploys nothing and needs no approval', () => {
  const gate = job(deploy, 'gate');
  assert.doesNotMatch(gate, /^ +environment:/m);
  assert.doesNotMatch(gate, /secrets\./);
  assert.match(gate, /AUTO_PANEL_URL: \$\{\{ vars\.PRODUCTION_PANEL_URL \}\}/);
  assert.match(gate, /\[ "\$EVENT" = workflow_dispatch \] \|\| \[ -n "\$AUTO_PANEL_URL" \]/);
  assert.match(gate, /::notice title=Production environment::/);
  const run = job(deploy, 'deploy');
  assert.match(run, /needs: gate\n/);
  assert.match(
    run,
    /if: github\.ref == 'refs\/heads\/main' && needs\.gate\.outputs\.on == 'true'\n/,
  );
  assert.match(run, /environment: production\n/);
  assert.match(run, /run: bash scripts\/prod-env\/configure\.sh\n/);
});

test('a merge run confirms by the switch; a run by hand still needs the typed word', () => {
  const run = job(deploy, 'deploy');
  assert.match(
    run,
    /CONFIRM: \$\{\{ github\.event_name == 'push' && 'production' \|\| inputs\.confirm \}\}/,
  );
  assert.match(
    run,
    /PANEL_URL: \$\{\{ github\.event_name == 'push' && vars\.PRODUCTION_PANEL_URL \|\| inputs\.panel_url \}\}/,
  );
  assert.match(
    deploy,
    /concurrency:\n {2}group: production-environment\n {2}cancel-in-progress: false\n/,
  );
});

test('the production panel goes live only when its server holds the commit', () => {
  assert.match(panel, /\non:\n {2}push:\n {4}branches: \[main\]\n\n/);
  const server = job(panel, 'server');
  // The check name the owner picks in Vercel (docs/PRODUCTION_ENVIRONMENT.md).
  assert.match(server, /name: Production server holds this commit\n/);
  assert.doesNotMatch(panel, /^ +environment:/m);
  assert.doesNotMatch(panel, /secrets\.|: write/);
  assert.match(server, /WAIT_S: '2700'/);
  assert.match(server, /node scripts\/app-update\/server-check\.mjs production/);
  assert.match(server, /if \[ -n "\$AUTO_PANEL_URL" \]/);
  const docs = readFileSync(
    new URL('../../docs/PRODUCTION_ENVIRONMENT.md', import.meta.url),
    'utf8',
  );
  assert.ok(docs.includes('`Production server holds this commit`'));
  assert.ok(docs.includes('`PRODUCTION_PANEL_URL`'));
});

test('no expression is written into shell text', () => {
  for (const yml of [deploy, panel]) {
    for (const block of yml.matchAll(/run: \|\n((?: {10,}[^\n]*\n|\n)+)/g)) {
      assert.doesNotMatch(block[1], /\$\{\{/);
    }
    assert.doesNotMatch(yml, /run: [^|\n]*\$\{\{/);
  }
});
