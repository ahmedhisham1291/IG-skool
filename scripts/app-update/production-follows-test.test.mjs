// Lessons and app updates follow test to production (docs/adr/0121): the decision against
// recorded GitHub answers, and the shape of the workflows. Run by CI (the checks job).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { CI_JOB, KINDS, main } from './production-follows-test.mjs';
import { DEPLOY_STEPS } from './server-check.mjs';

// The commits of main, oldest first: a commit holds every commit before it.
const [OLD, LESSON, TIP, NEXT] = ['a', 'b', 'c', 'd'].map((c) => c.repeat(40));
const ORDER = [OLD, LESSON, TIP, NEXT];
const run = (id, sha, conclusion = 'success', more = {}) => ({
  id,
  head_sha: sha,
  status: 'completed',
  conclusion,
  event: 'push',
  display_title: 'A merge',
  ...more,
});
const going = (id, sha, more) => run(id, sha, null, { status: 'queued', ...more });
const EVERY = { event: 'workflow_dispatch', display_title: KINDS.lessons.title };

/** A GitHub where the newest commit is TIP, its lessons changed in LESSON and test has them. */
function world(change = {}) {
  return {
    tip: TIP,
    changed: LESSON,
    test: [run(1, LESSON)],
    production: [],
    ci: [run(2, TIP)],
    server: [run(3, TIP)],
    jobs: {},
    ...change,
  };
}

async function decide(w, kind = 'lessons') {
  const files = {
    [KINDS[kind].test]: () => w.test,
    [KINDS[kind].production]: () => (kind === 'app' ? w.test : w.production),
    'ci.yml': () => w.ci,
    'production-follows-ci.yml': () => [],
    'production-environment.yml': () => w.server,
  };
  const gh = async (path) => {
    if (w.broken) throw new Error('github_http_502');
    if (path === '/git/ref/heads/main') return { object: { sha: w.tip } };
    const list = /^\/actions\/workflows\/([\w.-]+)\/runs/.exec(path);
    if (list) return { workflow_runs: files[list[1]]() };
    const jobs = /^\/actions\/runs\/(\d+)\/jobs$/.exec(path);
    if (jobs) {
      const name = DEPLOY_STEPS['production-environment.yml'];
      return w.jobs[jobs[1]] ?? { jobs: [{ steps: [{ name, conclusion: 'success' }] }] };
    }
    if (path.startsWith('/commits?')) return [{ sha: w.changed }];
    if (path.startsWith('/commits/')) {
      return { files: [{ filename: 'packages/shared/src/index.ts' }] };
    }
    const [from, to] = /^\/compare\/(\w+)\.\.\.(\w+)$/.exec(path).slice(1);
    return { status: ORDER.indexOf(from) <= ORDER.indexOf(to) ? 'ahead' : 'behind' };
  };
  const outputs = {};
  const lines = [];
  let t = 0;
  const code = await main(
    [kind],
    { WAIT_S: '2700' },
    {
      gh,
      log: (line) => lines.push(line),
      summary: () => {},
      sleep: async (ms) => {
        t += ms;
        w.onSleep?.(w);
      },
      now: () => t,
      output: (key, value) => {
        outputs[key] = value;
      },
    },
  );
  return { code, ...outputs, out: lines.join('\n') };
}
const starts = async (w, kind) => (await decide(world(w), kind)).start;

test('a green test run, a green CI and a server that holds the commit start production', async () => {
  const done = await decide(world());
  assert.deepEqual([done.code, done.start, done.commit], [0, 'true', TIP]);
});

