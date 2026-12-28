// Production takes a commit only after CI passed for it (docs/adr/0091): the decision of
// "Production follows CI" and the CI wait of "Production environment", against recorded GitHub
// answers. Run by CI (the checks job).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DEPLOY_PATHS, ciState, main, verdict } from './production-follows-ci.mjs';
import { DEPLOY_STEPS } from './server-check.mjs';

const A = 'a'.repeat(40);
const B = 'b'.repeat(40);
const DEP = 'd'.repeat(40);
const CI = (sha) => `/actions/workflows/ci.yml/runs?branch=main&head_sha=${sha}&per_page=10`;
const LIST = (file) => `/actions/workflows/${file}/runs?branch=main&per_page=30`;
const runs = (...list) => ({ workflow_runs: list });
const ci = (status, conclusion = null) => ({ id: 1, status, conclusion });

/** Production last deployed DEP; the newest commit of each deploy path seen from `head`. */
function deployedAt(head, newest) {
  const answers = {
    [LIST('production-follows-ci.yml')]: runs({ id: 5, status: 'in_progress' }),
    [LIST('production-environment.yml')]: runs({
      id: 7,
      head_sha: DEP,
      status: 'completed',
      conclusion: 'success',
    }),
    '/actions/runs/7/jobs': {
      jobs: [
        {
          steps: [{ name: DEPLOY_STEPS['production-environment.yml'], conclusion: 'success' }],
        },
      ],
    },
  };
  for (const path of DEPLOY_PATHS) {
    answers[`/commits?sha=${head}&path=${path}&per_page=1`] = newest[path]
      ? [{ sha: newest[path] }]
      : [];
  }
  return answers;
}

async function run(args, env, answers) {
  const lines = [];
  const outputs = {};
  const calls = [];
  let t = 0;
  let sleeps = 0;
  const io = {
    gh: async (path) => {
      calls.push(path);
      if (!(path in answers)) throw new Error(`unexpected ${path}`);
      const answer = typeof answers[path] === 'function' ? answers[path]() : answers[path];
      if (answer instanceof Error) throw answer;
      return answer;
    },
    log: (line) => lines.push(line),
    sleep: async (ms) => {
      sleeps += 1;
      t += ms;
    },
    now: () => t,
    output: (key, value) => {
      outputs[key] = value;
    },
  };
  const code = await main(args, env, io);
  return { code, out: lines.join('\n'), outputs, calls, sleeps };
}

test('a CI state is success once any run of the commit passed', () => {
  assert.equal(ciState(runs(ci('completed', 'success'))), 'success');
  assert.equal(ciState(runs(ci('completed', 'failure'), ci('completed', 'success'))), 'success');
  assert.equal(ciState(runs(ci('queued'))), 'pending');
  assert.equal(ciState(runs(ci('completed', 'cancelled'))), 'cancelled');
  assert.equal(ciState(runs()), 'absent');
  assert.equal(ciState({}), 'absent');
});

test('only a passed CI on the newest commit of main, with a server change, deploys', () => {
  const base = { ciSha: A, tip: A };
  // (a) passed and production lacks a change: deploy.
  assert.deepEqual(
    { ...verdict({ ...base, conclusion: 'success', needed: true }), line: '' },
    { deploy: true, red: false, line: '' },
  );
  // Passed, production holds everything: nothing to do, green.
  assert.equal(verdict({ ...base, conclusion: 'success', needed: false }).deploy, false);
  // (b) failed and a server change is held back: red, nothing deployed.
  for (const conclusion of ['failure', 'timed_out', 'startup_failure', 'action_required']) {
    const v = verdict({ ...base, conclusion, needed: true });
    assert.deepEqual([v.deploy, v.red], [false, true], conclusion);
  }
  assert.equal(verdict({ ...base, conclusion: 'failure', needed: false }).red, false);
  // (c) cancelled (a newer merge replaced it), skipped or unknown: green, nothing deployed.
  for (const conclusion of ['cancelled', 'skipped', 'neutral', 'stale', '']) {
    const v = verdict({ ...base, conclusion, needed: true });
    assert.deepEqual([v.deploy, v.red], [false, false], conclusion);
    assert.match(v.line, /first later commit whose CI passes/);
  }
  // A passed CI of an older commit: the newest commit's CI decides.
  const old = verdict({ ciSha: A, tip: B, conclusion: 'success', needed: true });
  assert.deepEqual([old.deploy, old.red], [false, false]);
  assert.match(old.line, /main has moved on to bbbbbbb/);
});

