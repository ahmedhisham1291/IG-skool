// For the tests of the migration order guard (docs/adr/0091): the check run in small git
// repositories, whose origin/main is set by hand, as CI runs it after fetching main.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after } from 'node:test';

const CHECK = join(import.meta.dirname, 'check.mjs');
export const DIR = 'supabase/migrations';
export const A = '20261214090000_a.sql';
export const B = '20261215120000_b.sql';
export const BASE = { [A]: 'create table a ();\n', [B]: 'create table b ();\n' };
const roots = [];
after(() => roots.forEach((root) => rmSync(root, { recursive: true, force: true })));

/** Commits `files` (file to content, null deletes) in a repository. */
const committer = (root, git) => (files) => {
  for (const [file, content] of Object.entries(files)) {
    if (content === null) rmSync(join(root, DIR, file));
    else writeFileSync(join(root, DIR, file), content);
  }
  git('add', '-A');
  git('commit', '-q', '--allow-empty', '-m', 'step');
};

/** A repository whose main took `steps` (file to content, null deletes), with origin/main there. */
export function repo(...steps) {
  const root = mkdtempSync(join(tmpdir(), 'migration-order-'));
  roots.push(root);
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 'ci@example.invalid');
  git('config', 'user.name', 'ci');
  git('config', 'commit.gpgsign', 'false');
  mkdirSync(join(root, DIR), { recursive: true });
  const commit = committer(root, git);
  steps.forEach(commit);
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  return { root, git, commit };
}

/** A clone of main as CI makes it: only its last `depth` commits are there. */
export function shallow(from, depth) {
  const root = mkdtempSync(join(tmpdir(), 'migration-order-'));
  roots.push(root);
  const git = (...args) =>
    execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: 'pipe' });
  git('clone', '-q', `--depth=${depth}`, '--branch', 'main', `file://${from}`, '.');
  git('config', 'user.email', 'ci@example.invalid');
  git('config', 'user.name', 'ci');
  git('config', 'commit.gpgsign', 'false');
  return { root, git, commit: committer(root, git) };
}

/** A branch cut from main's tip with one commit of `files`. */
export function branch(files, ...mainSteps) {
  const r = repo(BASE, ...mainSteps);
  r.git('checkout', '-q', '-b', 'topic');
  r.commit(files);
  return r.root;
}

export function guard(root) {
  const run = spawnSync(process.execPath, [CHECK], { cwd: root, encoding: 'utf8' });
  return { status: run.status, out: run.stdout };
}

export function refused(root, ...words) {
  const { status, out } = guard(root);
  assert.equal(status, 1, out);
  for (const word of [...words, 'Merged migration edited', 'write the change as a new migration']) {
    assert.ok(out.includes(word), `${word} missing in: ${out}`);
  }
}

export function passes(root) {
  const { status, out } = guard(root);
  assert.equal(status, 0, out);
}
