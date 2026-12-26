// Scene 4, worked example: the phones' line of best fit (five crosses above, five below, most
// close: strong negative), then the estimate for a four-year-old phone: inside the data (1 to 6),
// up from 4 to the line, across to 12 hours.
(() => {
  const W = Work;
  const { P, H, by, ink, g } = St;
  const F = D.phones;
  const est = F.at(4);
  const G = PhoneGraph();
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tDraw = S.said('Draw the line'),
        tFive = S.said('Five crosses'),
        tBelow = S.said('and five are'),
        tMost = S.said('Most are close'),
        tSo = S.said('So this is'),
        tUse = S.said('Now use'),
        tWant = S.said('The phone Mahmoud'),
        tIn = S.said('Four is inside'),
        tStart = S.said('Start at four'),
        tUp = S.said('Go up to'),
        tAcross = S.said('Then go across'),
        tTwelve = S.said('and read twelve'),
        tRes = S.said('So a four-year-old'),
        tOnly = S.said('It is only');
      let s = Board.board(t, { label: 'Use the line of best fit' });
      const side = t > tFive;
      let a = G.band(F.lo, F.hi, W.fadeIn(t, tIn));
      a += G.axes();
      a += G.join(
        [
          [0.6, F.at(0.6)],
          [6.6, F.at(6.6)],
        ],
        K.prog(t, tDraw + 0.3, 1.6),
        W.RED_D,
      );
      a += G.all(
        t,
        F.points,
        () => -1,
        (i) => {
          const [x, y] = F.points[i],
            up = y > F.at(x);
          if (!side || t > tUse) return W.INK;
          return up ? W.SKY_D : t > tBelow ? W.BRASS_D : W.INK;
        },
        14,
      );
      a += G.ring(4, 0, W.fadeIn(t, tStart) * (1 - W.fadeIn(t, tRes)));
      if (t > tUp)
        a += G.join(
          [
            [4, 0],
            [4, est],
          ],
          K.prog(t, tUp, 1),
          W.GREEN_D,
          { w: 8 },
        );
      if (t > tAcross)
        a += G.join(
          [
            [4, est],
            [0, est],
          ],
          K.prog(t, tAcross, 1.2),
          W.GREEN_D,
          { w: 8 },
        );
      a += G.ring(4, est, W.fadeIn(t, tUp + 0.9), W.GREEN_D);
      s += a;
      s += HUD.timedPill(t, G.X(5), G.Y(20.5), `${F.above} above`, tFive, {
        tone: 'sky',
        size: 46,
        out: tUse,
      });
      s += HUD.timedPill(t, G.X(1.5), G.Y(5), `${F.below} below`, tBelow, {
        tone: 'brass',
        size: 46,
        out: tUse,
      });
      s += HUD.timedPill(t, G.X(3.5), G.Y(22.6), `data from ${F.lo} to ${F.hi} years`, tIn + 0.5, {
        tone: 'brass',
        size: 42,
      });
      s += HUD.timedPill(t, G.X(0) + 138, G.Y(est) - 52, `${est} hours`, tTwelve + 0.4, {
        tone: 'green',
        size: 50,
      });
      // left
      const k1 = 1 - W.fadeIn(t, tUse - 0.1, 0.4);
      let b = ink(t, tDraw, 90, 200, 'Through the middle', { j: 1, size: 62, fill: W.RED_D });
      b += ink(t, tFive, 90, 320, `${F.above} above the line,`, { j: 1, size: 60, fill: W.SKY_D });
      b += ink(t, tBelow, 90, 400, `${F.below} below the line`, {
        j: 1,
        size: 60,
        fill: W.BRASS_D,
      });
      b += ink(t, tMost, 90, 510, 'Most are close to it.', { j: 1, size: 60 });
      b += HUD.timedPill(t, 445, 640, 'Strong negative correlation', tSo + 0.3, {
        tone: 'dark',
        size: 50,
      });
      s += g(k1, b);
      s += ink(t, tWant, 90, 200, 'How long for 4 years old?', { j: 1, size: 60 });
      s += ink(t, tIn, 90, 300, `4 years is inside the data (${F.lo} to ${F.hi} years)`, {
        size: 40,
        fill: W.BRASS_D,
      });
      s += g(
        W.fadeIn(t, tWant) * (1 - W.fadeIn(t, tStart - 0.3)),
        Draw.phone(520, 600, 0.84, { level: 1, text: '?', body: '#5B6F8C', sub: '4 years old' }),
      );
      [
        [tStart, 'Start at 4 years.'],
        [tUp, 'Up to the line.'],
        [tAcross, 'Across to the other axis.'],
      ].forEach(([at, l], i) => {
        s += g(
          W.fadeIn(t, at),
          `<circle cx="122" cy="${400 + i * 88}" r="32" fill="${W.INK}"/>` +
            HUD.T(122, 414 + i * 88, String(i + 1), { size: 42, fill: '#FFFFFF' }) +
            HUD.T(180, 416 + i * 88, l, { anchor: 'start', size: 52, fill: W.INK }),
        );
      });
      s += ink(t, tRes, 330, 750, `About ${est} hours`, { j: 1, size: 70, fill: W.GREEN_D });
      s += ink(t, tOnly, 330, 850, 'An estimate, not exact.', { size: 46, fill: W.INK2 });
      s += Board.kid(t, 'noha', H('pencil', 'happy', 25), { x: 170, a: tDraw, out: tUse });
      s += Board.kid(
        t,
        'mahmoud',
        by(t, [
          [0, P('point', 'happy', 25)],
          [tOnly, P('think', 'thinking', 25)],
        ]),
        { x: 170, a: tWant },
      );
      return s;
    },
  });
})();
