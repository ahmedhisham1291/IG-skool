// Every number of the Complementary events lesson, in hundredths, worked out here and checked
// against what the voice says. The page stops if one differs. Runs in the browser and in Node.
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  // slices: [name, hundredths, colour]
  const wheel = (...s) => {
    const o = { slices: s.map(([n, v, col]) => ({ n, v, col })) };
    o.of = (n) => o.slices.find((x) => x.n === n).v;
    o.not = (...names) => 100 - names.reduce((a, n) => a + o.of(n), 0);
    if (o.not(...o.slices.map((x) => x.n)) !== 0)
      fail('a wheel is not whole: ' + s.map(([n]) => n));
    return o;
  };
  const COL = {
    gold: '#E6C25A',
    green: '#93D1B0',
    blue: '#93C3EA',
    red: '#F0A8A2',
    purple: '#C7B6EA',
    yellow: '#F3DF83',
    pink: '#F6BFD6',
    grey: '#E4E8EE',
  };
  const fair = wheel(
    ['gold', 15, COL.gold],
    ['green', 30, COL.green],
    ['blue', 25, COL.blue],
    ['red', 20, COL.red],
    ['purple', 10, COL.purple],
  );
  const juice = wheel(['mango', 35, COL.yellow], ['not mango', 65, COL.blue]);
  const slide = wheel(['not open', 8, COL.red], ['open', 92, COL.green]);
  const team = wheel(['win', 50, COL.green], ['draw', 20, COL.yellow], ['lose', 30, COL.red]);
  const balloons = wheel(
    ['red', 35, COL.red],
    ['yellow', 15, COL.yellow],
    ['pink', 30, COL.pink],
    ['other colours', 20, COL.grey],
  );
  const chess = wheel(['win', 40, COL.green], ['draw', 25, COL.yellow], ['lose', 35, COL.red]);

  const same = (got, want, what) => got === want || fail(`${what}: ${got}, the voice says ${want}`);
  same(fair.not('gold'), 85, 'not gold');
  same(fair.not('green'), 70, 'not green');
  same(juice.not('mango'), 65, 'not mango');
  same(slide.not('not open'), 92, 'open');
  same(team.not('win'), 50, 'not win');
  same(team.not('win', 'draw'), 30, 'lose');
  same(team.not('lose'), 70, 'not lose');
  same(balloons.of('red') + balloons.of('yellow') + balloons.of('pink'), 80, 'the table');
  same(balloons.not('yellow'), 85, 'not yellow');
  same(chess.not('win'), 60, 'chess not win');
  same(chess.not('draw'), 75, 'chess not draw');
  same(chess.not('win', 'draw'), 35, 'chess lose');
  same(chess.not('lose'), 65, 'chess not lose');
  root.D = {
    COL,
    fair,
    juice,
    slide,
    team,
    balloons,
    chess,
    dec: (v) => String(v / 100),
    pct: (v) => v + '%',
  };
})(typeof window !== 'undefined' ? window : globalThis);
