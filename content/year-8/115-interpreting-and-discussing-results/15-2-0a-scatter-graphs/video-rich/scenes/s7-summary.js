// Scene 7, summary: five lines beside the phones' graph; then the payoff: the four-year-old phone
// lasts eleven and a half hours, close to the line.
(() => {
  const W = Work;
  const { P, by, ink, g } = St;
  const F = D.phones;
  const G = PhoneGraph({ x: 1010, w: 810 });
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tEach = S.said('On a scatter'),
        tPos = S.said('Both values'),
        tNeg = S.said('One increases'),
        tNone = S.said('No relationship'),
        tLine = S.said('The line of best'),
        tStrong = S.said('Close to the line means'),
        tIn = S.said('Estimate only'),
        tCause = S.said('And a correlation'),
        tBuy = S.said('Mahmoud buys'),
        tLast = S.said('It lasts eleven'),
        tNoha = S.said('Noha says'),
        tSell = S.said('The seller says'),
        tAya = S.said('Aya says');
      let s = Board.board(t, { label: 'Summary' });
      const kL = 1 - W.fadeIn(t, tBuy - 0.1, 0.4);
      const row = (i, y, at, parts) =>
        g(
          W.fadeIn(t, at),
          `<circle cx="112" cy="${y - 16}" r="28" fill="${W.INK}"/>` +
            HUD.T(112, y - 3, String(i), { size: 36, fill: '#FFFFFF' }),
        ) +
        parts
          .map(([a, txt, col], j) => ink(t, a, 166, y + j * 58, txt, { j: 1, size: 44, fill: col }))
          .join('');
      s += g(
        kL,
        row(1, 160, tEach, [[tEach, 'One point for each person or thing.']]) +
          row(2, 250, tPos, [
            [tPos, 'Both increase: positive.', W.GREEN_D],
            [tNeg, 'One up, one down: negative.', W.RED_D],
            [tNone, 'No relationship: no correlation.', W.INK2],
          ]) +
          row(3, 456, tLine, [
            [tLine, 'Line of best fit: through the middle.'],
            [tStrong, 'Points close to it: strong.'],
          ]) +
          row(4, 604, tIn, [[tIn, 'Estimate only inside the data.']]) +
          row(5, 694, tCause, [
            [tCause, 'Correlation does not show that'],
            [tCause + 0.8, 'one value causes the other.'],
          ]),
      );
      let a =
        G.band(F.lo, F.hi, W.fadeIn(t, tIn) * (1 - W.fadeIn(t, tCause))) +
        G.axes(W.fadeIn(t, tEach));
      a += G.join(
        [
          [0.6, F.at(0.6)],
          [6.6, F.at(6.6)],
        ],
        K.prog(t, tLine, 1.4),
        W.RED_D,
      );
      a += G.all(t, F.points, (i) => tEach + 0.5 + i * 0.15, W.INK, 14);
      a +=
        G.cross(4, D.lasted, K.pop(t, tLast), W.GREEN_D, 18) +
        G.ring(4, D.lasted, W.fadeIn(t, tLast + 0.3), W.GREEN_D);
      s += a;
      s += HUD.timedPill(
        t,
        G.X(4) + 190,
        G.Y(D.lasted) - 70,
        `4 years, ${D.lasted} hours`,
        tLast + 0.8,
        { tone: 'green', size: 42 },
      );
      s += g(
        W.fadeIn(t, tBuy),
        Draw.phone(230, 390, 0.86, { level: 1, text: '4 years', size: 62, body: '#5B6F8C' }),
      );
      s += ink(t, tLast, 420, 230, `${D.lasted} hours`, { j: 1, size: 84, fill: W.GREEN_D });
      s += HUD.timedPill(t, 640, 360, '“Close to the line.”', tNoha + 0.4, { size: 50 });
      s += HUD.timedPill(t, 640, 480, 'Seller: “All day.”', tSell + 0.3, { size: 50 });
      s += HUD.timedPill(t, 570, 790, '“All school day, my friend.”', tAya + 0.3, {
        tone: 'dark',
        size: 50,
      });
      s += Board.kid(t, 'noha', P('thumbsUp', 'happy', 25), { x: 760, a: tNoha, out: tSell - 0.1 });
      s += Board.kid(t, 'aya', by(t, [[0, P('armsFolded', 'smug', 25)]]), { x: 170, a: tAya });
      return s;
    },
  });
})();
