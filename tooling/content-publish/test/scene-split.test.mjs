import assert from 'node:assert/strict';
import test from 'node:test';
import { checkRates, parseSilences, splitScenes } from '../src/scene-split.mjs';

const LOG = [
  '[silencedetect @ 0x1] silence_start: -0.01',
  '[silencedetect @ 0x1] silence_end: 0.4 | silence_duration: 0.41',
  '[silencedetect @ 0x1] silence_start: 5.0',
  '[silencedetect @ 0x1] silence_end: 5.5 | silence_duration: 0.5',
  '[silencedetect @ 0x1] silence_start: 10.0',
  '[silencedetect @ 0x1] silence_end: 12.1 | silence_duration: 2.1',
  '[silencedetect @ 0x1] silence_start: 20.0',
].join('\n');

test('silences are read from ffmpeg, a silence at the end runs to the end', () => {
  assert.deepEqual(parseSilences(LOG), [
    { start: 0, end: 0.4 },
    { start: 5, end: 5.5 },
    { start: 10, end: 12.1 },
    { start: 20, end: Infinity },
  ]);
});

test('the longest pauses are the scene joins', () => {
  assert.deepEqual(splitScenes(parseSilences(LOG), 21, 2), [
    { scene: 1, start: 0.4, end: 10 },
    { scene: 2, start: 12.1, end: 20 },
  ]);
});

test('too few or unclear breaks fail with one plain line', () => {
  assert.throws(
    () => splitScenes(parseSilences(LOG), 21, 4),
    /found 3 parts but the script has 4 scenes/,
  );
  const unclear = [
    { start: 0, end: 0.3 },
    { start: 4, end: 5.0 },
    { start: 9, end: 9.9 },
  ];
  assert.throws(() => splitScenes(unclear, 15, 2), /scene_breaks_unclear/);
});

test('a scene spoken far faster or slower than the others means a wrong break', () => {
  const spans = [
    { start: 0, end: 10 },
    { start: 12, end: 22 },
    { start: 24, end: 30 },
  ];
  assert.deepEqual(checkRates(spans, [150, 140, 90]), [15, 14, 15]);
  assert.throws(() => checkRates(spans, [150, 140, 200]), /scene 3 is spoken at 33.3/);
});