test('decide: a passed CI on the newest commit starts the deploy when production lacks a change', async () => {
  const r = await run(
    ['decide'],
    { CI_SHA: A, CI_CONCLUSION: 'success' },
    {
      '/git/ref/heads/main': { object: { sha: A } },
      ...deployedAt(A, { supabase: A, 'packages/shared': DEP }),
      [`/compare/${A}...${DEP}`]: { status: 'behind' },
    },
  );
  assert.equal(r.code, 0, r.out);
  assert.equal(r.outputs.deploy, 'true');
  assert.match(r.out, /::notice title=Production follows CI::CI passed for commit aaaaaaa/);
});

test('decide: a commit that changes no server file still carries an earlier, undeployed change', async () => {
  // (c) The server change S merged before A; S's CI was cancelled when A merged. A changes only
  // lessons, but production still lacks S: A's passed CI deploys it.
  const S = 'c'.repeat(40);
  const r = await run(
    ['decide'],
    { CI_SHA: A, CI_CONCLUSION: 'success' },
    {
      '/git/ref/heads/main': { object: { sha: A } },
      ...deployedAt(A, { supabase: S }),
      [`/compare/${S}...${DEP}`]: { status: 'behind' },
    },
  );
  assert.equal(r.outputs.deploy, 'true', r.out);
});

test('decide: nothing to deploy when production holds the server code; red only for a failed CI that holds a change back', async () => {
  const held = {
    '/git/ref/heads/main': { object: { sha: A } },
    ...deployedAt(A, { supabase: DEP }),
  };
  let r = await run(['decide'], { CI_SHA: A, CI_CONCLUSION: 'success' }, held);
  assert.deepEqual([r.code, r.outputs.deploy], [0, 'false'], r.out);
  r = await run(['decide'], { CI_SHA: A, CI_CONCLUSION: 'failure' }, held);
  assert.deepEqual([r.code, r.outputs.deploy], [0, 'false'], r.out);
  r = await run(
    ['decide'],
    { CI_SHA: A, CI_CONCLUSION: 'failure' },
    {
      '/git/ref/heads/main': { object: { sha: A } },
      ...deployedAt(A, { 'packages/shared': A }),
      [`/compare/${A}...${DEP}`]: { status: 'behind' },
    },
  );
  assert.deepEqual([r.code, r.outputs.deploy], [1, 'false'], r.out);
  assert.match(r.out, /::error title=Production follows CI::CI failed for commit aaaaaaa/);
});

test('decide: a cancelled CI reads nothing; an older commit reads only the tip', async () => {
  let r = await run(['decide'], { CI_SHA: A, CI_CONCLUSION: 'cancelled' }, {});
  assert.deepEqual([r.code, r.outputs.deploy, r.calls.length], [0, 'false', 0], r.out);
  r = await run(
    ['decide'],
    { CI_SHA: A, CI_CONCLUSION: 'success' },
    { '/git/ref/heads/main': { object: { sha: B } } },
  );
  assert.deepEqual([r.code, r.outputs.deploy, r.calls.length], [0, 'false', 1], r.out);
});

test('decide: production never deployed counts as behind', async () => {
  const r = await run(
    ['decide'],
    { CI_SHA: A, CI_CONCLUSION: 'success' },
    {
      '/git/ref/heads/main': { object: { sha: A } },
      [LIST('production-follows-ci.yml')]: runs(),
      [LIST('production-environment.yml')]: runs(),
    },
  );
  assert.equal(r.outputs.deploy, 'true', r.out);
});