test('a test run that is red, by hand, missing or older than the lessons starts nothing', async () => {
  assert.equal(await starts({ test: [run(1, LESSON, 'failure')] }), 'false');
  assert.equal(await starts({ test: [run(5, LESSON, 'failure'), run(1, OLD)] }), 'false');
  assert.equal(await starts({ test: [run(1, LESSON, 'timed_out')] }), 'false');
  // One chosen lesson, or a dry run, looks the same from outside: only a merge's run counts.
  const byHand = run(1, LESSON, 'success', { event: 'workflow_dispatch' });
  assert.equal(await starts({ test: [byHand] }), 'false');
  assert.equal(await starts({ test: [] }), 'false');
  assert.equal(await starts({ test: [run(1, OLD)] }), 'false');
  assert.equal(await starts({ test: [run(5, LESSON, 'cancelled'), run(1, OLD)] }), 'false');
});

test('it never takes the queue place of a run to test', async () => {
  assert.equal(await starts({ test: [going(5, TIP), run(1, LESSON)] }), 'false');
  const byHand = going(5, TIP, { event: 'workflow_dispatch' });
  assert.equal(await starts({ test: [byHand, run(1, LESSON)] }), 'false');
});

test('CI must have passed for the newest commit', async () => {
  for (const ci of [[], [going(2, TIP)], [run(2, TIP, 'failure')], [run(2, TIP, 'cancelled')]]) {
    assert.equal(await starts({ ci }), 'false');
  }
});

test('the production server comes first: it waits for a deploy, and stops when none comes', async () => {
  assert.equal(await starts({ server: [run(3, OLD)] }), 'false');
  const w = world({
    server: [going(4, TIP), run(3, OLD)],
    onSleep: (x) => (x.server = [run(4, TIP)]),
  });
  assert.equal((await decide(w)).start, 'true');
  // A test run that arrived during the wait is not pushed out of the queue.
  const late = world({
    server: [going(4, TIP), run(3, OLD)],
    onSleep: (x) => {
      x.server = [run(4, TIP)];
      x.test = [going(6, NEXT), ...x.test];
    },
  });
  assert.equal((await decide(late)).start, 'false');
  const moved = world({
    server: [going(4, TIP), run(3, OLD)],
    onSleep: (x) => {
      x.server = [run(4, TIP)];
      x.tip = NEXT;
    },
  });
  assert.equal((await decide(moved)).start, 'false');
});

test('what production has, or is getting, is not sent again', async () => {
  assert.equal(await starts({ production: [run(7, LESSON, 'success', EVERY)] }), 'false');
  assert.equal(await starts({ production: [going(7, LESSON, EVERY)] }), 'false');
  assert.equal(await starts({ production: [run(7, OLD, 'success', EVERY)] }), 'true');
  // A run by hand of some lessons does not count as having sent every lesson.
  const some = run(7, TIP, 'success', { event: 'workflow_dispatch' });
  assert.equal(await starts({ production: [some] }), 'true');
});

test('one try per commit: a failed or stopped run is tried again only with the next commit', async () => {
  const jobs = { 7: { jobs: [{ steps: [{ name: 'Set up job' }] }] } };
  for (const end of ['failure', 'timed_out', 'cancelled']) {
    assert.equal(await starts({ jobs, production: [run(7, TIP, end, EVERY)] }), 'false', end);
    assert.equal(await starts({ jobs, production: [run(7, LESSON, end, EVERY)] }), 'true', end);
  }
});

test('a run replaced in the queue is not lost: the next start covers its lessons', async () => {
  const jobs = { 7: { jobs: [] } };
  const replaced = run(7, TIP, 'cancelled', EVERY);
  assert.equal(
    await starts({ jobs, production: [replaced, run(6, OLD, 'success', EVERY)] }),
    'true',
  );
  // A run that stopped because main moved past its commit was no try either.
  assert.equal(await starts({ production: [run(7, TIP, 'skipped', EVERY)] }), 'true');
});

