import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { parseScript } from '../src/script.mjs';
import {
  cueLines,
  plan,
  readTimings,
  splitCaptions,
  stepDrift,
  timeMap,
  toVtt,
} from '../src/timing.mjs';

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

// Scene 1 said with a long pause after its first sentence and a slow second one (W56).
const SPOKEN = {
  scenes: [
    {
      scene: 1,
      start: 0.5,
      end: 12,
      lines: [
        { start: 0.5, end: 2 },
        { start: 4, end: 12 },
      ],
    },
    { scene: 2, start: 13, end: 17, lines: [{ start: 13, end: 17 }] },
  ],
};

test('with the spoken span of every line, each caption shows while its line is spoken', () => {
  const scenes = parseScript(SCRIPT);
  const p = plan(scenes, { timings: readTimings(SPOKEN, 2), audioLength: 18 });
  assert.deepEqual(
    p[0].cues.map((c) => [c.start, c.end]),
    [
      [0.5, 2],
      [4, 12],
    ],
  );
  assert.deepEqual(
    p[1].cues.map((c) => [p[1].start + c.start, p[1].start + c.end]),
    [[13, 17]],
  );
  assert.match(toVtt(p), /00:00:04\.000 --> 00:00:12\.000\nAnother one/);
});

test('a step drawn with a line appears when the voice says that line, not stretched evenly', () => {
  const scenes = parseScript(SCRIPT);
  const p = plan(scenes, { timings: readTimings(SPOKEN, 2), audioLength: 18 });
  const map = timeMap(p[0].anchors);
  // Where the script shows the second line (a video made from its durations)...
  const [first, second] = cueLines(splitCaptions(scenes[0].narration), 0.3, 9.4);
  // ...a step drawn there appears as the voice starts that line, half-way through it at its middle.
  assert.equal(map(second.start), 4);
  assert.equal(map((second.start + second.end) / 2), 8);
  assert.equal(map(first.start), 0.5);
  assert.equal(map(0), 0, 'a scene starts at its start');
  assert.equal(stepDrift(scenes, p), 0);
  // Stretched evenly (the old way) it came 0.4 s before the voice.
  const even = plan(scenes, {
    timings: readTimings(SPOKEN, 2).map(({ lines, ...t }) => t),
    audioLength: 18,
  });
  assert.ok(timeMap(even[0].anchors)(second.start) - 4 > 0.35);
});

test('the time map is piecewise linear and a shared second belongs to the next line', () => {
  const map = timeMap([
    [0, 0],
    [2, 3],
    [2, 5],
    [4, 6],
  ]);
  assert.equal(map(1), 1.5);
  assert.equal(map(2), 5, 'the next line starts after the pause');
  assert.equal(map(3), 5.5);
  assert.equal(map(6), 7, 'past the end it keeps the last slope');
});

test('lines of a scene must be in order inside its span', () => {
  const bad = (lines) => () => readTimings({ scenes: [{ scene: 1, start: 1, end: 5, lines }] }, 1);
  assert.throws(bad([]), /timings_lines_invalid/);
  assert.throws(bad([{ start: 0.5, end: 2 }]), /timings_lines_out_of_order/);
  assert.throws(
    bad([
      { start: 1, end: 3 },
      { start: 2, end: 4 },
    ]),
    /timings_lines_out_of_order/,
  );
  assert.throws(bad([{ start: 1, end: 6 }]), /timings_lines_out_of_order/);
  const scenes = parseScript(SCRIPT);
  const wrongCount = { scenes: SPOKEN.scenes.map((s) => ({ ...s, lines: s.lines.slice(0, 1) })) };
  assert.throws(
    () => plan(scenes, { timings: readTimings(wrongCount, 2), audioLength: 18 }),
    /timings_lines_count_mismatch/,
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
