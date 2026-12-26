// Scene 2, the idea, from the frequency diagram they know: Turbo Grill's bars, a point in the
// middle of the top of each bar, straight lines, then the bars go and the polygon is left. The
// point looked at is (25, 16): the midpoint of its class across, the frequency up.
(() => {
  const W = Work;
  const { P, H, by, ink, g, table } = St;
  const T = D.turbo;
  const G = Plot({
    x: 1010,
    y: 800,
    w: 800,
    h: 620,
    xs: [0, 50, 10],
    ys: [0, 20, 2],
    xTitle: 'Time (minutes)',
    yTitle: 'Frequency',
    title: 'Turbo Grill delivery times',
  });
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tRow = ['Ten to under', 'Twenty to under', 'Thirty to under', 'Forty to under'].map(
          (p) => S.said(p),
        ),
        tKnow = S.said('You already know'),
        tBar = S.said('with one bar'),
        tPut = S.said('Now put a point'),
        tJoin = S.said('Join each point'),
        tRuler = S.said('Use a ruler'),
        tAway = S.said('Now take the bars'),
        tLeft = S.said('What is left'),
        tLook = S.said('Look at one point'),
        tClass = S.said('the middle of the class'),
        tHigh = S.said('and its height'),
        tMid = S.said('The middle of a class'),
        tSo = S.said('So a frequency polygon');
      let s = Board.board(t, { label: 'Start with a frequency diagram' });
      s += table(t, {
        x: 90,
        y: 130,
        rh: 88,
        size: 58,
        cols: [
          { w: 430, head: 'Time, t (minutes)', at: 0.2 },
          { w: 290, head: 'Frequency', at: 0.2 },
        ],
        rows: T.labels.map((l, i) => [l, T.freq[i]]),
        at: (r, c) => tRow[r] + (c ? 1.1 : 0),
        hl: (r) =>
          (t > tRow[r] && t < (tRow[r + 1] ?? tKnow)) || (t > tClass && r === T.top)
            ? W.BRASS_L
            : null,
      });
      const barK = 1 - W.fadeIn(t, tAway + 0.3, 0.9);
      let a = G.band(20, 30, W.fadeIn(t, tClass), W.BRASS_L) + G.axes(W.fadeIn(t, tKnow));
      a += g(
        barK,
        T.classes
          .map(([p, q], i) => G.bar(p, q, T.freq[i], W.fadeIn(t, tBar + i * 0.35, 0.5), '#BBD9F0'))
          .join(''),
      );
      a += G.join(T.points, K.prog(t, tJoin + 0.2, 2.6));
      T.points.forEach(([m, v], i) => (a += G.dot(m, v, K.pop(t, tPut + 0.9 + i * 0.35))));
      const [m, v] = T.points[T.top];
      a += g(
        W.fadeIn(t, tLook + 0.6),
        G.ring(m, v, 1) +
          G.join(
            [
              [m, 0],
              [m, v],
            ],
            K.prog(t, tLook + 1, 0.7),
            W.BRASS_D,
            { dash: '14 12', w: 5 },
          ),
      );
      a += g(
        W.fadeIn(t, tHigh),
        G.join(
          [
            [m, v],
            [0, v],
          ],
          K.prog(t, tHigh, 0.7),
          W.BRASS_D,
          { dash: '14 12', w: 5 },
        ),
      );
      s += a;
      s += HUD.timedPill(t, G.X(m) + 160, G.Y(v) - 8, `(${m}, ${v})`, tHigh + 1, {
        tone: 'brass',
        size: 44,
      });
      s += HUD.timedPill(t, G.X(m), G.Y(1), `${m}`, tLook + 1.2, { tone: 'brass', size: 40 });
      s += HUD.timedPill(t, G.X(m) + 190, G.Y(1), 'midpoint', S.said('the midpoint', tMid), {
        tone: 'dark',
        size: 40,
      });
      s += HUD.timedPill(t, 560, 660, 'Straight lines, with a ruler', tRuler, {
        size: 44,
        out: tAway,
      });
      s += HUD.timedPill(t, 600, 660, 'Frequency polygon', tLeft + 0.8, { tone: 'dark', size: 60 });
      s += ink(t, tSo + 0.3, 330, 775, 'Plot each frequency', { j: 1, size: 54, fill: W.SKY_D });
      s += ink(t, S.said('against', tSo), 330, 843, 'against the midpoint', {
        j: 1,
        size: 54,
        fill: W.BRASS_D,
      });
      s += ink(t, S.said('of its class', tSo), 330, 910, 'of its class.', { j: 1, size: 54 });
      s += Board.kid(
        t,
        'youssef',
        by(t, [
          [0, H('pencil', 'happy', 25)],
          [tAway, P('point', 'surprised', 25)],
          [tLook, P('point', 'explaining', 25)],
        ]),
        { x: 170, a: tPut, out: null },
      );
      return s;
    },
  });
})();
