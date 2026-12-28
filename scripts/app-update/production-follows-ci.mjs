// Production, server and website, takes a commit only after CI passed for that exact commit
// (docs/adr/0091, amends 0083). Two questions, read from GitHub (GH_TOKEN, GITHUB_REPOSITORY):
//   node production-follows-ci.mjs ci [panel]   did the CI workflow succeed for HEAD_SHA on main?
//     Waits while its run is queued or running (up to CI_WAIT_S seconds, default 4800), and up
//     to ABSENT_S seconds (default 600) for a run to be listed at all. Run by "Production
//     environment" before its deploy job, and by "Production panel" (with `panel`, which
//     only changes the words) before it looks at the server. Exit 0: it succeeded; 1: it failed,
//     was cancelled, never ran or is still running at the deadline (one line says what to do).
//   node production-follows-ci.mjs decide   run by "Production follows CI" when a CI run on main
//     ends (CI_SHA, CI_CONCLUSION from that run): should "Production environment" start now?
//     Only when CI passed on the newest commit of main and production lacks a change under
//     DEPLOY_PATHS. Writes deploy=true|false to GITHUB_OUTPUT. Exit 0; 1 when CI failed on the
//     newest commit and that holds back a server change (a red run).
// Exit 2 in both: GitHub could not be read, or a sha is not a full commit id.
import { appendFileSync } from 'node:fs';

import { deployState, gh, isPending, missingIn } from './server-check.mjs';

/** What "Production environment" puts on the server: the paths that started it on a merge
 * before record 0091, the same as "Deploy test server" on its own side. */
export const DEPLOY_PATHS = [
  'supabase',
  'packages/shared',
  'tooling/functions-deploy',
  'scripts/lib/hosted.sh',
  'scripts/prod-env/configure.sh',
  '.github/workflows/production-environment.yml',
];

const CI_RUNS = (sha) => `/actions/workflows/ci.yml/runs?branch=main&head_sha=${sha}&per_page=10`;
const FAILED = new Set(['failure', 'timed_out', 'startup_failure', 'action_required']);
const SHA = /^[0-9a-f]{40}$/;
const POLL_S = 60;
const READ_TRIES = 4;
const TITLE = 'Production follows CI';

/** The CI runs of one commit (newest first) to: success, pending, absent, or the conclusion of
 * the newest. One success is enough: a re-run that passed counts. */
export function ciState(runs) {
  const list = runs.workflow_runs ?? [];
  if (list.some((run) => run.status === 'completed' && run.conclusion === 'success')) {
    return 'success';
  }
  if (isPending(runs)) return 'pending';
  if (list.length === 0) return 'absent';
  return list[0].conclusion ?? 'unknown';
}

/** The decision of "Production follows CI", from what GitHub said. `needed` is asked only when
 * the answer depends on it. */
export function verdict({ conclusion, ciSha, tip, needed }) {
  const c = short(ciSha);
  if (conclusion !== 'success' && !FAILED.has(conclusion)) {
    return {
      deploy: false,
      red: false,
      line: `CI for commit ${c} did not run to the end (${conclusion}), as when a newer merge replaces it. Nothing was deployed; its server change goes out with the first later commit whose CI passes.`,
    };
  }
  if (ciSha !== tip) {
    return {
      deploy: false,
      red: false,
      line: `CI ended for commit ${c}, but main has moved on to ${short(tip)}: the CI of the newest commit decides. Nothing was deployed.`,
    };
  }
  if (conclusion === 'success') {
    return needed
      ? { deploy: true, red: false, line: `CI passed for commit ${c}: production is updated now.` }
      : {
          deploy: false,
          red: false,
          line: `CI passed for commit ${c}; production already runs its server code. Nothing to deploy.`,
        };
  }
  return needed
    ? {
        deploy: false,
        red: true,
        line: `CI failed for commit ${c}, so its server change was not deployed to production. It goes out by itself with the first later commit whose CI passes.`,
      }
    : {
        deploy: false,
        red: false,
        line: `CI failed for commit ${c}; production holds all its server code, so nothing waits.`,
      };
}

