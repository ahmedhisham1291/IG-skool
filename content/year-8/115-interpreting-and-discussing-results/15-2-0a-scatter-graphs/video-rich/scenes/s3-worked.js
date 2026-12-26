// Scene 3: the three types side by side (positive: height and arm span; negative: the phones; no
// correlation: house number and shoe size), then the line of best fit on the positive graph, then
// strong against weak, by how close most points are to the line.
(() => {
  const W = Work;
  const { P, by, ink, g } = St;
  const Q = [0, 100, 20];
  const small = (x, xTitle, yTitle) =>
    Plot({ x, y: 610, w: 460, h: 360, xs: Q, ys: Q, bare: true, xTitle, yTitle });
  const TYPES = [
    {
      G: small(110, 'Height', 'Arm span'),
      d: D.strong.points,
      col: W.GREEN_D,
      name: 'Positive',
      say: 'Positive correlation',
      eg: 'For example, your height',
      go: 'The points go up',
      txt: ['Both increase:', 'points go up.'],
    },
    {
      G: small(725, 'Age of phone', 'Battery life'),
      d: D.phones.points.map(([a, b]) => [a * 14, b * 4]),
      col: W.RED_D,
      name: 'Negative',
      say: 'Negative correlation',
      eg: 'Negative correlation',
      go: 'The points go down',
      txt: ['One increases, the other', 'decreases: points go down.'],
    },
    {
      G: small(1340, 'House number', 'Shoe size'),
      d: D.none.points,
      col: W.INK2,
      name: 'No correlation',
      say: 'No correlation',
      eg: 'For example, your house',
      go: 'The points are scattered',
      txt: ['No relationship:', 'points scattered.'],
    },
  ];
  const Big = Plot({
    x: 1010,
    y: 830,
    w: 800,
    h: 680,
    xs: Q,
    ys: Q,
    bare: true,
    xTitle: 'Height',
    yTitle: 'Arm span',
  });
  const PAIR = [
    [
      Plot({
        x: 170,
        y: 730,
        w: 720,
        h: 540,
        xs: Q,
        ys: Q,
        bare: true,
        xTitle: 'Height',
        yTitle: 'Arm span',
      }),
      D.strong,
      'Strong',
      'most points close to the line',
      W.GREEN_D,
    ],
    [
      Plot({
        x: 1100,
        y: 730,
        w: 720,
        h: 540,
        xs: Q,
        ys: Q,
        bare: true,
        xTitle: 'One value',
        yTitle: 'Other value',
      }),
      D.weak,
      'Weak',
      'most points not close to the line',
      W.BRASS_D,
    ],
  ];
  const fit = (G, d, u, col) =>
    G.join(
      [
        [4, d.at(4)],
        [96, d.at(96)],
      ],
      u,
      col,
      { w: 8 },
    );
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tWhen = S.said('When there is'),
        tLine = S.said('you can draw a line'),
        tMid = S.said('through the middle'),
        tTrend = S.said('It follows'),
        tSides = S.said('with about as many'),
        tNot = S.said('It does not have'),
        tAny = S.said('or through any'),
        tStrong = S.said('If most of the'),
        tWeak = S.said('If most of them');
      let s = Board.board(t, {
        label: t < tWhen ? 'Three types' : t < tStrong ? 'Line of best fit' : 'Strong or weak?',
      });
      const k1 = 1 - W.fadeIn(t, tWhen - 0.2, 0.4);
      if (k1 > 0) {
        let a = '';
        TYPES.forEach((T, i) => {
          const at = S.said(T.say),
            eg = S.said(T.eg),
            go = S.said(T.go, at);
          const cx = T.G.X(50);
          const next = i < 2 ? S.said(TYPES[i + 1].say) : tWhen;
          // three frames from the start; the one the voice is on is shaded
          const on = W.fadeIn(t, at) * (1 - W.fadeIn(t, next));
          a += g(
            W.fadeIn(t, 0.9 + i * 0.3),
            `<rect x="${cx - 286}" y="100" width="572" height="790" rx="24" fill="#FFFFFF" stroke="${W.LINE}" stroke-width="4"/>`,
          );
          a += g(
            on,
            `<rect x="${cx - 286}" y="100" width="572" height="790" rx="24" fill="#F5F7FA"/>`,
          );
          a += g(
            W.fadeIn(t, 0.9 + i * 0.3) * (1 - W.fadeIn(t, at)),
            HUD.T(cx, 560, String(i + 1), { size: 220, fill: W.LINE }),
          );
          a += HUD.timedPill(t, cx, 170, T.name, at, { tone: 'dark', size: 58 });
          a += T.G.axes(W.fadeIn(t, eg)) + T.G.all(t, T.d, (j) => eg + 0.5 + j * 0.12, T.col, 12);
          T.txt.forEach(
            (l, j) =>
              (a += ink(t, go, cx, 750 + j * 64, l, {
                anchor: 'middle',
                j: 1,
                size: 44,
                fill: T.col,
              })),
          );
        });
        s += g(k1, a);
      }
      const k2 = W.fadeIn(t, tWhen) * (1 - W.fadeIn(t, tStrong - 0.2, 0.4));
      if (k2 > 0) {
        const d = D.strong;
        const side = W.fadeIn(t, tSides) > 0;
        let a = Big.axes() + fit(Big, d, K.prog(t, tLine + 0.3, 1.4), W.RED_D);
        a += Big.all(
          t,
          d.points,
          () => tWhen - 1,
          (i) => (side ? (d.points[i][1] > d.at(d.points[i][0]) ? W.SKY_D : W.BRASS_D) : W.INK),
          15,
        );
        a += HUD.timedPill(t, Big.X(30), Big.Y(74), `${d.above} above`, tSides, {
          tone: 'sky',
          size: 48,
        });
        a += HUD.timedPill(t, Big.X(76), Big.Y(42), `${d.below} below`, tSides + 0.5, {
          tone: 'brass',
          size: 48,
        });
        a += Big.ring(0, 0, W.fadeIn(t, tNot + 0.8), W.INK2);
        a += HUD.timedPill(t, Big.X(18), Big.Y(7), 'origin', tNot + 0.8, { size: 42 });
        [
          [tWhen, 'When there is a correlation:', W.INK2],
          [tLine, 'a straight line', W.RED_D],
          [tMid, 'through the middle of the points', W.INK],
          [tTrend, 'following their trend', W.INK],
          [tSides, 'about as many on each side', W.INK],
          [tNot, 'not always through the origin', W.INK2],
          [tAny, 'or through any of the points', W.INK2],
        ].forEach(
          ([at, l, col], i) =>
            (a += ink(t, at, 90, 180 + i * 84, l, { j: 1, size: 54, fill: col })),
        );
        s += g(k2, a);
      }
      const k3 = W.fadeIn(t, tStrong);
      if (k3 > 0) {
        let a = '';
        PAIR.forEach(([G, d, name, why, col], i) => {
          const at = i ? tWeak : tStrong;
          // the weak graph waits, faint, while the voice is on the strong one
          a += g(
            Math.max(W.fadeIn(t, at), 0.25 * W.fadeIn(t, tStrong)),
            G.axes() +
              fit(G, d, K.prog(t, at + 0.2, 1), W.RED_D) +
              G.all(t, d.points, () => tStrong - 1, W.INK, 14) +
              g(W.fadeIn(t, at), HUD.T(G.X(50), 880, why, { size: 50, fill: col })),
          );
          a += HUD.timedPill(
            t,
            G.X(50),
            145,
            name,
            S.said(i ? 'it is weak' : 'the correlation is strong'),
            { tone: 'dark', size: 64 },
          );
        });
        s += g(k3, a);
      }
      s += Board.kid(
        t,
        'aya',
        by(t, [
          [0, P('think', 'thinking', 25)],
          [tNot, P('point', 'explaining', 25)],
        ]),
        { x: 170, a: tWhen, out: tStrong - 0.3 },
      );
      return s;
    },
  });
})();
