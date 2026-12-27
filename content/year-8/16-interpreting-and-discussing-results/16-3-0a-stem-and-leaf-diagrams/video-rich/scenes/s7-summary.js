// Scene 7, summary: the wall is tidy. Every value in order, stem = tens, leaf = units, straight columns,
// a key. Next time a packet of crisps. And Ahmed has his lucky number.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const STEMS = D.kickStems,
    ROWS = D.rows(D.inOrder, STEMS);
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const t1 = S.said('A stem-and-leaf'),
        tS = S.said('The stem is'),
        tL = S.said('The leaf is'),
        tSm = S.said('Put the smallest'),
        tCol = S.said('and keep the'),
        tK = S.said('Always write'),
        tF = S.said('Then you can'),
        tAl = S.said('And a leaf without'),
        tN = S.said('Next time'),
        tTr = S.said('because somebody'),
        tA = S.said('And Ahmed'),
        t7 = S.said('He says');
      let s = Board.board(t);
      let a = Draw.wall(80, 60, 880, 850);
      STEMS.forEach((st, r) => {
        const y = 130 + r * 136;
        const hot = t > tS && t < tL;
        if (hot)
          a += `<rect x="112" y="${y - 58}" width="150" height="116" rx="22" fill="${W.BRASS}"/>`;
        a += Draw.hook(190, y, 0.86, st, 560);
        ROWS[r].forEach((v, c) => {
          a += Draw.leaf(
            330 + c * 112,
            y + 37,
            0.9,
            v,
            1.6 * Math.sin(t * 1.4 + r + c),
            t > tL && t < tSm,
          );
        });
      });
      const line = (at, y, txt, tone, size = 50) =>
        HUD.timedPill(t, 1420, y, txt, at, { tone, size });
      a += line(t1, 120, 'every value, in order', 'dark', 58);
      a += line(tS, 235, 'stem = the tens', 'brass');
      a += line(tL, 345, 'leaf = the units', 'sky');
      a += line(tSm, 455, 'smallest leaf first', 'green');
      a += line(tCol, 565, 'straight columns', 'green');
      a += line(tK, 675, 'always a key', 'brass');
      a += line(tF, 785, 'mode, median, range: fast', 'dark', 46);
      a += line(tAl, 890, 'a leaf alone means nothing', 'red', 46);
      s += g(1 - W.fadeIn(t, tN - 0.2), a);
      s += g(
        W.fadeIn(t, tN) * (1 - W.fadeIn(t, tA - 0.1)),
        `<path d="M 760 240 L 790 220 L 820 240 L 850 220 L 880 240 L 910 220 L 940 240 L 970 220 L 1000 240 L 1030 220 L 1060 240 L 1090 220 L 1120 240 L 1150 220 L 1160 240 V 800 L 1130 820 L 1100 800 L 1070 820 L 1040 800 L 1010 820 L 980 800 L 950 820 L 920 800 L 890 820 L 860 800 L 830 820 L 800 800 L 770 820 L 760 800 Z" fill="#E8B33F" stroke="#0A1A30" stroke-width="7" stroke-linejoin="round"/>` +
          `<ellipse cx="960" cy="500" rx="160" ry="110" fill="#FFFDF5" stroke="#0A1A30" stroke-width="5"/>` +
          HUD.T(960, 480, 'Crisps', { size: 76 }) +
          HUD.T(960, 545, 'about 30', { size: 50, fill: W.RED_D }) +
          HUD.timedPill(t, 960, 120, 'Next time: a packet of crisps', tN, {
            tone: 'dark',
            size: 60,
          }) +
          HUD.timedPill(t, 1500, 420, 'is it true?', tTr, { tone: 'red', size: 66 }),
      );
      s += g(W.fadeIn(t, tA), Draw.leaf(1250, 420, 3, 7, 4 * Math.sin(t * 2), true));
      s += HUD.timedPill(t, 960, 140, 'My lucky number!', t7, { tone: 'green', size: 72 });
      s += Board.kid(
        t,
        'ahmed',
        by(t, [
          [0, P('stand', 'happy', 15)],
          [t7, P('cheer', 'proud', 10)],
        ]),
        { x: 740, a: tA, h: 600, y: 925 },
      );
      return s;
    },
  });
})();
