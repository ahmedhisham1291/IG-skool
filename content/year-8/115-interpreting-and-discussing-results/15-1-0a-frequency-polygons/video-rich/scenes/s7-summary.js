// Scene 7, summary: five lines, the graph beside them; then the payoff: Thursday's order takes 41
// minutes, in Turbo Grill's last class. Generally does not mean always.
(() => {
  const W = Work;
  const { P, by, ink, g } = St;
  const T = D.turbo,
    M = D.mega;
  const [lo, hi] = T.classes[3];
  const G = Plot({
    x: 1050,
    y: 800,
    w: 760,
    h: 620,
    xs: [0, 50, 10],
    ys: [0, 20, 2],
    xTitle: 'Time (minutes)',
    yTitle: 'Frequency',
    title: 'Delivery times',
  });
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tPlot = S.said('A frequency polygon plots'),
        tMid = S.said('For the midpoint'),
        tJoin = S.said('Join the points'),
        tCmp = S.said('To compare two'),
        tPeak = S.said('The one that peaks'),
        tWhole = S.said('And each point'),
        tThu = S.said('So, Thursday'),
        tOrder = S.said('They order'),
        tFood = S.said('The food takes'),
        tLook = S.said('Eslam looks'),
        tHad = S.said('Hadeer points'),
        tGen = S.said('Generally', tHad);
      let s = Board.board(t, { label: 'Summary' });
      const rows = [
        [tPlot, 'Plot each frequency against', 'the midpoint of its class.'],
        [tMid, 'Midpoint: add the two ends,', 'then halve.'],
        [tJoin, 'Join in order, straight lines.'],
        [tCmp, 'Compare on one grid: a peak', 'further right, generally larger.'],
        [tWhole, 'Each point is a whole class,', 'not a single value.'],
      ];
      const kL = 1 - W.fadeIn(t, tThu - 0.1, 0.4);
      let y = 180,
        b = '';
      rows.forEach(([at, ...lines], i) => {
        b += g(
          W.fadeIn(t, at),
          `<circle cx="118" cy="${y - 16}" r="28" fill="${W.INK}"/>` +
            HUD.T(118, y - 3, String(i + 1), { size: 36, fill: '#FFFFFF' }),
        );
        lines.forEach((l, j) => (b += ink(t, at, 172, y + j * 58, l, { j: 1, size: 50 })));
        y += lines.length * 58 + 46;
      });
      s += g(kL, b);
      const kM = W.fadeIn(t, tCmp + 0.6) * (1 - W.fadeIn(t, tThu));
      let a = G.band(lo, hi, W.fadeIn(t, tFood)) + G.axes(W.fadeIn(t, tPlot));
      a += G.join(T.points, K.prog(t, tJoin, 1.6));
      T.points.forEach(([m, v], i) => (a += G.dot(m, v, K.pop(t, tPlot + 0.8 + i * 0.3))));
      a += g(
        kM,
        G.join(M.points, 1, W.BRASS_D) +
          M.points.map(([m, v]) => G.dot(m, v, 1, W.BRASS_D)).join(''),
      );
      a += G.ring(M.points[3][0], M.points[3][1], W.fadeIn(t, tPeak) * (1 - W.fadeIn(t, tWhole)));
      a += g(
        W.fadeIn(t, tFood),
        G.join(
          [
            [D.arrived, 0],
            [D.arrived, 20],
          ],
          K.prog(t, tFood, 0.8),
          W.RED_D,
          { w: 6 },
        ),
      );
      s += a;
      s += g(
        W.fadeIn(t, tCmp + 0.6),
        HUD.T(G.X(10), G.Y(18.4), 'Turbo Grill', { anchor: 'start', size: 42, fill: W.SKY_D }),
      );
      s += g(
        kM,
        HUD.T(G.X(28), G.Y(18.4), 'Mega Grill', { anchor: 'start', size: 42, fill: W.BRASS_D }),
      );
      s += HUD.timedPill(t, G.X(D.arrived) - 20, G.Y(14), `${D.arrived} minutes`, tFood + 0.8, {
        tone: 'red',
        size: 42,
      });
      // the payoff
      s += ink(t, tThu, 480, 210, 'Thursday', { anchor: 'middle', j: 1, size: 80 });
      s += g(W.fadeIn(t, tOrder), Draw.bag(480, 600, 1.5));
      s += ink(t, tOrder, 480, 680, 'from Turbo Grill', {
        anchor: 'middle',
        j: 1,
        size: 56,
        fill: W.SKY_D,
      });
      s += ink(t, tGen, 330, 800, 'Generally', { j: 1, size: 64, fill: W.BRASS_D });
      s += ink(t, S.said('does not mean', tGen), 330, 878, 'does not mean always.', {
        j: 1,
        size: 58,
        fill: W.BRASS_D,
      });
      s += Board.kid(t, 'eslam', P('armsFolded', 'smug', 25), {
        x: 170,
        a: tLook,
        out: tHad - 0.1,
      });
      s += Board.kid(
        t,
        'hadeer',
        by(t, [
          [0, P('point', 'happy', 25)],
          [tGen, P('point', 'smug', 25)],
        ]),
        { x: 170, a: tHad },
      );
      return s;
    },
  });
})();
