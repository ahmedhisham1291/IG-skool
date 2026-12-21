// Every number in the Misleading graphs lesson, worked out here and checked against what the voice
// says. The page stops if any result differs. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const near = (a, b) => Math.abs(a - b) < 1e-9;

  // The juice stalls: 8A 64 cups, 8B 72 cups; Yassin's axis starts at 60.
  const stalls = { a: 64, b: 72, start: 60 };
  stalls.seenA = stalls.a - stalls.start; // 4
  stalls.seenB = stalls.b - stalls.start; // 12
  stalls.looks = stalls.seenB / stalls.seenA; // 3
  stalls.really = stalls.b / stalls.a; // 1.125
  stalls.more = stalls.b - stalls.a; // 8

  // Backwards: 50 and 65, the bar for 65 looks exactly 4 times as tall: 65 - s = 4(50 - s).
  const back = { lo: 50, hi: 65, times: 4 };
  back.rhs = back.times * back.lo; // 200
  back.s3 = back.rhs - back.hi; // 3s = 135
  back.s = back.s3 / (back.times - 1); // 45
  back.seenHi = back.hi - back.s; // 20
  back.seenLo = back.lo - back.s; // 5

  // The uneven scale: marks 0, 10, 20, 50, 100 with equal gaps.
  const uneven = { marks: [0, 10, 20, 50, 100] };
  uneven.steps = uneven.marks.slice(1).map((v, i) => v - uneven.marks[i]); // 10, 10, 30, 50
  // A value's height in gaps on that axis (piecewise, as the drawing puts it).
  uneven.gaps = (v) => {
    const m = uneven.marks;
    for (let i = 1; i < m.length; i++)
      if (v <= m[i]) return i - 1 + (v - m[i - 1]) / (m[i] - m[i - 1]);
    return m.length - 1;
  };
  uneven.looks = uneven.gaps(100) / uneven.gaps(20); // 2
  uneven.really = 100 / 20; // 5
  uneven.fixed = [0, 20, 40, 60, 80, 100];

  // The picture: twice as tall and twice as wide.
  const picture = { h: 2, w: 2 };
  picture.area = picture.h * picture.w; // 4

  // Your turn: likes 45 and 54, axis from 42.
  const turn = { a: 45, b: 54, start: 42 };
  turn.seenA = turn.a - turn.start; // 3
  turn.seenB = turn.b - turn.start; // 12
  turn.looks = turn.seenB / turn.seenA; // 4
  turn.really = turn.b / turn.a; // 1.2

  if (stalls.seenA !== 4 || stalls.seenB !== 12 || stalls.looks !== 3) fail('4, 12, looks 3 times');
  if (!near(stalls.really, 1.125) || Math.round(stalls.really * 10) / 10 !== 1.1)
    fail('72 / 64 = 1.125, about 1.1');
  if (stalls.more !== 8) fail('8 more cups');
  if (back.rhs !== 200 || back.s3 !== 135 || back.s !== 45) fail('200, 3s = 135, s = 45');
  if (back.seenHi !== 20 || back.seenLo !== 5 || back.seenHi !== back.times * back.seenLo)
    fail('20 = 4 x 5');
  if (uneven.steps.join() !== '10,10,30,50') fail('steps 10, 10, 30, 50');
  if (uneven.gaps(20) !== 2 || uneven.gaps(100) !== 4 || uneven.looks !== 2 || uneven.really !== 5)
    fail('2 gaps, 4 gaps, looks 2, really 5');
  if (uneven.fixed.some((v, i) => i && v - uneven.fixed[i - 1] !== 20)) fail('equal steps of 20');
  if (picture.area !== 4) fail('2 x 2 = 4');
  if (turn.seenB !== 12 || turn.seenA !== 3 || turn.looks !== 4) fail('12 / 3 = 4');
  if (!near(turn.really, 1.2)) fail('54 / 45 = 1.2');
  root.D = { stalls, back, uneven, picture, turn };
})(typeof window !== 'undefined' ? window : globalThis);
