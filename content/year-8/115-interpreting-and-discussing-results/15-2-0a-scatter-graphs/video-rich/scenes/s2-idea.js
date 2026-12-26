// Scene 2, the idea: age across, battery life up, one cross for each phone. The phone (1, 22),
// then (6, 5), then the other eight; never joined. As the age increases, the battery life
// decreases: negative correlation.
(() => {
  const W = Work;
  const { H, P, by, ink, g } = St;
  const F = D.phones;
  const G = PhoneGraph();
  // the pattern's arrow, down beside the crosses, both wings of its head even
  const arrowDown = (() => {
    const [x0, y0, x1, y1] = [G.X(3.7), G.Y(18.6), G.X(5.8), G.Y(12.3)];
    const L = Math.hypot(x1 - x0, y1 - y0),
      ux = (x1 - x0) / L,
      uy = (y1 - y0) / L;
    const wing = (k) => `${x1 - ux * 34 - k * uy * 24} ${y1 - uy * 34 + k * ux * 24}`;
    return `<path d="M ${x0} ${y0} L ${x1} ${y1} M ${wing(1)} L ${x1} ${y1} L ${wing(-1)}" fill="none" stroke="${W.RED_D}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
  })();
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tAge = S.said('Here, the age'),
        tBat = S.said('The battery life goes'),
        tEach = S.said('Each phone is'),
        tCross = S.said('marked with a cross'),
        tOne = S.said('The first phone'),
        tLast = S.said('and it lasts'),
        tGo = [S.said('So go one'), S.said('then twenty-two up')],
        tRead = S.said('Always read'),
        tThis = S.said('This one is'),
        tUp5 = S.said('and five up'),
        tSix = S.said('a six-year-old'),
        tPlot = S.said('Plot the other'),
        tNoJoin = S.said('Do not join'),
        tLook = S.said('Now look'),
        tAs = S.said('As the age'),
        tDec = S.said('the battery life decreases'),
        tCor = S.said('A relationship like'),
        tNeg = S.said('This one is a negative');
      let s = Board.board(t, { label: 'Draw a scatter graph' });
      let a = G.axes(W.fadeIn(t, tAge - 0.2));
      const on = (i) =>
        i === 0 ? tGo[1] + 0.8 : i === 1 ? tUp5 + 0.7 : tPlot + 0.5 + (i - 2) * 0.4;
      // a route: across from zero, then up
      const route = ([x, y], ta, tu, end) =>
        g(
          1 - W.fadeIn(t, end),
          G.join(
            [
              [0, 0],
              [x, 0],
            ],
            K.prog(t, ta, 0.7),
            W.BRASS,
            { w: 12 },
          ) +
            (t > tu
              ? G.join(
                  [
                    [x, 0],
                    [x, y],
                  ],
                  K.prog(t, tu, 0.8),
                  W.SKY_D,
                  { w: 8, dash: '16 12' },
                )
              : ''),
        );
      a +=
        route(F.points[0], tGo[0], tGo[1], tThis - 0.2) +
        route(F.points[1], tThis + 0.4, tUp5, tPlot);
      a += G.all(t, F.points, on, W.INK, 14);
      a += G.ring(1, 22, W.fadeIn(t, on(0)) * (1 - W.fadeIn(t, tThis)));
      a += G.ring(6, 5, W.fadeIn(t, on(1)) * (1 - W.fadeIn(t, tPlot)));
      s += a;
      s += HUD.timedPill(t, G.X(1) + 130, G.Y(22) - 4, '(1, 22)', on(0) + 0.2, {
        tone: 'brass',
        size: 44,
        out: tPlot,
      });
      s += HUD.timedPill(t, G.X(6), G.Y(5) - 70, '(6, 5)', on(1) + 0.2, {
        tone: 'brass',
        size: 44,
        out: tPlot,
      });
      s += g(W.fadeIn(t, tAs + 0.4), `${arrowDown}`);
      // left: what goes where, then the phones, then the pattern
      s += ink(t, tAge, 90, 180, 'Across →  age, in years', { j: 1, size: 60, fill: W.BRASS_D });
      s += ink(t, tBat, 90, 270, 'Up ↑  battery life, in hours', { j: 1, size: 60, fill: W.SKY_D });
      s += ink(t, tEach, 90, 370, 'One phone = one point', { j: 1, size: 60 });
      s += g(
        W.fadeIn(t, tCross),
        `<path d="M 752 334 l 34 34 M 786 334 l -34 34" stroke="${W.INK}" stroke-width="9" stroke-linecap="round"/>`,
      );
      const k1 = 1 - W.fadeIn(t, tPlot - 0.1, 0.4);
      const card = (at, end, yr, hrs, up) =>
        g(
          W.fadeIn(t, at) * (1 - W.fadeIn(t, end)),
          `<rect x="330" y="450" width="500" height="250" rx="24" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="4"/>` +
            HUD.T(370, 540, yr, { anchor: 'start', size: 62, fill: W.BRASS_D }) +
            g(W.fadeIn(t, up), HUD.T(370, 640, hrs, { anchor: 'start', size: 62, fill: W.SKY_D })),
        );
      s += g(
        k1,
        card(tOne, tThis - 0.2, '1 year old', 'lasts 22 hours', tLast) +
          card(tSix, tPlot, '6 years old', 'lasts 5 hours', S.said('that lasts five', tSix)),
      );
      s += HUD.timedPill(t, 555, 800, 'Read across first, then up', tRead, {
        size: 42,
        out: tPlot,
      });
      s += ink(t, tPlot, 330, 500, '10 phones, 10 crosses', { j: 1, size: 60, out: tLook });
      s += ink(t, tNoJoin, 330, 590, 'Do not join them.', {
        j: 1,
        size: 60,
        fill: W.RED_D,
        out: tLook,
      });
      s += ink(t, tAs, 90, 500, 'Age increases,', { j: 1, size: 62, fill: W.BRASS_D });
      s += ink(t, tDec, 90, 585, 'battery life decreases.', { j: 1, size: 62, fill: W.SKY_D });
      s += ink(t, tCor, 330, 700, 'A correlation:', { size: 46, fill: W.INK2 });
      s += HUD.timedPill(t, 595, 790, 'Negative correlation', tNeg + 0.4, {
        tone: 'dark',
        size: 52,
      });
      s += Board.kid(
        t,
        'noha',
        by(t, [
          [0, H('pencil', 'explaining', 25)],
          [tNoJoin, P('point', 'determined', 25)],
          [tLook, P('point', 'happy', 25)],
        ]),
        { x: 170, a: tAge },
      );
      return s;
    },
  });
})();
