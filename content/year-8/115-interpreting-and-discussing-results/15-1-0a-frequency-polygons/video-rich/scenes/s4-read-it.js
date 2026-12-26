// Scene 4, reading Turbo's polygon in the story's words: the highest point is above 25, so the
// biggest group took 20 to under 30 minutes; then down; 8 + 16 + 10 + 6 = 40 orders; under 30
// minutes: 8 + 16 = 24, and 24/40 = 3/5 of the orders.
(() => {
  const W = Work;
  const B = Boxes;
  const { P, by, ink, g, frac, sum } = St;
  const T = D.turbo,
    U = T.below(30);
  const G = Plot({
    x: 170,
    y: 800,
    w: 880,
    h: 600,
    xs: [0, 50, 10],
    ys: [0, 20, 2],
    xTitle: 'Time (minutes)',
    yTitle: 'Frequency (orders)',
    title: 'Turbo Grill',
  });
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tSay = S.said('What does it say'),
        tHigh = S.said('The highest point'),
        tBig = S.said('So the biggest'),
        tTook = S.said('took twenty to'),
        tDown = S.said('After that'),
        tLong = S.said('The longer waits'),
        tHow = S.said('How many orders'),
        tHeights = S.said('Add the heights'),
        tNum = ['Eight', 'sixteen', 'ten', 'six'].map((w) => S.said(w, tHeights)),
        tForty = S.said('make forty'),
        tFrac = S.said('What fraction'),
        tTwo = S.said('That is the first'),
        t816 = S.said('Eight plus sixteen'),
        t24 = S.said('is twenty-four', t816),
        tOut = S.said('Twenty-four out'),
        t35 = S.said('is three fifths');
      let s = Board.board(t, { label: 'Read it back' });
      let a = G.band(20, 30, W.fadeIn(t, tTook) * (1 - W.fadeIn(t, tDown)));
      a += G.band(10, 30, W.fadeIn(t, tTwo));
      a += G.axes() + B.string(G, T.points, 1);
      a += g(
        W.fadeIn(t, tDown) * (1 - W.fadeIn(t, tHow)),
        G.join(T.points.slice(1), K.prog(t, tDown + 0.3, 1.4), W.BRASS, { w: 14 }),
      );
      T.points.forEach(([m, v]) => (a += B.pin(G, m, v, 1)));
      a += G.ring(...T.points[T.top], W.fadeIn(t, tHigh) * (1 - W.fadeIn(t, tDown)));
      a += g(
        W.fadeIn(t, tTwo),
        G.ring(...T.points[0], 1, W.GREEN_D) + G.ring(...T.points[1], 1, W.GREEN_D),
      );
      s += a;
      s += HUD.timedPill(t, G.X(25), G.Y(16) - 64, '16 orders', tBig, {
        tone: 'brass',
        size: 44,
        out: tDown,
      });
      s += HUD.timedPill(t, G.X(25), G.Y(1.2), '25 minutes', S.said('above twenty-five'), {
        tone: 'brass',
        size: 42,
        out: tDown,
      });
      T.points.forEach(([m, v], i) => {
        s += HUD.timedPill(
          t,
          G.X(m) + (i > 1 ? 54 : i ? 0 : -40),
          G.Y(v) - 62,
          String(v),
          tNum[i],
          {
            tone: 'sky',
            size: 46,
          },
        );
      });
      const L = (at, y, txt, o = {}) => ink(t, at, 1130, y, txt, { j: 1, size: 56, ...o });
      s += L(tSay, 190, 'What does it say?', { size: 64, out: tHow });
      s += L(tHigh, 310, 'Highest point: 25 minutes', { out: tHow });
      s += L(tBig, 420, 'The biggest group took', { out: tHow, fill: W.BRASS_D });
      s += L(tTook, 490, '20 to under 30 minutes.', { out: tHow, fill: W.BRASS_D });
      s += L(tDown, 610, 'Then the line goes down:', { out: tHow });
      s += L(tLong, 680, 'longer waits, less often.', { out: tHow });
      s += L(tHow, 190, 'How many orders?', { size: 60 });
      s += sum(t, 1130, 280, [...T.freq.map((v, i) => [tNum[i], i ? `+ ${v}` : String(v)])], {
        size: 60,
        fill: W.SKY_D,
      });
      s += L(tForty, 365, `= ${T.total} orders`, { size: 66, fill: W.GREEN_D });
      s += L(tFrac, 500, 'What fraction took', { size: 56 });
      s += L(tFrac + 0.8, 566, 'less than 30 minutes?', { size: 56 });
      s += sum(
        t,
        1130,
        660,
        [
          [t816, `${T.freq[0]} + ${T.freq[1]}`],
          [t24, `= ${U.n} orders`],
        ],
        { size: 60, fill: W.SKY_D },
      );
      s += frac(t, tOut, 1180, 806, U.n, T.total, { size: 66 });
      s += ink(t, t35, 1250, 808, '=', { j: 1, size: 66 });
      s += frac(t, t35, 1340, 806, ...U.simple, { size: 66, fill: W.GREEN_D });
      s += ink(t, t35, 1400, 808, 'of the orders', { j: 1, size: 52, fill: W.GREEN_D });
      s += Board.kid(
        t,
        'youssef',
        by(t, [
          [0, P('think', 'thinking', -25)],
          [tHigh, P('point', 'happy', -25)],
          [tDown, P('stand', 'happy', -25)],
        ]),
        { x: 1780, a: tSay, out: tHow },
      );
      return s;
    },
  });
})();
