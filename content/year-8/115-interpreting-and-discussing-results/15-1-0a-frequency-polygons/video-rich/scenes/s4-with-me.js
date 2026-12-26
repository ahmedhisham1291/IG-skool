// Scene 4, reading: Turbo Grill's total (8 + 16 + 10 + 6 = 40), the class with the most orders
// (the highest point), the fraction under 30 minutes (24/40 = 3/5); then Mega Grill on the same
// grid with a key: it peaks further to the right, so its deliveries generally take longer.
(() => {
  const W = Work;
  const { P, by, ink, g, frac } = St;
  const T = D.turbo,
    M = D.mega,
    U = T.below(30);
  const G = Plot({
    x: 1010,
    y: 800,
    w: 800,
    h: 620,
    xs: [0, 50, 10],
    ys: [0, 20, 2],
    xTitle: 'Time (minutes)',
    yTitle: 'Frequency',
    title: 'Delivery times',
  });
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tRead = S.said('Now read it'),
        q1 = S.said('How many orders'),
        tAdd = S.said('Add the frequencies'),
        tH = ['eight', 'sixteen', 'ten', 'six'].map((w) => S.said(w, tAdd)),
        tForty = S.said('make forty'),
        q2 = S.said('Which class'),
        tFind = S.said('Find the highest'),
        tMid = S.said('Its midpoint'),
        tSo = S.said('so the class is'),
        q3 = S.said('What fraction'),
        tTwo = S.said('That is the first two'),
        tSum = S.said('Eight plus sixteen'),
        tFr = S.said('Twenty-four out of'),
        tFr2 = S.said('is three fifths'),
        tNow = S.said('Now put Mega'),
        tKey = S.said('with a key'),
        tTp = S.said("Turbo's highest"),
        tMp = S.said("Mega's highest"),
        tFar = S.said('Further right means'),
        tGen = S.said('So Mega'),
        tLong = S.said('generally take longer');
      let s = Board.board(t, { label: 'Read the polygon' });
      // the graph
      const top = T.points[T.top],
        mtop = M.points[M.top];
      let a = G.band(20, 30, W.fadeIn(t, tSo) * (1 - W.fadeIn(t, q3)));
      a += G.band(10, 30, W.fadeIn(t, tTwo) * (1 - W.fadeIn(t, tNow)));
      a += G.axes(W.fadeIn(t, 0.2));
      a += G.join(T.points, W.fadeIn(t, tRead) ? 1 : 0);
      a += G.join(M.points, K.prog(t, tNow + 0.6, 1.8), W.BRASS_D);
      T.points.forEach(([m, v], i) => {
        a += G.dot(m, v, W.fadeIn(t, tRead) ? 1 : 0);
        a += g(
          W.fadeIn(t, tH[i]) * (1 - W.fadeIn(t, tNow)),
          HUD.T(G.X(m) + (i ? 0 : -34), G.Y(v) - 32, String(v), { size: 56, fill: W.SKY_D }),
        );
      });
      M.points.forEach(
        ([m, v], i) => (a += G.dot(m, v, K.pop(t, tNow + 0.6 + i * 0.6), W.BRASS_D)),
      );
      a += G.ring(top[0], top[1], W.fadeIn(t, tFind) * (1 - W.fadeIn(t, q3)) + W.fadeIn(t, tTp));
      a += G.ring(mtop[0], mtop[1], W.fadeIn(t, tMp));
      const drop = (p, at, col) =>
        g(
          W.fadeIn(t, at),
          G.join([p, [p[0], 0]], K.prog(t, at, 0.8), col, { dash: '14 12', w: 5 }),
        );
      a +=
        g(1 - W.fadeIn(t, q3), drop(top, tMid, W.SKY_D)) +
        drop(top, tTp + 0.6, W.SKY_D) +
        drop(mtop, tMp + 0.6, W.BRASS_D);
      a += g(
        W.fadeIn(t, tFar),
        `<path d="M ${G.X(26.5)} ${G.Y(1.2)} H ${G.X(42)} m -22 -18 l 22 18 l -22 18" fill="none" stroke="${W.INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
      );
      s += a;
      s += HUD.timedPill(t, G.X(34.3), G.Y(3), 'longer times', tFar + 0.4, { size: 40 });
      // left: three questions, answered one at a time
      const k1 = 1 - W.fadeIn(t, tNow - 0.1, 0.4);
      if (k1 > 0) {
        let b = ink(t, q1, 90, 170, 'How many orders?', { size: 44, fill: W.INK2 });
        b += ink(t, tAdd + 1, 90, 262, T.freq.join(' + '), { j: 1, size: 72, fill: W.SKY_D });
        b += ink(t, tForty, 90 + HUD.tw(T.freq.join(' + '), 72) + 24, 262, `= ${T.total}`, {
          j: 1,
          size: 72,
        });
        b += ink(t, q2, 90, 372, 'Which class has the most orders?', { size: 44, fill: W.INK2 });
        b += ink(t, tSo, 90, 462, `${T.labels[T.top]} minutes`, {
          j: 1,
          size: 72,
          fill: W.BRASS_D,
        });
        b += ink(t, q3, 90, 572, 'What fraction is under 30 minutes?', { size: 44, fill: W.INK2 });
        b += ink(t, tSum, 300, 662, `${T.freq[0]} + ${T.freq[1]} = ${U.n}`, { j: 1, size: 72 });
        b += frac(t, tFr, 370, 810, U.n, T.total, { size: 74 });
        b += ink(t, tFr2, 450, 812, '=', { j: 1, size: 74 });
        b += frac(t, tFr2, 560, 810, U.simple[0], U.simple[1], { size: 74, fill: W.GREEN_D });
        s += g(k1, b);
      }
      // then the comparison
      s += ink(t, tNow, 90, 190, 'Two sets, one grid', { j: 1, size: 68 });
      [
        [T, W.SKY_D, tKey, tTp, 'shorter times'],
        [M, W.BRASS_D, tKey + 0.5, tMp, 'longer times'],
      ].forEach(([d, col, at, pk], i) => {
        const y = 310 + i * 180;
        s += g(
          W.fadeIn(t, at),
          `<path d="M 90 ${y - 18} h 110" stroke="${col}" stroke-width="9"/><circle cx="145" cy="${y - 18}" r="15" fill="${col}"/>` +
            HUD.T(230, y, d.name, { anchor: 'start', size: 60, fill: col }),
        );
        s += ink(t, pk + 0.6, 230, y + 76, `highest at ${d.mids[d.top]} minutes`, { size: 46 });
      });
      s += ink(t, tGen, 330, 700, "Mega Grill's deliveries", { j: 1, size: 56, fill: W.BRASS_D });
      s += ink(t, tLong, 330, 775, 'generally take longer.', { j: 1, size: 56, fill: W.BRASS_D });
      s += Board.kid(
        t,
        'eslam',
        by(t, [
          [0, P('think', 'puzzled', 25)],
          [tGen, P('stand', 'oops', 25)],
        ]),
        { x: 170, a: tMp },
      );
      s += Board.kid(t, 'youssef', P('point', 'thinking', 25), { x: 150, a: q3, out: tNow - 0.4 });
      return s;
    },
  });
})();
