// The lab "Biased questions": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const percent = (part, all) => (part * 100) / all;

const hand = {
  'work 1': [percent(90, 120), percent(54, 120), percent(90 - 54, 120)],
  'work 2': [percent(118, 200), 0],
  'work 3': (o) => !/baker says|yesterday/.test(o),
  'practice 1': 'What did you think of the film?',
  'practice 2': 'How was the trip: good, all right or bad?',
  'practice 3': 'Do you copy homework?',
  'practice 4': '"A lot" is not the same for everybody',
  'practice 5': 'It asks two things at once',
  'practice 6': 'Question 1 pushes people before they answer question 2',
  'practice 7': '10–12, 13–14, 15 or more, and one more box: under 10',
  'practice 8': 'How long did you sleep last night?',
  'practice 9': 'There is no box for "Bad"',
  'practice 10': [percent(171, 180), percent(99, 180)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(118 + 82, 200);
  for (const t of data.mend) {
    const push = t.parts.filter((p) => p[1]);
    assert.equal(push.length, t.q.includes('two') ? 2 : 1, t.q);
    for (const p of t.parts) assert.equal(Boolean(p[2]), p[1], p[0]);
  }
  // Every whole number needs exactly one box: none is a gap, two are an overlap.
  for (const t of data.boxes)
    for (const [boxes, group] of t.items) {
      const list = boxes.split(/, +/).map((b) => {
        const [low, high] = b.match(/\d+/g).map(Number);
        return [low, b.includes('more') ? Infinity : (high ?? low)];
      });
      const fits = (n) => list.filter(([low, high]) => n >= low && n <= high).length;
      const counts = Array.from({ length: 30 }, (_, n) => fits(n));
      const want = counts.includes(0) ? 1 : counts.some((n) => n > 1) ? 2 : 0;
      assert.equal(group, want, boxes);
    }
});
