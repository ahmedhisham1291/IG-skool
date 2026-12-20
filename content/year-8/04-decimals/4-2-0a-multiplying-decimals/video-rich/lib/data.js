// Every number in the lesson comes from here, and is worked out and checked on load: decimals are
// held as whole numbers and a count of digits after the point, so no rounding error can creep in.
// If any answer differs from the approved one, the page stops (and nothing renders).
(function (root) {
  // '18.5' -> { n: 185, dp: 1 }
  const parse = (s) => {
    const [a, b = ''] = String(s).split('.');
    return { n: Number(a + b), dp: b.length };
  };
  // whole number n with dp digits after the point, as text ('4255', 2 -> '42.55')
  const place = (n, dp) => {
    let s = String(n);
    if (dp === 0) return s;
    s = s.padStart(dp + 1, '0');
    return `${s.slice(0, s.length - dp)}.${s.slice(s.length - dp)}`;
  };
  // drop end zeros after the point ('85.0' -> '85', '21.30' -> '21.3')
  const tidy = (s) => (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s);
  // round a positive number to one significant figure (half up)
  const sf1 = (x) => {
    const p = 10 ** Math.floor(Math.log10(x));
    return Math.round(Math.floor(x / p + 0.5) * p * 1e6) / 1e6;
  };
  // the full working of a × b: whole product, its two parts (b's tens and units), places, answer
  function work(a, b) {
    const A = parse(a),
      B = parse(b);
    const tens = Math.floor(B.n / 10) * 10,
      units = B.n % 10;
    const whole = A.n * B.n,
      dp = A.dp + B.dp;
    const raw = place(whole, dp);
    const ea = sf1(Number(a)),
      eb = sf1(Number(b));
    return {
      a: String(a),
      b: String(b),
      A: A.n,
      B: B.n,
      dpA: A.dp,
      dpB: B.dp,
      tens,
      units,
      partT: A.n * tens,
      partU: A.n * units,
      whole,
      dp,
      raw,
      ans: tidy(raw),
      ea,
      eb,
      est: Math.round(ea * eb * 1e6) / 1e6,
      // the wrong answers you get with too few or too many places
      wrong: (k) => tidy(place(whole, k)),
    };
  }
  const D = {
    parse,
    place,
    tidy,
    sf1,
    work,
    // the idea: the same digits, the point moves
    idea: [work('4', '3'), work('0.4', '3'), work('0.4', '0.3')],
    cloth: work('34', '2.5'), // blue cloth, 34 pounds a metre, 2.5 m
    oranges: work('18.5', '2.3'), // oranges, 18.5 pounds a kilo, 2.3 kg
    ribbon: work('6.3', '3.4'), // gold ribbon, 6.3 pounds a metre, 3.4 m
  };
  const c = D.cloth,
    o = D.oranges,
    r = D.ribbon;
  const expect = {
    idea: [D.idea.map((w) => w.ans).join(), '12,1.2,0.12'],
    ideaWhole: [D.idea.map((w) => w.whole).join(), '12,12,12'],
    ideaDp: [D.idea.map((w) => w.dp).join(), '0,1,2'],
    clothParts: [`${c.partT},${c.partU},${c.whole}`, '680,170,850'],
    clothDp: [c.dp, 1],
    clothRaw: [c.raw, '85.0'],
    cloth: [c.ans, '85'],
    clothEst: [`${c.ea}×${c.eb}=${c.est}`, '30×3=90'],
    clothFloat: [Math.abs(34 * 2.5 - Number(c.ans)) < 1e-9, true],
    orangesParts: [`${o.partT},${o.partU},${o.whole}`, '3700,555,4255'],
    orangesDp: [o.dp, 2],
    oranges: [o.ans, '42.55'],
    orangesEst: [`${o.ea}×${o.eb}=${o.est}`, '20×2=40'],
    orangesFloat: [Math.abs(18.5 * 2.3 - Number(o.ans)) < 1e-9, true],
    orangesWrong: [`${o.wrong(1)},${o.wrong(3)}`, '425.5,4.255'],
    ribbonParts: [`${r.partT},${r.partU},${r.whole}`, '1890,252,2142'],
    ribbonDp: [r.dp, 2],
    ribbon: [r.ans, '21.42'],
    ribbonEst: [`${r.ea}×${r.eb}=${r.est}`, '6×3=18'],
    ribbonFloat: [Math.abs(6.3 * 3.4 - Number(r.ans)) < 1e-9, true],
    ribbonWrong: [r.wrong(1), '214.2'],
  };
  for (const [k, [got, want]] of Object.entries(expect))
    if (got !== want) throw new Error(`number check failed: ${k} is ${got}, expected ${want}`);
  D.checked = Object.keys(expect);
  root.D = D;
})(typeof window !== 'undefined' ? window : globalThis);
