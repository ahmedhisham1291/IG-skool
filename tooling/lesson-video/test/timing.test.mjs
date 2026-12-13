import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { parseScript } from '../src/script.mjs';
import { plan, readTimings, splitCaptions, toVtt } from '../src/timing.mjs';

const SCRIPT = `# A script

## Scene 1: Hook

**Narration:**
"One sentence here. Another one, a little longer, with a comma."

**On screen:**
1. 0.0 s: something.

**Duration:** 10 seconds

## Scene 2 — Next

**Narration:**
Second scene text.

**On screen:**
1. 0.0 s: more.

**Duration:** 5 seconds
`;

test('parses scenes in both heading styles and strips quotes', () => {
  const s = parseScript(SCRIPT);
  assert.equal(s.length, 2);
  assert.deepEqual(
    s.map((x) => [x.number, x.title, x.duration]),
    [
      [1, 'Hook', 10],
      [2, 'Next', 5],
    ],
  );
  assert.equal(s[0].narration, 'One sentence here. Another one, a little longer, with a comma.');
});

test('splits long sentences into caption lines of at most 84 characters', () => {
  const long =
    'This sentence is long enough, with a comma in the middle, that it has to be split into two caption lines.';
  const lines = splitCaptions(long);
  assert.ok(lines.length >= 2);
  assert.ok(lines.every((l) => l.length <= 84));
  assert.equal(lines.join(' '), long);
});

test('uses the script durations without timings', () => {
  const p = plan(parseScript(SCRIPT));
  assert.deepEqual(
    p.map((s) => [s.start, s.frames]),
    [
      [0, 300],
      [10, 150],
    ],
  );
  const vtt = toVtt(p);
  assert.match(vtt, /^WEBVTT/);
  assert.match(vtt, /00:00:10\.300 --> /);
});

test('fits scenes to recorded narration timings', () => {
  const scenes = parseScript(SCRIPT);
  const timings = readTimings(
    {
      scenes: [
        { scene: 1, start: 0.5, end: 12 },
        { scene: 2, start: 13, end: 17 },
      ],
    },
    2,
  );
  const p = plan(scenes, { timings, audioLength: 18 });
  assert.equal(p[0].start, 0);
  assert.equal(p[1].start, 12.5);
  assert.equal(p[1].length, 17 + 1.5 - 12.5);
  assert.equal(p[1].cues[0].start, 0.5);
  assert.throws(
    () => readTimings([{ scene: 1, start: 0, end: 1 }], 2),
    /timings_scene_count_mismatch/,
  );
});

test('every lesson script has a scene file with the same number of scenes', async () => {
  const root = new URL('../../../content/year-8/01-integers/', import.meta.url);
  for (const slug of [
    '1-1-factors-multiples-primes',
    '1-2-multiplying-dividing-integers',
    '1-3-square-cube-roots',
    '1-4-indices',
  ]) {
    const scenes = parseScript(await readFile(new URL(`${slug}/video/script.md`, root), 'utf8'));
    const src = await readFile(new URL(`${slug}/video/scenes.js`, root), 'utf8');
    const count = (src.match(/^ {2}\/\/ Scene \d+/gm) || []).length;
    assert.equal(count, scenes.length, slug);
  }
});
