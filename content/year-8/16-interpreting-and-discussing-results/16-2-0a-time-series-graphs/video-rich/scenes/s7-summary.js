// Scene 7, summary: time across, points joined in order, the steepest piece is the biggest change, the
// trend is the whole journey. Next time two lines on one graph. And Noha has five minutes of phone.
(() => {
  const W = Work;
  const { P, H, by, g } = St;
  const X = (i) => 220 + i * 170,
    Y = (v) => 850 - v * 21;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tA = S.said('A time series'),
        tT = S.said('Time goes'),
        tP = S.said('Plot each'),
        tJ = S.said('then join'),
        tSt = S.said('The steepest'),
        tTr = S.said('And the trend'),
        tN = S.said('Next time'),
        tH = S.said('and help'),
        tNo = S.said('And Noha'),
        tL = S.said('She looks'),
        t5 = S.said('Only for');
      let s = Board.board(t, { label: t < tN ? 'Let’s sum up' : '' });
      const all = 1 - W.fadeIn(t, tN - 0.2);
      let a = g(
        W.fadeIn(t, tA),
        `<path d="M 130 150 V 850 H 1170" fill="none" stroke="${W.INK}" stroke-width="5"/>`,
      );
      a += g(
        W.fadeIn(t, tT),
        `<path d="M 260 900 H 1080 m -24 -16 l 26 16 l -26 16" fill="none" stroke="${W.BRASS_D}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` +
          HUD.T(1100, 914, 'time', { size: 48, fill: W.BRASS_D, anchor: 'start' }),
      );
      D.hours.forEach((v, i) => {
        a += g(
          0.45 * W.fadeIn(t, tA + 0.3) * (1 - W.fadeIn(t, tP)),
          Draw.tower(X(i), 850, v, 96, 21),
        );
      });
      for (let i = 0; i < 5; i++) {
        const u = K.clamp(K.prog(t, tJ + 0.2, 1.8) * 5 - i),
          hot = t > tSt && t < tTr && i === 2;
        if (u > 0)
          a += `<path d="M ${X(i)} ${Y(D.hours[i])} L ${K.lerp(X(i), X(i + 1), u).toFixed(1)} ${K.lerp(Y(D.hours[i]), Y(D.hours[i + 1]), u).toFixed(1)}" stroke="${hot ? W.BRASS : W.SKY_D}" stroke-width="${hot ? 20 : 10}" stroke-linecap="round"/>`;
      }
      D.hours.forEach((v, i) => {
        const k = K.pop(t, tP + i * 0.15, 0.4);
        if (k > 0)
          a += `<circle cx="${X(i)}" cy="${Y(v)}" r="${(18 * k).toFixed(1)}" fill="#C8504F" stroke="${W.INK}" stroke-width="4"/>`;
      });
      const u = K.ease.io(K.prog(t, tTr + 0.2, 1.4));
      if (u > 0) {
        const x = K.lerp(230, 1060, u),
          y = K.lerp(360, 612, u);
        a += `<path d="M 230 360 L ${x.toFixed(1)} ${y.toFixed(1)}" stroke="${W.GREEN_D}" stroke-width="24" stroke-linecap="round"/><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(16.9)"><path d="M -10 -42 L 58 0 L -10 42 Z" fill="${W.GREEN_D}"/></g>`;
      }
      const line = (at, y, txt, tone, size = 50) =>
        HUD.timedPill(t, 1540, y, txt, at, { tone, size });
      a += line(tA, 190, 'Time series graph', 'dark', 60);
      a += line(tT, 320, 'time goes across', 'brass');
      a += line(tJ, 440, 'join in order, straight', 'sky');
      a += line(tSt, 560, 'steepest: biggest change', 'brass', 48);
      a += line(tTr, 680, 'trend: the whole journey', 'green', 48);
      s += g(all, a);
      // next time: two lines, one graph
      s += g(
        W.fadeIn(t, tN) * (1 - W.fadeIn(t, tNo - 0.1)),
        HUD.timedPill(t, 960, 150, 'Next time: two lines, one graph', tN, {
          tone: 'dark',
          size: 64,
        }) +
          `<path d="M 560 280 V 780 H 1360" fill="none" stroke="${W.INK}" stroke-width="6"/><path d="M 620 690 L 790 610 L 960 480 L 1130 420 L 1300 330" fill="none" stroke="${W.SKY_D}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><path d="M 620 370 L 790 430 L 960 540 L 1130 600 L 1300 690" fill="none" stroke="#C8504F" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>` +
          HUD.timedPill(t, 960, 870, 'What should the shop buy?', tH, { tone: 'brass', size: 56 }),
      );
      s += HUD.timedPill(t, 1230, 330, 'only for 5 minutes', t5, { tone: 'green', size: 72 });
      s += Board.kid(
        t,
        'noha',
        by(t, [
          [0, P('stand', 'happy', 0)],
          [tL, H('phone', 'happy', 10)],
        ]),
        { x: 700, a: tNo, h: 620, y: 925 },
      );
      return s;
    },
  });
})();
