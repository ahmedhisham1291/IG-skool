// The lab "Percentage increase and decrease": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const round = (x, places = 6) => Math.round(x * 10 ** places) / 10 ** places;
const part = (percent, of) => round((percent * of) / 100);
const after = (of, percent) => round(of + part(percent, of));

const hand = {
  'work 1': [part(15, 240), after(240, 15)],
  'work 2': [part(20, 85), after(85, -20)],
  'practice 1': [65 - 52, round(((65 - 52) * 100) / 65)],
  'practice 2': [after(60, 25)],
  'practice 3': [after(450, -30)],
  'practice 4': [after(180, 5)],
  'practice 5': [after(320, 12.5)],
  'practice 6': [after(800, 1)],
  'practice 7': 'They are equal',
  'practice 8': [after(35, 100)],
  'practice 9': [after(150, 20), after(after(150, 20), -20)],
  'practice 10': [after(1200, -35)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(part(40, 90), part(90, 40));
  for (const t of data.rise) {
    const right = [part(Math.abs(t.by), t.from), after(t.from, t.by)];
    for (const [x, why] of t.part) assert.ok(x !== right[0] && why, `${t.q} ${x}`);
    for (const [x, why] of t.end) assert.ok(x !== right[1] && why, `${t.q} ${x}`);
    assert.ok(t.ok.includes(`= ${right[1]} `), t.q);
  }
  for (const t of data.piece) assert.ok(t.want < 100 && t.q.includes(`${t.want}% of ${t.of}`), t.q);
});
