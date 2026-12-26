// Scene 3, the first graph, one point at a time, each step with its reason: what each axis means,
// the scale, why the middle of the class, the midpoint (10 + 20 = 30, 30 / 2 = 15), then across
// and up to (15, 8), (25, 16), (35, 10), (45, 6); straight lines, and stop at the last point.
(() => {
  const W = Work;
  const B = Boxes;
  const { H, P, by, ink, g, table, sum } = St;
  const T = D.turbo;
  const G = Plot({
    x: 1050,
    y: 800,
    w: 770,
    h: 640,
    xs: [0, 50, 10],
    ys: [0, 20, 2],
    xTitle: 'Time (minutes)',
    yTitle: 'Frequency (orders)',
  });
  const PILL = [
    [-20, -60],
    [0, -60],
    [84, -44],
    [30, -60],
  ];
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tX = S.said('Time goes across'),
        tRight = S.said('So further right'),
        tY = S.said('The number of orders'),
        tHigher = S.said('So a higher'),
        tBig = S.said('Our biggest'),
        tTwos = S.said('Go up in'),
        c1 = S.said('First class'),
        tWhere = S.said('Where do we'),
        tKnow = S.said('We do not know'),
        tMid = S.said('So we use'),
        tFair = S.said('It is a fair'),
        tName = S.said('The middle of a class'),
        tAdd = S.said('Add the two'),
        tTen = S.said('Ten plus twenty'),
        c2 = S.said('Next class'),
        c3 = S.said('Thirty to under'),
        c4 = S.said('Forty to under'),
        tJoin = S.said('Now join the'),
        tWhy = S.said('Why straight'),
        tOnly = S.said('We only know'),
        tCurve = S.said('A curve would'),
        tStop = S.said('Stop at the'),
        tBack = S.said('Do not join');
      const from = [c1, c2, c3, c4, tJoin];
      const mids = [
        S.said('fifteen', tTen),
        S.said('twenty-five', c2),
        S.said('thirty-five', c3),
        S.said('forty-five', c4),
      ];
      const go = [
        S.said('Go fifteen'),
        S.said('Twenty-five across'),
        S.said('Ten orders'),
        S.said('Six orders'),
      ];
      const up = [
        S.said('Go eight up'),
        S.said('so sixteen up'),
        S.said('so ten up'),
        S.said('so six up'),
      ];
      const land = [S.said('Mark the point'), up[1] + 0.8, up[2] + 0.7, up[3] + 0.7];
      let s = Board.board(t, { label: 'Draw it on paper: Turbo Grill' });
      s += table(t, {
        x: 80,
        y: 110,
        rh: 78,
        hh: 72,
        size: 52,
        cols: [
          { w: 380, head: 'Time, t (minutes)', at: 0 },
          { w: 210, head: 'Frequency', at: 0 },
          { w: 230, head: 'Midpoint', at: tName },
        ],
        rows: T.labels.map((l, i) => [l, T.freq[i], T.mids[i]]),
        at: (r, c) => (c === 2 ? mids[r] : 0),
        col: (r, c) => (c === 2 ? W.BRASS_D : W.INK),
        hl: (r, c) =>
          (t > from[r] && t < from[r + 1]) || (r === T.top && c === 1 && t > tBig && t < c1)
            ? W.BRASS_L
            : null,
      });
      let a = '';
      T.classes.forEach(([p, q], i) => {
        a += G.band(p, q, W.fadeIn(t, from[i]) * (1 - W.fadeIn(t, from[i + 1])));
      });
      a += G.axes(1, {
        kx: W.fadeIn(t, tX),
        ky: W.fadeIn(t, tY),
        kn: W.fadeIn(t, tTwos),
      });
      const [m1] = T.points[0];
      a += B.unknown(
        G,
        t,
        T.classes[0],
        T.freq[0],
        W.fadeIn(t, tKnow) * (1 - W.fadeIn(t, go[0] - 0.2)),
        K.ease.io(K.prog(t, tMid + 0.3, 1.2)),
      );
      a += g(
        W.fadeIn(t, tName) * (1 - W.fadeIn(t, go[0])),
        `<path d="M ${G.X(m1)} ${G.Y(0)} V ${G.Y(9.4)}" stroke="${W.BRASS_D}" stroke-width="5" stroke-dasharray="14 10"/>`,
      );
      // across from zero along the axis, then up to the height
      T.points.forEach(([m, v], i) => {
        a += g(
          1 - W.fadeIn(t, from[i + 1] - 0.2),
          (t > go[i]
            ? G.join(
                [
                  [0, 0],
                  [m, 0],
                ],
                K.prog(t, go[i], 0.7),
                W.BRASS_D,
                { w: 12 },
              )
            : '') +
            (t > up[i]
              ? G.join(
                  [
                    [m, 0],
                    [m, v],
                  ],
                  K.prog(t, up[i], 0.7),
                  W.SKY_D,
                  { w: 7, dash: '16 12' },
                )
              : ''),
        );
      });
      a += B.string(G, T.points, K.prog(t, tJoin + 0.4, 2.4));
      const kC = W.fadeIn(t, tCurve) * (1 - W.fadeIn(t, tStop - 0.2));
      a += g(kC, B.string(G, T.points, 1, { bend: -80, col: W.RED_D, w: 6, dash: '14 12' }));
      const kB = W.fadeIn(t, tBack);
      a += g(
        kB,
        G.join([T.points[3], T.points[0]], K.prog(t, tBack, 0.8), W.RED_D, {
          w: 6,
          dash: '14 12',
        }) + HUD.T(G.X(30), G.Y(7) + 24, '✗', { fam: 'Inter', size: 80, fill: W.RED_D }),
      );
      T.points.forEach(([m, v], i) => (a += B.pin(G, m, v, K.pop(t, land[i]))));
      a += G.ring(...T.points[3], W.fadeIn(t, tStop));
      s += a;
      T.points.forEach(([m, v], i) => {
        s += HUD.timedPill(
          t,
          G.X(m) + PILL[i][0],
          G.Y(v) + PILL[i][1],
          `(${m}, ${v})`,
          land[i] + 0.2,
          {
            tone: 'brass',
            size: 38,
            out: tWhy,
          },
        );
      });
      // what each axis means
      s += HUD.timedPill(t, 560, 610, 'further right → a longer wait', tRight, {
        tone: 'brass',
        size: 48,
        out: tBig,
      });
      s += HUD.timedPill(t, 560, 720, 'higher ↑ more orders', tHigher, {
        tone: 'sky',
        size: 48,
        out: tBig,
      });
      const L = (at, y, txt, o = {}) => ink(t, at, 300, y, txt, { j: 1, size: 52, ...o });
      s += L(tBig, 610, `Biggest number: ${T.freq[T.top]}`, { out: c1 });
      s += L(tTwos, 690, 'Go up in twos, to 20.', { out: c1 });
      s += L(tWhere, 600, 'Where does the point go?', { out: tName });
      s += L(tKnow, 680, 'Exact times: not known', { out: tName, fill: W.INK2, size: 46 });
      s += L(tMid, 760, 'Use the middle:', { out: tName, fill: W.BRASS_D });
      s += L(tFair, 830, 'fair for the whole class', { out: tName, fill: W.BRASS_D });
      s += L(tName, 590, 'Midpoint: the middle of a class', { size: 40, out: tJoin });
      s += L(tAdd, 650, 'Add the two ends, then halve.', { size: 40, fill: W.BRASS_D, out: tJoin });
      const work = (y, parts, out, size = 60) => sum(t, 300, y, parts, { size, out });
      s += work(
        750,
        [
          [tTen, '10 + 20'],
          [S.said('is thirty', tTen), '= 30'],
        ],
        c2,
      );
      s += work(
        835,
        [
          [S.said('Half of thirty'), '30 ÷ 2'],
          [mids[0], '= 15 minutes', W.BRASS_D],
        ],
        c2,
      );
      const t23 = S.said('Twenty plus thirty');
      s += work(
        750,
        [
          [t23, '20 + 30'],
          [S.said('is fifty', t23), '= 50'],
        ],
        c3,
      );
      s += work(
        835,
        [
          [S.said('Half of fifty'), '50 ÷ 2'],
          [mids[1], '= 25 minutes', W.BRASS_D],
        ],
        c3,
      );
      [
        [2, c3, c4, 30, 40],
        [3, c4, tJoin, 40, 50],
      ].forEach(([i, at, out, p, q]) => {
        s += work(
          790,
          [
            [at + 0.4, `(${p} + ${q}) ÷ 2`],
            [mids[i], `= ${T.mids[i]} minutes`, W.BRASS_D],
          ],
          out,
          50,
        );
      });
      s += L(tJoin + 0.4, 600, 'Join in order, with a ruler.', { fill: W.SKY_D });
      s += L(tOnly, 680, 'We only know the 4 points.', { size: 48 });
      s += L(tCurve, 750, 'A curve adds bumps', { size: 48, fill: W.RED_D });
      s += L(tCurve + 0.8, 812, 'that we did not measure.', { size: 48, fill: W.RED_D });
      s += L(tStop, 890, 'Stop at the last point.', { size: 48 });
      s += Board.kid(
        t,
        'hadeer',
        by(t, [
          [0, H('pencil', 'happy', 25)],
          [tWhere, P('think', 'thinking', 25)],
          [tMid, P('point', 'happy', 25)],
          [tTen, H('pencil', 'determined', 25)],
          [tWhy, P('point', 'explaining', 25)],
        ]),
        { x: 160, a: 0.3 },
      );
      return s;
    },
  });
})();
