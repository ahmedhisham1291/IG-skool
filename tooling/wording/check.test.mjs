import assert from 'node:assert/strict';
import { test } from 'node:test';
import { problemsIn } from './check.mjs';

const count = (source) => problemsIn('strings.ts', source).length;

test('finds a mixed spelling, a word twice and a straight quote', () => {
  assert.equal(count("const a = 'Practise with quizzes';"), 1);
  assert.equal(count("const a = 'Choose a color';"), 1);
  assert.equal(count("const a = 'Who signs in in the app';"), 1);
  assert.equal(count('const a = "Your child\'s page";'), 1);
  assert.equal(count("const a = (n: string) => `${n}'s page`;"), 1);
});

test('leaves right texts, comments and types alone', () => {
  assert.equal(count("const a = 'Needs practice: colour, centre, metre and maths';"), 0);
  assert.equal(count("// Don't practise\nconst a: 'color' = 'Your child’s page';"), 0);
});
