import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import {
  DEPLOYERS,
  DEPLOY_STEPS,
  SERVER_PATHS,
  deployedBy,
  isPending,
  main,
} from './server-check.mjs';

// Recorded GitHub answers, by request path. A value that is an Error is thrown, as gh() does.
const DEPLOY = DEPLOY_STEPS['deploy-test-server.yml'];
const jobs = (conclusion) => ({
  jobs: [
    {
      steps: [
        { name: 'Is the test server set up', conclusion: 'success' },
        { name: DEPLOY, conclusion },
      ],
    },
  ],
});
const runs = (...list) => ({ workflow_runs: list });
const lessons = Array.from({ length: 300 }, (_, i) => ({
  filename: `content/year-8/l${i}/pack.json`,
}));
const touched = (sha) => (sha ? [{ sha }] : []);
// Server commits seen from a commit: the newest commit that touched each server path.
const byPath = (sha, functions, migrations, shared) => ({
  [`/commits?sha=${sha}&path=supabase/functions&per_page=1`]: touched(functions),
  [`/commits?sha=${sha}&path=supabase/migrations&per_page=1`]: touched(migrations),
  [`/commits?sha=${sha}&path=packages/shared/src&per_page=1`]: touched(shared),
});

function github(answers) {
  const calls = [];
  const gh = async (path) => {
    calls.push(path);
    if (!(path in answers)) throw new Error(`unexpected ${path}`);
    const answer = typeof answers[path] === 'function' ? answers[path]() : answers[path];
    if (answer instanceof Error) throw answer;
    return answer;
  };
  return { gh, calls };
}

async function run(args, env, answers, pendingAnswers = []) {
  const lines = [];
  const { gh, calls } = github(answers);
  let t = 0;
  let sleeps = 0;
  const io = {
    gh: async (path) => {
      if (path.startsWith('/actions/workflows/deploy-test-server.yml/runs?branch=main&per_page=')) {
        calls.push(path);
        return pendingAnswers.shift() ?? runs({ status: 'completed' });
      }
      return gh(path);
    },
    log: (line) => lines.push(line),
    sleep: async () => {
      sleeps += 1;
      t += 30_000;
    },
    now: () => t,
  };
  const code = await main(args, env, io);
  return { code, out: lines.join('\n'), calls, sleeps };
}

const deployedAt = (sha) => ({
  '/actions/workflows/deploy-test-server.yml/runs?branch=main&status=success&per_page=10': runs(
    { id: 1, head_sha: 'gated' },
    { id: 2, head_sha: sha },
  ),
  '/actions/runs/1/jobs': jobs('skipped'),
  '/actions/runs/2/jobs': jobs('success'),
  '/actions/workflows/test-environment.yml/runs?branch=main&status=success&per_page=10': runs(),
});

test('only a run whose deploy step ran counts as a deploy', () => {
  assert.equal(deployedBy(jobs('success'), DEPLOY), true);
  // The gate turned the run off (no SUPABASE_ACCESS_TOKEN): green, but nothing was deployed.
  assert.equal(deployedBy(jobs('skipped'), DEPLOY), false);
  assert.equal(deployedBy(jobs('failure'), DEPLOY), false);
  assert.equal(deployedBy({}, DEPLOY), false);
});

test('the deploy step names match the workflows', () => {
  for (const file of [...DEPLOYERS.test, ...DEPLOYERS.production]) {
    const yml = readFileSync(new URL(`../../.github/workflows/${file}`, import.meta.url), 'utf8');
    assert.ok(DEPLOY_STEPS[file], file);
    assert.ok(
      yml.includes(`- name: ${DEPLOY_STEPS[file]}\n`),
      `${file} has no step ${DEPLOY_STEPS[file]}`,
    );
  }
});

test('server paths start the test server deploy', () => {
  const yml = readFileSync(
    new URL('../../.github/workflows/deploy-test-server.yml', import.meta.url),
    'utf8',
  );
  const triggers = [...yml.matchAll(/- '([^']+)\/\*\*'/g)].map((m) => m[1]);
  for (const path of SERVER_PATHS) {
    assert.ok(
      triggers.some((t) => path.startsWith(`${t}/`)),
      path,
    );
  }
});

test('a deploy is pending while a run is queued or in progress', () => {
  assert.equal(isPending(runs({ status: 'queued' })), true);
  assert.equal(isPending(runs({ status: 'completed' }, { status: 'in_progress' })), true);
  assert.equal(isPending(runs({ status: 'completed' })), false);
  assert.equal(isPending(runs()), false);
});

test('no deploy on record: behind, at once when no deploy is coming', async () => {
  const r = await run(
    ['test'],
    { HEAD_SHA: 'head', WAIT_S: '900' },
    {
      ...deployedAt('x'),
      '/actions/workflows/deploy-test-server.yml/runs?branch=main&status=success&per_page=10':
        runs(),
    },
  );
  assert.equal(r.code, 1);
  assert.match(r.out, /no successful deploy on record/);
  assert.equal(r.sleeps, 0);
});

