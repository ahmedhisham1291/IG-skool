// Scene 9, summary: the same votes four times, each chart under its question. The votes never changed,
// only the question did. Next time: Rehab's pie chart of a bean plant, and Omar can help.
(() => {
  const W = Work;
  const C = Charts;
  const { P, H, ink, g } = St;
  Lesson.add({
    id: 's9',
    draw(t, S) {
      const tFirst = S.said('First ask'),
        tThen = S.said('Then pick'),
        at = [
          S.said('A bar chart'),
          S.said('A dual bar'),
          S.said('A compound bar'),
          S.said('A pie chart shows'),
        ],
        tVotes = S.said('The votes never'),
        tOnly = S.said('Only the question'),
        tRem = S.said('And remember'),
        tNext = S.said('Next time'),
        tPie = S.said('One of them is'),
        tOmar = S.said('And this time');
      let s = Board.board(t, { label: t < tRem ? 'Let’s sum up' : t < tNext ? '' : 'Next time' });
      const Q = ['Which is the most?', 'Two sets?', 'Parts and total?', 'What share?'],
        NAME = ['Bar chart', 'Dual bar chart', 'Compound bar chart', 'Pie chart'];
      let a = '';
      Q.forEach((q, i) => {
        const x = 70 + i * 452;
        const o = {
          x: x + 40,
          y: 640,
          w: 350,
          h: 260,
          max: 20,
          step: 5,
          a: D.a,
          b: D.b,
          fill: 0.74,
        };
        const pic =
          i === 3
            ? C.pie(x + 214, 510, 138, D.total)
            : C.bars(o, { side: () => (i === 1 ? 1 : 0), colour: () => (i ? 1 : 0) }) + C.axes(o);
        a += g(
          W.fadeIn(t, at[i]),
          `<rect x="${x}" y="200" width="430" height="560" rx="26" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="4"/>` +
            HUD.T(x + 215, 280, q, { size: 46, fill: W.BRASS_D }) +
            pic +
            HUD.T(x + 215, 722, NAME[i], { size: 41 }),
        );
      });
      s += g(1 - W.fadeIn(t, tRem - 0.2, 0.4), a);
      s += HUD.timedPill(t, 760, 120, '1. The question', tFirst, {
        tone: 'dark',
        size: 58,
        out: tRem - 0.2,
      });
      s += HUD.timedPill(t, 1220, 120, '2. The tool', tThen, {
        tone: 'brass',
        size: 58,
        out: tRem - 0.2,
      });
      s += HUD.timedPill(t, 960, 860, 'The votes never changed.', tVotes, {
        tone: 'sky',
        size: 60,
        out: tOnly - 0.1,
      });
      s += HUD.timedPill(t, 960, 860, 'Only the question changed.', tOnly, {
        tone: 'green',
        size: 60,
        out: tRem - 0.2,
      });
      s += g(
        W.fadeIn(t, tRem) * (1 - W.fadeIn(t, tNext - 0.2, 0.4)),
        HUD.T(960, 210, 'You can’t eat soup with a fork.', { size: 92 }) +
          Draw.soup(960, 780, 1.6, t) +
          Draw.fork(1400, 560, 1.3, 20),
      );
      // next time: the weeks of a bean plant as slices
      const weeks = [2, 5, 9, 14, 16];
      let p = C.pie(960, 540, 260, weeks, {
        cols: ['#DDEFD9', '#C4E2BD', '#A9D6A5', '#86C281', '#5DAE5B'],
      });
      let from = 0;
      weeks.forEach((v, i) => {
        const d = (v / D.sum(weeks)) * 360,
          [x, y] = C.pt(960, 540, i < 2 ? 312 : 180, from + d / 2);
        p += HUD.T(x, y + 14, i < 2 ? String(i + 1) : `week ${i + 1}`, { size: 40 });
        from += d;
      });
      s += g(
        W.fadeIn(t, tNext),
        g(W.fadeIn(t, tPie), HUD.T(960, 170, 'Our bean plant', { size: 72 }) + p) +
          HUD.T(1330, 420, '?', { size: 200, fill: W.RED_D }),
      );
      s += Board.kid(t, 'rehab', P('stand', 'proud', 15), { x: 380, a: tNext, h: 420, y: 920 });
      s += Board.kid(t, 'omar', H('spoon', 'smug', -15), { x: 1600, a: tOmar, h: 420, y: 920 });
      return s;
    },
  });
})();