test('decide and ci refuse a sha that is not a full commit id, and an unreadable GitHub, as exit 2', async () => {
  for (const [args, env] of [
    [['decide'], { CI_SHA: 'main', CI_CONCLUSION: 'success' }],
    [['ci'], { HEAD_SHA: `${A}/../x` }],
    [['ci'], {}],
  ]) {
    const r = await run(args, env, {});
    assert.equal(r.code, 2, args[0]);
    assert.equal(r.outputs.deploy, undefined);
  }
  const r = await run(
    ['decide'],
    { CI_SHA: A, CI_CONCLUSION: 'success' },
    { '/git/ref/heads/main': new Error('github_http_403') },
  );
  assert.equal(r.code, 2);
  assert.equal(r.outputs.deploy, undefined);
  assert.match(r.out, /github_http_403/);
  assert.equal((await run(['other'], {}, {})).code, 2);
});

test('ci: waits while the CI of the commit runs, then passes', async () => {
  let looks = 0;
  const r = await run(
    ['ci'],
    { HEAD_SHA: A },
    {
      [CI(A)]: () =>
        ++looks < 3
          ? runs(ci(looks === 1 ? 'queued' : 'in_progress'))
          : runs(ci('completed', 'success')),
    },
  );
  assert.equal(r.code, 0, r.out);
  assert.equal(r.sleeps, 2);
  assert.match(r.out, /production-follows-ci.passed aaaaaaa/);
});

test('ci: a failed or cancelled CI refuses at once; one still running refuses at the deadline', async () => {
  for (const conclusion of ['failure', 'cancelled']) {
    const r = await run(['ci'], { HEAD_SHA: A }, { [CI(A)]: runs(ci('completed', conclusion)) });
    assert.equal(r.code, 1, conclusion);
    assert.equal(r.sleeps, 0);
    assert.match(
      r.out,
      new RegExp(`::error title=CI not passed::CI did not pass \\(${conclusion}\\)`),
    );
  }
  const r = await run(
    ['ci'],
    { HEAD_SHA: A, CI_WAIT_S: '300' },
    { [CI(A)]: runs(ci('in_progress')) },
  );
  assert.equal(r.code, 1);
  assert.equal(r.sleeps, 5);
  assert.match(r.out, /CI is still running for commit aaaaaaa/);
});

test('ci panel: the red line says what becomes of the website, not of the server', async () => {
  for (const conclusion of ['failure', 'cancelled']) {
    const r = await run(
      ['ci', 'panel'],
      { HEAD_SHA: A },
      { [CI(A)]: runs(ci('completed', conclusion)) },
    );
    assert.equal(r.code, 1, conclusion);
    assert.match(r.out, new RegExp(`CI did not pass \\(${conclusion}\\) for commit aaaaaaa`));
    assert.match(r.out, /build of the website stays unpublished/);
    assert.match(r.out, /next merge whose CI passes carries its code/);
    assert.doesNotMatch(r.out, /changed on production/);
  }
});

test('ci: a commit with no CI run waits ABSENT_S for one, then refuses, also for the panel', async () => {
  const r = await run(['ci', 'panel'], { HEAD_SHA: A, ABSENT_S: '120' }, { [CI(A)]: runs() });
  assert.equal(r.code, 1);
  assert.equal(r.sleeps, 2);
  assert.match(r.out, /::error title=CI not passed::CI never ran for commit aaaaaaa/);
});

test('ci: a failed read is tried again before the wait gives up', async () => {
  let looks = 0;
  let r = await run(
    ['ci'],
    { HEAD_SHA: A },
    {
      [CI(A)]: () =>
        ++looks < 3 ? new Error('github_http_502') : runs(ci('completed', 'success')),
    },
  );
  assert.equal(r.code, 0, r.out);
  assert.equal(r.sleeps, 2);
  assert.match(r.out, /read_failed try 2/);
  // Four failed reads in a row: unreadable, exit 2, never "passed".
  r = await run(['ci'], { HEAD_SHA: A }, { [CI(A)]: new Error('github_http_502') });
  assert.equal(r.code, 2);
  assert.equal(r.sleeps, 3);
  assert.doesNotMatch(r.out, /passed/);
});