test('hundreds of lesson files after the deployed commit are not server changes', async () => {
  const r = await run(
    ['test'],
    { HEAD_SHA: 'head', WAIT_S: '0' },
    {
      ...deployedAt('dep'),
      ...byPath('head', 'f1', 'm1', 's1'),
      '/compare/f1...dep': { status: 'ahead', files: lessons },
      '/compare/m1...dep': { status: 'ahead', files: lessons },
      '/compare/s1...dep': { status: 'ahead', files: lessons },
    },
  );
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /server-check.current test deployed dep/);
  // two run lists, two jobs answers, three commits-by-path, three compares
  assert.equal(r.calls.length, 10);
});

test('a server change after the deployed commit is behind, and named', async () => {
  const r = await run(
    ['production'],
    { HEAD_SHA: 'head' },
    {
      '/actions/workflows/production-environment.yml/runs?branch=main&status=success&per_page=10':
        runs({ id: 7, head_sha: 'dep' }),
      '/actions/runs/7/jobs': {
        jobs: [
          { steps: [{ name: DEPLOY_STEPS['production-environment.yml'], conclusion: 'success' }] },
        ],
      },
      ...byPath('head', 'f2', 'm1', null),
      '/compare/f2...dep': { status: 'behind' },
      '/compare/m1...dep': { status: 'ahead', files: lessons },
    },
  );
  assert.equal(r.code, 1);
  assert.match(r.out, /production server runs commit dep/);
  assert.match(r.out, /f2/);
});

test('test waits while a deploy runs, then finds the server current', async () => {
  let compares = 0;
  const r = await run(
    ['test'],
    { HEAD_SHA: 'head', WAIT_S: '900' },
    {
      ...deployedAt('dep'),
      ...byPath('head', 'head', null, null),
      // The deploy of head finishes during the wait: dep is still recorded, but now holds head.
      '/compare/head...dep': () =>
        ++compares === 1 ? { status: 'behind' } : { status: 'identical' },
    },
    [runs({ status: 'in_progress' })],
  );
  assert.equal(r.code, 0, r.out);
  assert.equal(r.sleeps, 1);
});

test('test checks once without waiting when no deploy is coming', async () => {
  const r = await run(
    ['test'],
    { HEAD_SHA: 'head', WAIT_S: '900' },
    {
      ...deployedAt('dep'),
      ...byPath('head', 'head', null, null),
      '/compare/head...dep': { status: 'behind' },
    },
    [runs({ status: 'completed' })],
  );
  assert.equal(r.code, 1);
  assert.equal(r.sleeps, 0);
});

test('a GitHub read error is exit 2, never "behind"', async () => {
  const refused = new Error('github_http_401');
  for (const args of [
    ['test'],
    ['production'],
    ['deployable', 'test'],
    ['deployable', 'production'],
  ]) {
    const r = await run(
      args,
      { HEAD_SHA: 'head', WAIT_S: '900', REPORT: 'quiet' },
      {
        '/actions/workflows/deploy-test-server.yml/runs?branch=main&status=success&per_page=10':
          refused,
        '/actions/workflows/production-environment.yml/runs?branch=main&status=success&per_page=10':
          refused,
      },
    );
    assert.equal(r.code, 2, args.join(' '));
    assert.doesNotMatch(r.out, /behind|no successful deploy/);
    assert.equal(r.sleeps, 0);
  }
});

test('a deploy may go out unless the server already runs newer server code', async () => {
  // Nothing deployed yet: any commit may go out.
  let r = await run(
    ['deployable', 'test'],
    { HEAD_SHA: 'run' },
    {
      ...deployedAt('x'),
      '/actions/workflows/deploy-test-server.yml/runs?branch=main&status=success&per_page=10':
        runs(),
    },
  );
  assert.equal(r.code, 0, r.out);
  // The server runs an older commit (main moved on, but the deploy of the newer one has not run).
  r = await run(
    ['deployable', 'test'],
    { HEAD_SHA: 'run' },
    {
      ...deployedAt('dep'),
      ...byPath('dep', 'f1', 'm1', null),
      '/compare/f1...run': { status: 'ahead', files: lessons },
      '/compare/m1...run': { status: 'identical' },
    },
  );
  assert.equal(r.code, 0, r.out);
  // A re-run of an old run: the server already holds server code this commit lacks.
  r = await run(
    ['deployable', 'test'],
    { HEAD_SHA: 'run' },
    {
      ...deployedAt('dep'),
      ...byPath('dep', 'f9', 'm1', null),
      '/compare/f9...run': { status: 'behind' },
      '/compare/m1...run': { status: 'ahead' },
    },
  );
  assert.equal(r.code, 1);
  assert.match(r.out, /already runs newer server code/);
});