/** Does production lack a change under DEPLOY_PATHS that `head` has (or was it never deployed)? */
async function behind(gh, head) {
  const [deployed] = (await deployState(gh, 'production')).shas;
  if (!deployed) return true;
  const commits = [];
  for (const path of DEPLOY_PATHS) {
    const [newest] = await gh(`/commits?sha=${head}&path=${path}&per_page=1`);
    if (newest?.sha) commits.push(newest.sha);
  }
  return (await missingIn(gh, deployed, commits)).length > 0;
}

async function decide(io, env) {
  const conclusion = env.CI_CONCLUSION ?? '';
  const ciSha = env.CI_SHA ?? '';
  if (!SHA.test(ciSha)) throw new Error('bad_sha');
  let tip = ciSha;
  let needed = false;
  if (conclusion === 'success' || FAILED.has(conclusion)) {
    tip = (await io.gh('/git/ref/heads/main')).object?.sha ?? '';
    if (tip === ciSha) needed = await behind(io.gh, ciSha);
  }
  const result = verdict({ conclusion, ciSha, tip, needed });
  io.output('deploy', String(result.deploy));
  io.log(`::${result.red ? 'error' : 'notice'} title=${TITLE}::${result.line}`);
  return result.red ? 1 : 0;
}

/** One read during the long CI wait: a failed read (a passing 5xx) is tried again, up to
 * READ_TRIES reads a minute apart, before the wait gives up as unreadable. */
async function readAgain(io, path) {
  for (let tries = 1; ; tries += 1) {
    try {
      return await io.gh(path);
    } catch (error) {
      if (tries >= READ_TRIES) throw error;
      io.log(`production-follows-ci.read_failed try ${tries}; reading again in a minute`);
      await io.sleep(POLL_S * 1000);
    }
  }
}

async function waitForCi(io, env, asker) {
  const head = env.HEAD_SHA ?? '';
  if (!SHA.test(head)) throw new Error('bad_sha');
  const start = io.now();
  const deadline = start + Number(env.CI_WAIT_S ?? 4800) * 1000;
  const absentUntil = start + Number(env.ABSENT_S ?? 600) * 1000;
  for (;;) {
    const state = ciState(await readAgain(io, CI_RUNS(head)));
    if (state === 'success') {
      io.log(`production-follows-ci.passed ${short(head)}`);
      return 0;
    }
    const wait = state === 'pending' ? deadline : state === 'absent' ? absentUntil : 0;
    if (io.now() >= wait) return notPassed(io, asker, head, state);
    io.log(
      `production-follows-ci.waiting ${short(head)}: CI is ${state}; looking again in a minute`,
    );
    await io.sleep(POLL_S * 1000);
  }
}

function notPassed(io, asker, head, state) {
  const why =
    state === 'pending'
      ? 'is still running'
      : state === 'absent'
        ? 'never ran'
        : `did not pass (${state})`;
  const then =
    asker === 'panel'
      ? 'so its build of the website stays unpublished. The build of the next merge whose CI passes carries its code. If this is still the newest commit on main and its CI turns green, run this check again.'
      : 'so nothing was changed on production. Start this workflow again once CI is green for the newest commit on main (Actions, CI).';
  io.log(`::error title=CI not passed::CI ${why} for commit ${short(head)}, ${then}`);
  return 1;
}

const short = (sha) => sha.slice(0, 7);

/** The command line, with GitHub, the log, the clock and the step output given. */
export async function main(args, env, io) {
  try {
    if (args[0] === 'decide') return await decide(io, env);
    if (args[0] === 'ci') return await waitForCi(io, env, args[1]);
    io.log('Use: node production-follows-ci.mjs ci [panel]|decide');
    return 2;
  } catch (error) {
    const why = error instanceof Error ? error.message : 'unknown';
    io.log(
      `::error title=${TITLE}::Could not read GitHub (${why}), so nothing was deployed. Start the run again in a few minutes.`,
    );
    return 2;
  }
}

if (process.argv[1] === import.meta.filename) {
  const io = {
    gh,
    log: (line) => console.log(line),
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    now: () => Date.now(),
    output: (key, value) => {
      if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`);
    },
  };
  process.exit(await main(process.argv.slice(2), process.env, io));
}
