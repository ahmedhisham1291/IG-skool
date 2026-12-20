// Every number in the lesson comes from here, and is worked out and checked on load: if any
// answer differs from the approved one, the page throws and nothing renders.
// Rounding as the book does it with the π button: to one decimal place (1 d.p.).
(function (root) {
  const PI = Math.PI;
  const d1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
  // the calculator display, cut (not rounded) after three decimals and followed by "…"
  const shown = (v) => `${(Math.floor(v * 1000) / 1000).toFixed(3)}…`;
  const area = (r) => {
    const sq = r * r;
    return { r, sq, exact: `${sq}π`, value: sq * PI, d1: d1(sq * PI), shown: shown(sq * PI) };
  };
  const D = {
    PI,
    d1,
    shown,
    area,
    piShort: '3.14',
    slices: 16,
    fountain: area(3), // the club fountain, radius 3 m
    feteer: { d: 30 }, // Teta's feteer, 30 cm across
    sprinkler: area(6), // your turn: the park sprinkler reaches 6 m
  };
  D.feteer.r = D.feteer.d / 2;
  Object.assign(D.feteer, area(D.feteer.r));
  // the three mistakes, all on the feteer
  D.wrongDiam = area(D.feteer.d); // the diameter used as the radius
  D.wrongDiam.times = D.wrongDiam.sq / D.feteer.sq;
  D.wrongDouble = { sq: D.feteer.r * 2 }; // 15 × 2 in place of 15 × 15
  D.wrongDouble.d1 = d1(D.wrongDouble.sq * PI);
  D.turnDouble = d1(D.sprinkler.r * 2 * PI); // your turn, six times two
  // the slices: n thin slices make a row n × r·sin(π/n) wide, close to πr
  D.rowWidth = (n, r) => n * r * Math.sin(PI / n);

  const expect = {
    fountainSq: [D.fountain.sq, 9],
    fountainExact: [D.fountain.exact, '9π'],
    fountainShown: [D.fountain.shown, '28.274…'],
    fountainD1: [D.fountain.d1, '28.3'],
    feteerR: [D.feteer.r, 15],
    feteerSq: [D.feteer.sq, 225],
    feteerExact: [D.feteer.exact, '225π'],
    feteerShown: [D.feteer.shown, '706.858…'],
    feteerD1: [D.feteer.d1, '706.9'],
    wrongDiamExact: [D.wrongDiam.exact, '900π'],
    wrongDiamD1: [D.wrongDiam.d1, '2827.4'],
    wrongDiamTimes: [D.wrongDiam.times, 4],
    wrongDouble: [D.wrongDouble.sq, 30],
    wrongDoubleD1: [D.wrongDouble.d1, '94.2'],
    sprinklerSq: [D.sprinkler.sq, 36],
    sprinklerExact: [D.sprinkler.exact, '36π'],
    sprinklerD1: [D.sprinkler.d1, '113.1'],
    turnDouble: [D.turnDouble, '37.7'],
    // 16 slices already give a row within 1% of πr; more slices get closer
    row16: [Math.abs(D.rowWidth(16, 1) / PI - 1) < 0.01, true],
    row64: [D.rowWidth(64, 1) > D.rowWidth(16, 1), true],
  };
  for (const [k, [got, want]] of Object.entries(expect))
    if (got !== want) throw new Error(`number check failed: ${k} is ${got}, expected ${want}`);
  D.checked = Object.keys(expect);
  root.D = D;
})(typeof window !== 'undefined' ? window : globalThis);