test('a run by hand that stopped because CI was not green yet does not use up the try', async () => {
  const asked = { name: CI_JOB, steps: [{ name: 'Set up job' }] };
  const refused = run(7, TIP, 'failure', EVERY);
  const skipped = { name: 'publish', conclusion: 'skipped', steps: [] };
  const jobs = { 7: { jobs: [asked, skipped] } };
  assert.equal(await starts({ jobs, production: [refused] }), 'true');
  // Once the production job itself began, the try counts; so does a run someone stopped.
  const began = { 7: { jobs: [asked, { name: 'publish', steps: [{ name: 'Set up job' }] }] } };
  assert.equal(await starts({ jobs: began, production: [refused] }), 'false');
  assert.equal(await starts({ jobs, production: [run(7, TIP, 'cancelled', EVERY)] }), 'false');
  for (const { production } of Object.values(KINDS)) {
    assert.ok(read(production).includes(`\n    name: ${CI_JOB}\n`), production);
  }
});

test('app updates follow the same rule in their one workflow file', async () => {
  const sent = { event: 'workflow_dispatch', display_title: KINDS.app.title };
  assert.equal(await starts({}, 'app'), 'true');
  assert.equal(await starts({ test: [run(1, LESSON, 'failure')] }, 'app'), 'false');
  assert.equal(
    await starts({ test: [run(7, TIP, 'success', sent), run(1, LESSON)] }, 'app'),
    'false',
  );
  assert.equal(await starts({ test: [going(7, OLD, sent), run(1, LESSON)] }, 'app'), 'true');
});

test('GitHub that cannot be read starts nothing', async () => {
  const done = await decide(world({ broken: true }));
  assert.deepEqual([done.code, done.start], [2, undefined]);
  assert.equal(await main(['build'], {}, { log: () => {} }), 2);
});

const read = (file) =>
  readFileSync(new URL(`../../.github/workflows/${file}`, import.meta.url), 'utf8');
const follow = read('production-follows-test.yml');

test('the paths and titles of the script are those of the workflows', () => {
  for (const { test: file, paths } of Object.values(KINDS)) {
    const own = [...read(file).matchAll(/^ {6}- '([^']+)'$/gm)].map((m) => m[1]);
    assert.deepEqual(
      own.map((p) => p.replace(/\/\*\*$/, '')),
      paths,
    );
  }
  const lessons = read(KINDS.lessons.production);
  assert.match(
    lessons,
    /^run-name: "Publish lessons to production: \$\{\{ inputs\.confirm == 'production' && inputs\.lessons == '' && !inputs\.dry_run && 'every lesson' \|\| /m,
  );
  assert.match(
    read('app-update.yml'),
    /format\('App update: \{0\} \{1\}', inputs\.action, inputs\.target\)/,
  );
  for (const yml of [lessons, read('app-update.yml')]) {
    assert.match(yml, /\(inputs\.commit == '' \|\| inputs\.commit == github\.sha\)\n/);
  }
});

test('the follower sends every lesson without the paid voice, starts no build and holds no secret', () => {
  const starts = follow.split('\n').filter((line) => line.includes('/dispatches"'));
  assert.equal(starts.length, 2);
  assert.match(starts[0], /publish-lessons-production\.yml\/dispatches" -f ref=main /);
  assert.match(starts[0], /inputs\[copy_narration\]=true' -f 'inputs\[voice_api\]=false'/);
  // No lesson is named: the run compares every lesson with what production holds.
  assert.doesNotMatch(starts[0], /inputs\[lessons\]/);
  assert.match(starts[1], /app-update\.yml\/dispatches" -f ref=main -f 'inputs\[action\]=update'/);
  assert.doesNotMatch(follow, /app-build|secrets\.|^ +environment:/m);
  assert.match(follow, /AUTO_PANEL_URL: \$\{\{ vars\.PRODUCTION_PANEL_URL \}\}/);
  assert.match(follow, /^permissions:\n {2}contents: read\n\n/m);
  for (const [, ref] of follow.matchAll(/uses: ([^\s]+)/g)) assert.match(ref, /@[0-9a-f]{40}$/);
  for (const line of follow.split('\n').filter((l) => /^ +(run:|echo|if \[)/.test(l))) {
    assert.doesNotMatch(line, /\$\{\{/);
  }
});
