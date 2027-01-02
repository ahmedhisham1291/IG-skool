import assert from 'node:assert/strict';
import { test } from 'node:test';
import { judge } from './voice-cues.mjs';

const say = (text) => text.split(' ').map((w, i) => [i, i + 0.5, w]);

test('a place over the end of a sentence is early when the real one comes later', () => {
  const words = say('Heads, tails. Tails, heads. Tails, tails.');
  assert.equal(judge(words, 'Tails, tails').at, 1);
  assert.equal(judge(words, 'Tails, tails').right, 4);
  assert.equal(judge(words, 'Tails, tails', 3).right, undefined);
});

test('a phrase that starts a sentence is not the same words inside one', () => {
  const words = say('But one of each is two paths. One of each is two out of four.');
  assert.equal(judge(words, 'One of each is two').right, 7);
  assert.equal(judge(words, 'one of each is two').right, undefined);
});

test('a phrase over two sentences that is said only there is right', () => {
  assert.equal(judge(say('Is it? No. The stem is first.'), 'No. The stem').right, undefined);
});

test('words the voice never says have no time', () => {
  assert.equal(judge(say('Six boxes.'), 'seven').at, undefined);
});
