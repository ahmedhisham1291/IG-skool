import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import {
  DEPLOYERS,
  DEPLOY_STEPS,
  SERVER_PATHS,
  changesServer,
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
const done = (id, head_sha) => ({ id, head_sha, status: 'completed', conclusion: 'success' });
const LIST = (file) => `/actions/workflows/${file}/runs?branch=main&per_page=30`;
const sharedFile = { files: [{ filename: 'packages/shared/src/marking/mark.ts' }] };
const lessons = Array.from({ length: 300 }, (_, i) => ({
  filename: `content/year-8/l${i}/pack.json`,
}));
const touched = (sha) => (sha ? [{ sha }] : []);
// Server commits seen from a commit: the newest commit that touched each server path.
const byPath = (sha, functions, migrations, shared, config = null) => ({
  [`/commits?sha=${sha}&path=supabase/functions&per_page=1`]: touched(functions),
  [`/commits?sha=${sha}&path=supabase/migrations&per_page=1`]: touched(migrations),
  [`/commits?sha=${sha}&path=packages/shared/src&per_page=20`]: touched(shared),
  [`/commits?sha=${sha}&path=supabase/config.jsonc&per_page=1`]: touched(config),
  ...(shared ? { [`/commits/${shared}`]: sharedFile } : {}),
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

async function run(args, env, answers, gh = github(answers)) {
  const lines = [];
  const { calls } = gh;
  let t = 0;
  let sleeps = 0;
  const io = {
    gh: gh.gh,
    log: (line) => lines.push(line),
    sleep: async (ms) => {
      sleeps += 1;
      t += ms;
    },
    now: () => t,
  };
  const code = await main(args, env, io);
  return { code, out: lines.join('\n'), calls, sleeps };
}

const deployedAt = (sha) => ({
  [LIST('deploy-test-server.yml')]: runs(
    { id: 3, head_sha: 'failed', status: 'completed', conclusion: 'failure' },
    done(1, 'gated'),
    done(2, sha),
  ),
  '/actions/runs/1/jobs': jobs('skipped'),
  '/actions/runs/2/jobs': jobs('success'),
  [LIST('test-environment.yml')]: runs(),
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
      [LIST('deploy-test-server.yml')]: runs(),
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
  // two run lists, two jobs answers, four commits-by-path, one commit, three compares
  assert.equal(r.calls.length, 12);
});

test('a server change after the deployed commit is behind, and named', async () => {
  const r = await run(
    ['production'],
    { HEAD_SHA: 'head' },
    {
      [LIST('production-follows-ci.yml')]: runs(),
      [LIST('production-environment.yml')]: runs(done(7, 'dep')),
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

test('a change to supabase/config.jsonc alone is a server change: the deploy applies it', async () => {
  // functions deploy reads each function's verify_jwt and import map from that file.
  const r = await run(
    ['test'],
    { HEAD_SHA: 'head', WAIT_S: '0' },
    {
      ...deployedAt('dep'),
      ...byPath('head', 'f1', 'm1', null, 'c2'),
      '/compare/f1...dep': { status: 'ahead' },
      '/compare/m1...dep': { status: 'ahead' },
      '/compare/c2...dep': { status: 'behind' },
    },
  );
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /c2/);
});

test('test waits while a deploy runs, then finds the server current', async () => {
  let lists = 0;
  const r = await run(
    ['test'],
    { HEAD_SHA: 'head', WAIT_S: '900' },
    {
      ...deployedAt('dep'),
      // The deploy of head is running on the first look and done on the second.
      [LIST('deploy-test-server.yml')]: () =>
        ++lists === 1
          ? runs({ id: 9, status: 'in_progress' }, done(2, 'dep'))
          : runs(done(9, 'head'), done(2, 'dep')),
      '/actions/runs/9/jobs': jobs('success'),
      ...byPath('head', 'head', null, null),
      '/compare/head...dep': { status: 'behind' },
    },
  );
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /server-check.current test deployed head/);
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
  );
  assert.equal(r.code, 1);
  assert.equal(r.sleeps, 0);
});

// Recorded from "App update" on d2e50ee (15 Dec, 01:00 UTC): the deploy of the pushed commit
// finished between two reads of one loop. The answers come from one timeline: the run is in
// progress until the first compare has been answered, and done from the next request on, in
// whatever form it is asked (the old script asked "which runs succeeded" and "is one running"
// separately; the second read saw it done, the first had not seen it yet).
function raceGitHub() {
  let finished = false;
  let compared = false;
  const calls = [];
  const deploy = () =>
    finished ? done(9, 'head') : { id: 9, head_sha: 'head', status: 'in_progress' };
  const all = () => runs(deploy(), done(2, 'old'));
  const answer = (path) => {
    if (path.startsWith('/actions/workflows/deploy-test-server.yml/runs?')) {
      const list = all();
      if (!path.includes('status=success')) return list;
      return runs(...list.workflow_runs.filter((x) => x.conclusion === 'success'));
    }
    if (path.startsWith('/actions/workflows/test-environment.yml/runs?')) return runs();
    if (path === '/actions/runs/2/jobs' || path === '/actions/runs/9/jobs') return jobs('success');
    if (path.startsWith('/commits?sha=head&path=supabase/functions&')) return touched('head');
    if (path.startsWith('/commits?sha=head&')) return [];
    if (path === '/compare/head...old') {
      compared = true;
      return { status: 'behind' };
    }
    throw new Error(`unexpected ${path}`);
  };
  const gh = async (path) => {
    calls.push(path);
    if (compared) finished = true;
    return answer(path);
  };
  return { gh, calls };
}

test('a deploy that finishes during a look is seen on the next look (the d2e50ee race)', async () => {
  const r = await run(['test'], { HEAD_SHA: 'head', WAIT_S: '900' }, {}, raceGitHub());
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /server-check.current test deployed head/);
  assert.doesNotMatch(r.out, /older than server code/);
});

test('after a running deploy finishes, a late list is looked at again, a few times only', async () => {
  // GitHub lists the finished run late: twice more the newest success is still the old commit.
  let lists = 0;
  const answers = {
    ...deployedAt('dep'),
    [LIST('deploy-test-server.yml')]: () => {
      lists += 1;
      if (lists === 1) return runs({ id: 9, status: 'in_progress' }, done(2, 'dep'));
      if (lists <= 3) return runs(done(2, 'dep'));
      return runs(done(9, 'head'), done(2, 'dep'));
    },
    '/actions/runs/9/jobs': jobs('success'),
    ...byPath('head', 'head', null, null),
    '/compare/head...dep': { status: 'behind' },
  };
  let r = await run(['test'], { HEAD_SHA: 'head', WAIT_S: '900' }, answers);
  assert.equal(r.code, 0, r.out);
  assert.equal(r.sleeps, 3);
  assert.match(r.out, /server-check.settling test: the server deploy finished/);
  // It never appears: "behind" after three short looks, not a 15-minute wait.
  lists = 0;
  answers[LIST('deploy-test-server.yml')] = () =>
    ++lists === 1 ? runs({ id: 9, status: 'in_progress' }, done(2, 'dep')) : runs(done(2, 'dep'));
  r = await run(['test'], { HEAD_SHA: 'head', WAIT_S: '900', REPORT: 'quiet' }, answers);
  assert.equal(r.code, 1);
  assert.equal(r.sleeps, 4);
  assert.match(r.out, /server-check.behind test: the server runs commit dep/);
});

test('the wait stops at WAIT_S', async () => {
  const r = await run(
    ['test'],
    { HEAD_SHA: 'head', WAIT_S: '900', REPORT: 'quiet' },
    {
      ...deployedAt('dep'),
      [LIST('deploy-test-server.yml')]: runs({ id: 9, status: 'in_progress' }, done(2, 'dep')),
      ...byPath('head', 'head', null, null),
      '/compare/head...dep': { status: 'behind' },
    },
  );
  assert.equal(r.code, 1);
  assert.equal(r.sleeps, 30);
});

test('production refuses at once, even while a test deploy runs', async () => {
  const r = await run(
    ['production'],
    { HEAD_SHA: 'head' },
    {
      [LIST('production-follows-ci.yml')]: runs(),
      [LIST('production-environment.yml')]: runs({ id: 8, status: 'in_progress' }, done(7, 'dep')),
      '/actions/runs/7/jobs': {
        jobs: [
          { steps: [{ name: DEPLOY_STEPS['production-environment.yml'], conclusion: 'success' }] },
        ],
      },
      ...byPath('head', 'head', null, null),
      '/compare/head...dep': { status: 'behind' },
    },
  );
  assert.equal(r.code, 1);
  assert.equal(r.sleeps, 0);
});

// docs/adr/0091: "Production follows CI" decides after CI and then starts the deploy, so a
// running follower means a deploy may be coming.
test('production waits while "Production follows CI" decides, then answers', async () => {
  const PROD = DEPLOY_STEPS['production-environment.yml'];
  let lists = 0;
  const r = await run(
    ['production'],
    { HEAD_SHA: 'head', WAIT_S: '2700' },
    {
      [LIST('production-follows-ci.yml')]: () =>
        ++lists === 1 ? runs({ id: 9, status: 'in_progress' }) : runs(done(9, 'main')),
      [LIST('production-environment.yml')]: runs(done(7, 'dep')),
      '/actions/runs/7/jobs': { jobs: [{ steps: [{ name: PROD, conclusion: 'success' }] }] },
      ...byPath('head', 'head', null, null),
      '/compare/head...dep': { status: 'behind' },
    },
  );
  // The follower deployed nothing (CI failed): one wait, three settling looks, then "behind".
  assert.equal(r.code, 1, r.out);
  assert.equal(r.sleeps, 4);
  assert.match(r.out, /server-check.waiting production/);
});

// docs/adr/0083: "Production panel" asks with WAIT_S whether the production server holds its
// commit, so it waits for a deploy that is queued, waiting for approval or running.
test('production waits for its own deploy when asked; a run of the gate alone is no deploy', async () => {
  const PROD = DEPLOY_STEPS['production-environment.yml'];
  const prodJobs = { jobs: [{ steps: [{ name: PROD, conclusion: 'success' }] }] };
  // The deploy of head waits for approval on the first look and is done on the second.
  let lists = 0;
  let r = await run(
    ['production'],
    { HEAD_SHA: 'head', WAIT_S: '2700' },
    {
      [LIST('production-follows-ci.yml')]: runs(),
      [LIST('production-environment.yml')]: () =>
        ++lists === 1
          ? runs({ id: 8, status: 'waiting' }, done(7, 'dep'))
          : runs(done(8, 'head'), done(7, 'dep')),
      '/actions/runs/7/jobs': prodJobs,
      '/actions/runs/8/jobs': prodJobs,
      ...byPath('head', 'head', null, null),
      '/compare/head...dep': { status: 'behind' },
    },
  );
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /server-check.current production deployed head/);
  assert.equal(r.sleeps, 1);
  // A run of the gate alone (automatic deploys off, docs/adr/0083) deployed nothing.
  r = await run(
    ['production'],
    { HEAD_SHA: 'head', WAIT_S: '2700' },
    {
      [LIST('production-follows-ci.yml')]: runs(),
      [LIST('production-environment.yml')]: runs(done(8, 'head'), done(7, 'dep')),
      '/actions/runs/8/jobs': {
        jobs: [
          {
            name: 'Are automatic deploys on',
            steps: [{ name: 'Read the switch', conclusion: 'success' }],
          },
          { name: 'deploy', conclusion: 'skipped', steps: [] },
        ],
      },
      '/actions/runs/7/jobs': prodJobs,
      ...byPath('head', 'head', null, null),
      '/compare/head...dep': { status: 'behind' },
    },
  );
  assert.equal(r.code, 1, r.out);
  assert.equal(r.sleeps, 0);
});

test('only the generated lab list is not server code', () => {
  const lab = (...names) => ({ files: names.map((filename) => ({ filename })) });
  const slugs = 'packages/shared/src/labs/slugs.generated.ts';
  assert.equal(changesServer(lab('content/year-8/a/lab.html', slugs)), false);
  assert.equal(changesServer(lab(slugs, 'packages/shared/src/labs/index.ts')), true);
  assert.equal(changesServer(lab('packages/shared/src/marking/mixed.ts')), true);
  // A file list GitHub may have cut counts as server code.
  assert.equal(changesServer({ files: [...lessons, { filename: slugs }] }), true);
});

test('a lesson merge that only changes the lab list waits for no deploy', async () => {
  const r = await run(
    ['test'],
    { HEAD_SHA: 'head', WAIT_S: '900' },
    {
      ...deployedAt('dep'),
      [LIST('deploy-test-server.yml')]: runs({ id: 9, status: 'in_progress' }, done(2, 'dep')),
      ...byPath('head', 'f1', 'm1', null),
      '/commits?sha=head&path=packages/shared/src&per_page=20': [{ sha: 'lab' }, { sha: 's1' }],
      '/commits/lab': {
        files: [
          { filename: 'content/year-8/a/lab.html' },
          { filename: 'packages/shared/src/labs/slugs.generated.ts' },
        ],
      },
      '/commits/s1': sharedFile,
      '/compare/f1...dep': { status: 'ahead' },
      '/compare/m1...dep': { status: 'ahead' },
      '/compare/s1...dep': { status: 'ahead' },
    },
  );
  assert.equal(r.code, 0, r.out);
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
        [LIST('deploy-test-server.yml')]: refused,
        [LIST('production-follows-ci.yml')]: runs(),
        [LIST('production-environment.yml')]: refused,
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
      [LIST('deploy-test-server.yml')]: runs(),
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
