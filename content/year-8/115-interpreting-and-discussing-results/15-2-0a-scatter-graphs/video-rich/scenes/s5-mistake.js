// Scene 5, the common mistakes. One: carrying the line on to a ten-year-old phone gives minus six
// hours; the data stops at six years. Two: ice cream and sunburn go together, but hot, sunny days
// bring both; a correlation does not show that one causes the other.
(() => {
  const W = Work;
  const { P, by, ink, g } = St;
  const F = D.phones;
  const G = Plot({
    x: 1010,
    y: 800,
    w: 800,
    h: 640,
    xs: [0, 11, 1],
    ys: [-8, 24, 4],
    xlab: 640,
    xTitle: 'Age of phone (years)',
    yTitle: 'Battery life (hours)',
  });
  const Ice = Plot({
    x: 150,
    y: 780,
    w: 700,
    h: 520,
    xs: [0, 100, 20],
    ys: [0, 100, 20],
    bare: true,
    xTitle: 'Ice cream sold',
    yTitle: 'People with sunburn',
  });
  const arrow = (x0, y0, x1, y1, col) => {
    const L = Math.hypot(x1 - x0, y1 - y0),
      ux = (x1 - x0) / L,
      uy = (y1 - y0) / L;
    const wing = (s) =>
      `${(x1 - ux * 30 - s * uy * 22).toFixed(1)} ${(y1 - uy * 30 + s * ux * 22).toFixed(1)}`;
    return `<path d="M ${x0} ${y0} L ${x1} ${y1} M ${wing(1)} L ${x1} ${y1} L ${wing(-1)}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
  };
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tTen = S.said('It is ten'),
        tLong = S.said('He makes the line'),
        tMinus = S.said('and reads minus'),
        tA = S.said('A battery that'),
        tWrong = S.said('What went wrong'),
        tStop = S.said('The data stops'),
        tOut = S.said('Outside that range'),
        tSo = S.said('So estimate only'),
        t2 = S.said('Here is the second'),
        tDays = S.said('On days when'),
        tMore = S.said('more people get'),
        tPos = S.said('That is a positive'),
        tDoes = S.said('Does ice cream'),
        tNo = S.said('No.', tDoes),
        tHot = S.said('Hot, sunny days'),
        tShow = S.said('A correlation shows'),
        tNot = S.said('It does not show');
      let s = Board.board(t, {
        label:
          t < t2 ? 'Mistake 1: going far outside the data' : 'Mistake 2: “one causes the other”',
      });
      const k1 = 1 - W.fadeIn(t, t2 - 0.2, 0.4);
      if (k1 > 0) {
        let a =
          G.band(F.hi, 11, W.fadeIn(t, tOut), '#FBEAEA') + G.band(F.lo, F.hi, W.fadeIn(t, tStop));
        a += G.axes();
        a += G.join(
          [
            [0.6, F.at(0.6)],
            [6.2, F.at(6.2)],
          ],
          1,
          W.RED_D,
        );
        if (t > tLong)
          a += G.join(
            [
              [6.2, F.at(6.2)],
              [10, F.at(10)],
            ],
            K.prog(t, tLong + 0.2, 1.8),
            W.RED_D,
            { dash: '16 14' },
          );
        a += G.all(t, F.points, () => -1, W.INK, 12);
        a += G.ring(10, F.at(10), W.fadeIn(t, tMinus), W.RED_D);
        a += g(
          W.fadeIn(t, tMinus),
          G.join(
            [
              [10, F.at(10)],
              [0, F.at(10)],
            ],
            K.prog(t, tMinus, 0.8),
            W.RED_D,
            { w: 5, dash: '14 12' },
          ),
        );
        a += HUD.timedPill(t, G.X(8.6), G.Y(20), 'no data here', tOut + 0.4, {
          tone: 'red',
          size: 40,
        });
        a += HUD.timedPill(t, G.X(3.5), G.Y(23), 'data', tStop + 0.4, { tone: 'brass', size: 40 });
        a += ink(t, tTen, 90, 200, 'A 10-year-old phone?', { j: 1, size: 66 });
        a += g(
          W.fadeIn(t, tTen) * (1 - W.fadeIn(t, tStop - 0.2)),
          Draw.phone(560, 680, 0.74, { level: 1, text: '?', body: '#5B6F8C', sub: '10 years' }),
        );
        a += ink(t, tMinus, 90, 320, `Line at 10 years: −${-F.at(10)} hours`, {
          j: 1,
          size: 66,
          fill: W.RED_D,
        });
        a += ink(t, tA, 90, 400, 'Impossible!', { j: 1, size: 60, fill: W.RED_D });
        a += ink(t, tStop, 90, 520, `The data stops at ${F.hi} years.`, {
          j: 1,
          size: 56,
          fill: W.BRASS_D,
        });
        a += ink(t, tOut, 90, 595, 'After that, it may change.', {
          j: 1,
          size: 56,
          fill: W.BRASS_D,
        });
        a += ink(t, tSo, 330, 760, 'Estimate only inside', { j: 1, size: 60, fill: W.GREEN_D });
        a += ink(t, tSo + 0.8, 330, 835, 'the range of the data.', {
          j: 1,
          size: 60,
          fill: W.GREEN_D,
        });
        s += g(k1, a);
      }
      const k2 = W.fadeIn(t, t2);
      if (k2 > 0) {
        let a =
          Ice.axes(W.fadeIn(t, tDays)) +
          Ice.all(t, D.strong.points, (i) => tMore + i * 0.15, W.INK, 14);
        a += HUD.timedPill(t, 500, 170, 'Positive correlation', tPos + 0.3, {
          tone: 'dark',
          size: 56,
        });
        a += g(
          W.fadeIn(t, tDays + 0.6),
          Draw.iceCream(1130, 620, 1.05) + HUD.T(1130, 840, 'Ice cream', { size: 50 }),
        );
        a += g(
          W.fadeIn(t, tMore),
          Draw.burnt(1690, 650, 1.05) + HUD.T(1690, 840, 'Sunburn', { size: 50 }),
        );
        const q = W.fadeIn(t, tDoes);
        a += g(
          q,
          arrow(1240, 650, 1570, 650, W.RED_D) +
            HUD.T(1405, 575, 'causes?', { size: 50, fill: W.RED_D }),
        );
        a += g(
          W.fadeIn(t, tNo),
          `<path d="M 1360 605 l 90 90 M 1450 605 l -90 90" stroke="${W.RED_D}" stroke-width="16" stroke-linecap="round"/>`,
        );
        a += g(
          W.fadeIn(t, tHot),
          Draw.sun(1410, 270, 1) +
            HUD.T(1410, 440, 'Hot, sunny days', { size: 46, fill: W.GREEN_D }) +
            arrow(1275, 300, 1160, 450, W.GREEN_D) +
            arrow(1545, 300, 1670, 530, W.GREEN_D),
        );
        s += g(k2 * (1 - W.fadeIn(t, tShow - 0.1, 0.4)), a);
        s += ink(t, tShow, 960, 300, 'Correlation:', { anchor: 'middle', j: 1, size: 84 });
        s += ink(t, tShow + 0.5, 960, 420, 'two values tend to go together.', {
          anchor: 'middle',
          j: 1,
          size: 76,
          fill: W.GREEN_D,
        });
        s += ink(t, tNot, 960, 600, 'It does not show that', {
          anchor: 'middle',
          j: 1,
          size: 76,
          fill: W.RED_D,
        });
        s += ink(t, S.said('one causes', tNot), 960, 700, 'one causes the other.', {
          anchor: 'middle',
          j: 1,
          size: 76,
          fill: W.RED_D,
        });
      }
      s += Board.kid(
        t,
        'mahmoud',
        by(t, [
          [0, P('point', 'happy', 25)],
          [tMinus, P('stand', 'surprised', 25)],
          [tWrong, P('think', 'puzzled', 25)],
        ]),
        { x: 170, a: tTen, out: t2 - 0.3 },
      );
      s += Board.kid(t, 'aya', P('point', 'explaining', 25), { x: 170, a: tShow });
      return s;
    },
  });
})();
