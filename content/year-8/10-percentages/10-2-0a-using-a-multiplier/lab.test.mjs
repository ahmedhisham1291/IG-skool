// The lab "Using a multiplier": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const round = (x, places = 6) => Math.round(x * 10 ** places) / 10 ** places;
/** The multiplier of a change in per cent. */
const times = (percent) => round((100 + percent) / 100);

const hand = {
  'work 4': [129 / 150, 14],
  'work 3': [92 / 80, 15],
  'work 1': [times(17), round(600 * times(17))],
  'work 2': [times(-6), round(350 * times(-6))],
  'practice 1': [times(90)],
  'practice 2': [times(-28)],
  'practice 3': [times(3)],
  'practice 4': 'It goes up by 12.5%',
  'practice 5': 'Down by 30%',
  'practice 6': [round(520 * times(15))],
  'practice 7': [round(640 * times(-45))],
  'practice 8': [times(160)],
  'practice 9': [round(84 / times(20))],
  'practice 10': [round(times(40) * times(-40)), round(100 - 100 * times(40) * times(-40))],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.change) {
    const end = round(t.by.reduce((v, p) => v * times(p), t.from));
    assert.ok(t.ok.includes(`= ${end}.`), t.q);
  }
  const by = [7, -7, 70, -70];
  for (const [text, group] of data.group[0].items) {
    const left = /^Only (\d+)% is left$/.exec(text);
    assert.equal(left ? left[1] / 100 : Number(text.slice(2)), times(by[group]), text);
  }
  assert.ok(times(12.5) === 1.125 && times(-30) === 0.7);
});
