import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { parseScript } from '../src/script.mjs';
import { plan, saidAt } from '../src/timing.mjs';

const LINES = [
  { start: 1, end: 3, text: 'Two goes in: two hundred and seventy.' },
  { start: 4, end: 6, text: 'That is odd, so try three: forty-five.' },
  { start: 7, end: 9, text: 'Three again: five.' },
];

test('a phrase is found at its line, by its place in the line, as whole words', () => {
  assert.equal(saidAt(LINES, 'Two goes in'), 1);
  assert.equal(
    saidAt(LINES, 'try three'),
    4 + (2 * 'that is odd, so '.length) / LINES[1].text.length,
  );
  assert.equal(saidAt(LINES, 'Three again'), 7, 'case does not matter');
  // "five." is first inside "forty-five." (a word of its own after the hyphen), then on its own.
  assert.ok(saidAt(LINES, 'five.') < 6);
  assert.ok(saidAt(LINES, 'five.', 2) > 7);
  assert.throws(() => saidAt(LINES, 'ive'), /phrase_not_in_narration/, 'not inside a word');
  assert.throws(() => saidAt(LINES, 'six'), /phrase_not_in_narration: "six"/);
});

// Runs a scene file without a browser: the builder is a stand-in that answers anything, except
// s.said, which is the real lookup over the scene's lines. Answers the phrases each scene asked for.
function runScenes(source, planned) {
  const blank = () => {};
  const any = new Proxy(blank, {
    get: (_, key) =>
      key === Symbol.toPrimitive ? () => 0 : key === Symbol.iterator ? function* () {} : any,
    apply: () => any,
  });
  let scenes = [];
  new Function('lessonVideo', source)((list) => (scenes = list));
  return scenes.map((scene, i) => {
    const asked = [];
    const s = new Proxy(
      {
        said: (phrase, n) => {
          asked.push(phrase);
          return saidAt(planned[i].scripted, phrase, n);
        },
      },
      { get: (target, key) => (key in target ? target[key] : any) },
    );
    scene(s);
    return asked;
  });
}

test('every phrase a lesson video waits for is in its scene narration', async () => {
  const root = new URL('../../../content/year-8/01-integers/', import.meta.url);
  for (const slug of [
    '1-1-factors-multiples-primes',
    '1-2-multiplying-dividing-integers',
    '1-3-square-cube-roots',
    '1-4-indices',
  ]) {
    const scenes = parseScript(await readFile(new URL(`${slug}/video/script.md`, root), 'utf8'));
    const src = await readFile(new URL(`${slug}/video/scenes.js`, root), 'utf8');
    const asked = runScenes(src, plan(scenes));
    assert.equal(asked.length, scenes.length, slug);
    assert.ok(
      asked.every((a) => a.length > 0),
      `${slug}: every scene times its steps by its words`,
    );
  }
});
