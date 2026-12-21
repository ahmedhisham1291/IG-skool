// Needs the history of main (CI's content-pipeline job checks out with fetch-depth 0): the
// content of #343 (aa5111f0) against the main it was merged into fails, as its publish did;
// its fix #349 (eb02381a) against what was published before #343 passes, and so does main.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { compareStates, configAt, stateOf } from '../../src/published-state.mjs';

const root = path.resolve(import.meta.dirname, '..', '..', '..', '..');
const PR_343 = 'aa5111f0';
const FIX_349 = 'eb02381a';

async function stateAt(rev) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'published-343-'));
  try {
    const tar = spawnSync(
      'sh',
      [
        '-c',
        'git archive "$1" content tooling/content-publish/config.json | tar -x -C "$2"',
        '-',
        rev,
        dir,
      ],
      { cwd: root, encoding: 'utf8' },
    );
    assert.equal(tar.status, 0, tar.stderr);
    return await stateOf(path.join(dir, 'content'), await configAt(dir));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('the content of #343 fails against the main it was merged into', async () => {
  const { problems } = compareStates(await stateAt(`${PR_343}^`), await stateAt(PR_343));
  const quizTakes = problems.filter((p) => p.key.startsWith('exam_to_quiz:'));
  assert.equal(quizTakes.length, 16);
  assert.ok(
    quizTakes.every((p) => p.text.includes('14-position-and-transformation/unit-test.json')),
  );
  assert.ok(problems.some((p) => p.key.includes('14-1-0a-three-figure-bearings#e01-north-west')));
});

test('#349 passes against what was published before #343', async () => {
  const { problems } = compareStates(await stateAt(`${PR_343}^`), await stateAt(FIX_349));
  assert.deepEqual(problems, []);
});

test('main passes against the commit before it', async () => {
  const { problems } = compareStates(await stateAt('origin/main^'), await stateAt('origin/main'));
  assert.deepEqual(problems, []);
});
