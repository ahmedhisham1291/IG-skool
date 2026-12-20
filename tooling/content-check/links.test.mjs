import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { linksUnder, SERVED } from './links.mjs';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'links.mjs');
const run = (...dirs) => spawnSync(process.execPath, [SCRIPT, ...dirs], { encoding: 'utf8' });

function lessonFolder(t) {
  const dir = mkdtempSync(path.join(tmpdir(), 'content-links-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const rich = path.join(dir, 'year-8', 'lesson', 'video-rich');
  mkdirSync(rich, { recursive: true });
  writeFileSync(path.join(rich, 'index.html'), '<p>a scene</p>');
  return { dir, rich };
}

test('a folder without links passes', (t) => {
  const { dir } = lessonFolder(t);
  assert.deepEqual(linksUnder(dir, dir), []);
  const result = run(dir);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /no symbolic links/);
});

test('a link to a file outside is named and fails the check', (t) => {
  const { dir, rich } = lessonFolder(t);
  symlinkSync('/proc/self/environ', path.join(rich, 'x.js'));
  assert.deepEqual(linksUnder(dir, dir), [path.join('year-8', 'lesson', 'video-rich', 'x.js')]);
  const result = run(dir);
  assert.equal(result.status, 1);
  assert.match(
    result.stdout,
    /^::error .*symbolic link where lessons are served: .*video-rich\/x\.js$/m,
  );
});

test('a link to a folder is named and not followed', (t) => {
  const { dir, rich } = lessonFolder(t);
  symlinkSync('/etc', path.join(rich, 'lib'));
  assert.deepEqual(linksUnder(dir, dir), [path.join('year-8', 'lesson', 'video-rich', 'lib')]);
  assert.equal(run(dir).status, 1);
});

test('the repository serves no link from content/ or the cast', () => {
  assert.deepEqual(SERVED, ['content', 'tooling/rich-video/cast']);
  assert.deepEqual(
    SERVED.flatMap((dir) => linksUnder(dir)),
    [],
  );
});
