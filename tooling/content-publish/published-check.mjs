#!/usr/bin/env node
// The content of this checkout against what main has published (W214, docs/adr/0120): fails,
// naming the files and question refs, when a publish run of this content after the base would be
// refused by a database rule that a fresh database cannot show (src/published-state.mjs).
//   node tooling/content-publish/published-check.mjs [--base <rev>] [--published <rev>]
// The base is the merge base with origin/main; on main itself, the commit before. `--published`
// names the commit of the last successful publish run while the latest run failed (CI looks it
// up): a refusal that holds against the base but not against it comes from content of main that
// never reached the database, and is a note (a fix of a failed publish, like #349 after #343).
import { spawnSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { compareStates, configAt, stateOf } from './src/published-state.mjs';

const root = path.resolve(import.meta.dirname, '..', '..');

function git(args) {
  const out = spawnSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 30 });
  if (out.status !== 0) throw new Error(`git ${args[0]}: ${out.stderr.trim().split('\n')[0]}`);
  return out.stdout.trim();
}

function baseRev(given) {
  if (given) return git(['rev-parse', '--verify', `${given}^{commit}`]);
  const head = git(['rev-parse', 'HEAD']);
  const base = git(['merge-base', 'HEAD', 'origin/main']);
  return base === head ? git(['rev-parse', 'HEAD^1']) : base;
}

/** The content and publish config of a commit, in a temporary folder. */
async function checkoutOf(rev) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'published-state-'));
  const tar = spawnSync(
    'sh',
    [
      '-c',
      `git archive "$1" content tooling/content-publish/config.json | tar -x -C "$2"`,
      '-',
      rev,
      dir,
    ],
    { cwd: root, encoding: 'utf8' },
  );
  if (tar.status !== 0) throw new Error(`git archive ${rev}: ${tar.stderr.trim()}`);
  return dir;
}

/** The state of a commit's content, read from a temporary copy. */
async function stateAt(rev) {
  const dir = await checkoutOf(rev);
  try {
    return await stateOf(path.join(dir, 'content'), await configAt(dir));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const { values } = parseArgs({
  options: { base: { type: 'string' }, published: { type: 'string' } },
});
const base = baseRev(values.base);
const after = await stateOf(path.join(root, 'content'), await configAt(root));
let { problems, notes } = compareStates(await stateAt(base), after);
if (values.published && problems.length > 0) {
  const published = git(['rev-parse', '--verify', `${values.published}^{commit}`]);
  const held = new Set(compareStates(await stateAt(published), after).problems.map((p) => p.key));
  for (const p of problems.filter((p) => !held.has(p.key)))
    notes.push(
      `not against the last publish ${published.slice(0, 10)}, so main's content behind it never published: ${p.text}`,
    );
  problems = problems.filter((p) => held.has(p.key));
}
for (const note of notes) console.log(`note: ${note}`);
if (problems.length > 0) {
  for (const problem of problems) console.log(`::error::${problem.text}`);
  console.log(
    `published-check: ${problems.length} problem(s) against ${base.slice(0, 10)}: the publish run would fail for everyone.`,
  );
  process.exitCode = 1;
} else {
  console.log(
    `published-check: ${after.lessons} lessons and ${after.units} unit tests publish after ${base.slice(0, 10)}.`,
  );
}
