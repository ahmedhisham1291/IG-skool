// Lessons and app updates reach production by themselves after they reached test
// (docs/adr/0121). Run by "Production follows test" each time a run ends that may have changed
// the answer; the event only wakes it, GitHub's state decides:
//   node production-follows-test.mjs lessons|app     (GH_TOKEN, GITHUB_REPOSITORY, WAIT_S)
// It writes start=true|false and commit=<sha> to GITHUB_OUTPUT. It starts only when, for the
// newest commit of main, every one of these holds, and stays off when unsure:
//   1. no run to test of that kind is queued or running (its end wakes this again);
//   2. production did not already get, and does not already have on the way, the same files;
//   3. it was not tried for this commit yet (one automatic try per commit of main);
//   4. the newest run to test that a merge started succeeded, and holds every change to the
//      files of that kind. A red run never counts, whatever failed in it;
//   5. CI passed for the commit;
//   6. the production server holds the commit's server code (waits while a deploy is running).
// A production run always sends everything that differs, so one start covers every change since
// the last one: a run that was replaced in the queue loses nothing.
// Exit 0: decided; 2: GitHub could not be read, or a wrong argument.
import { appendFileSync } from 'node:fs';

import { ciState } from './production-follows-ci.mjs';
import { gh, isPending, main as serverCheck, missingIn } from './server-check.mjs';

/** Per kind: the workflow that sends to test, the paths that start it on a merge, the workflow
 * that sends to production, and the title (its run-name) of a run that sends everything. */
export const KINDS = {
  lessons: {
    test: 'publish-lessons.yml',
    paths: [
      'content',
      'tooling/lesson-video',
      'tooling/rich-video',
      'tooling/content-publish',
      'supabase/functions/content-publish',
    ],
    production: 'publish-lessons-production.yml',
    title: 'Publish lessons to production: every lesson',
  },
  app: {
    test: 'app-update.yml',
    paths: [
      'apps/mobile',
      'packages/shared',
      'package.json',
      'pnpm-lock.yaml',
      'pnpm-workspace.yaml',
      'patches',
    ],
    production: 'app-update.yml',
    title: 'App update: update production',
  },
};

/** The job of the production workflows that asks for a green CI before anything is sent. */
export const CI_JOB = 'CI passed for this commit';

const TITLE = 'Production follows test';
const short = (sha) => sha.slice(0, 7);
const pending = (run) => isPending({ workflow_runs: [run] });
const runsOf = async (io, file) =>
  (await io.gh(`/actions/workflows/${file}/runs?branch=main&per_page=30`)).workflow_runs ?? [];

/** Not a try: a cancelled run that never started a step was replaced in the queue, and a run by
 * hand that failed before any job but CI_JOB began was started while CI was not green yet. */
async function neverTried(io, run) {
  if (run.conclusion !== 'cancelled' && run.conclusion !== 'failure') return false;
  const { jobs = [] } = await io.gh(`/actions/runs/${run.id}/jobs`);
  const began = jobs.filter((job) => (job.steps ?? []).length > 0);
  if (run.conclusion === 'cancelled') return began.length === 0;
  return began.length > 0 && began.every((job) => job.name === CI_JOB);
}

/** The newest run that sent (or is sending) everything to production, or null. */
async function newestSent(io, runs, title) {
  for (const run of runs) {
    if (run.display_title !== title || run.conclusion === 'skipped') continue;
    if (!(await neverTried(io, run))) return run;
  }
  return null;
}

/** Points 1 to 5 for the newest commit of main. */
async function judge(io, kind) {
  const { test, paths, production, title } = KINDS[kind];
  const tip = (await io.gh('/git/ref/heads/main')).object.sha;
  const no = (line) => ({ start: false, tip, line });

  const testRuns = (await runsOf(io, test)).filter((run) => run.display_title !== title);
  if (testRuns.some(pending)) return no('a run to test is queued or running; its end decides');

  const changes = new Set();
  for (const path of paths) {
    const [newest] = await io.gh(`/commits?sha=${tip}&path=${path}&per_page=1`);
    if (newest?.sha) changes.add(newest.sha);
  }
  const holds = async (sha) => (await missingIn(io.gh, sha, [...changes])).length === 0;

  const sent = await newestSent(io, await runsOf(io, production), title);
  if (sent && (pending(sent) || sent.conclusion === 'success') && (await holds(sent.head_sha))) {
    return no(`production already has these files, or run ${sent.id} is sending them`);
  }
  if (sent && !pending(sent) && sent.conclusion !== 'success' && sent.head_sha === tip) {
    return no(`run ${sent.id} already tried this commit and did not succeed; read it first`);
  }

  const tested = testRuns.find((run) => run.event === 'push' && run.conclusion !== 'cancelled');
  if (!tested) return no('no run to test after a merge is on record');
  if (tested.conclusion !== 'success') {
    return no(`the newest run to test (${tested.id}) did not succeed`);
  }
  if (!(await holds(tested.head_sha))) return no('the newest changes did not reach test yet');

  const ci = ciState(
    await io.gh(`/actions/workflows/ci.yml/runs?branch=main&head_sha=${tip}&per_page=10`),
  );
  if (ci !== 'success') return no(`CI has not passed for this commit (${ci})`);
  return { start: true, tip, line: `test run ${tested.id} succeeded and CI passed` };
}

async function decide(io, env, kind) {
  const first = await judge(io, kind);
  if (!first.start) return first;
  const code = await serverCheck(
    ['production'],
    { HEAD_SHA: first.tip, WAIT_S: env.WAIT_S ?? '0', REPORT: 'quiet' },
    io,
  );
  if (code === 2) throw new Error('server_check');
  if (code !== 0) {
    return { ...first, start: false, line: 'the production server does not hold this commit yet' };
  }
  // The wait may have been long: everything is asked again, for the same commit only.
  const again = await judge(io, kind);
  if (again.start && again.tip !== first.tip) {
    return { ...again, start: false, line: 'main moved on; the newest commit decides' };
  }
  return again;
}

/** The command line, with GitHub, the log, the clock and the step output given. */
export async function main(args, env, io) {
  const [kind] = args;
  if (!Object.hasOwn(KINDS, kind ?? '')) {
    io.log('Use: node production-follows-test.mjs lessons|app');
    return 2;
  }
  try {
    const { start, tip, line } = await decide(io, env, kind);
    io.output('start', String(start));
    io.output('commit', tip);
    const did = start ? 'Production run started' : 'Nothing started';
    io.log(`::notice title=${TITLE} (${kind})::${did} for commit ${short(tip)}: ${line}.`);
    io.summary(`**${kind}**: ${did.toLowerCase()} for commit ${short(tip)}: ${line}.`);
    return 0;
  } catch (error) {
    const why = error instanceof Error ? error.message : 'unknown';
    io.log(
      `::error title=${TITLE} (${kind})::Could not read GitHub (${why}), so nothing was started. The next merge tries again.`,
    );
    return 2;
  }
}

if (process.argv[1] === import.meta.filename) {
  const append = (file, text) => file && appendFileSync(file, `${text}\n`);
  const io = {
    gh,
    log: (line) => console.log(line),
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    now: () => Date.now(),
    output: (key, value) => append(process.env.GITHUB_OUTPUT, `${key}=${value}`),
    summary: (text) => append(process.env.GITHUB_STEP_SUMMARY, text),
  };
  process.exit(await main(process.argv.slice(2), process.env, io));
}
