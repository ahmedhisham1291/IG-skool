// Scene 1, hook: the school shop has juice under the table, on the chair and in the man's bag. Six
// weeks of two drinks are twelve numbers. Can one picture show them all?
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tShop = S.said('The man in'),
        tToo = S.said('Last week he'),
        tU = S.said('under the table'),
        tC = S.said('juice on the chair'),
        tB = S.said('and juice in his'),
        tHow = S.said('How much should'),
        tKids = S.said('Noha Mahmoud'),
        tNum = S.said('They have the'),
        tJ = S.said('Juice and hot'),
        tH = S.said('hot chocolate'),
        tT = S.said('Twelve numbers'),
        tCan = S.said('Can one picture'),
        tToday = S.said('Today two lines');
      let s = Board.board(t);
      const shop = 1 - W.fadeIn(t, tNum - 0.2);
      let a = '';
      for (let i = 0; i < 9; i++)
        a += `<path d="M ${120 + i * 120} 60 h 120 l -8 110 q -52 40 -104 0 Z" fill="${i % 2 ? '#FFFFFF' : '#C8504F'}" stroke="#0A1A30" stroke-width="5" stroke-linejoin="round"/>`;
      a += HUD.T(660, 250, 'School shop', { size: 70 });
      a += Draw.table(160, 600) + Draw.chair(960, 900);
      a += Draw.cup(330, 570, 1, t) + Draw.juice(520, 570, 1) + Draw.cup(720, 570, 1, t + 1);
      [260, 350, 440, 530, 620, 710].forEach((x, i) => {
        const k = K.pop(t, tU + i * 0.12, 0.3);
        if (k > 0) a += Draw.juice(x + 20, 900, 1.05 * k, i % 2 ? 4 : -3);
      });
      [1010, 1100].forEach((x, i) => {
        const k = K.pop(t, tC + 0.2 + i * 0.2, 0.3);
        if (k > 0) a += Draw.juice(x, 728, k);
      });
      const inBag = K.pop(t, tB + 0.3, 0.4);
      if (inBag > 0)
        a += Draw.juice(1330, 790, 1.1 * inBag, -12) + Draw.juice(1420, 790, 1.1 * inBag, 9);
      a += Draw.bag(1375, 900, 1);
      a += HUD.timedPill(t, 1480, 160, 'too much juice!', tToo, {
        tone: 'red',
        size: 60,
        out: tHow - 0.1,
      });
      a += HUD.timedPill(t, 1520, 260, 'How much should he buy?', tHow, { tone: 'dark', size: 50 });
      s += g(W.fadeIn(t, tShop - 0.3) * shop, a);
      // twelve numbers
      const tab = W.fadeIn(t, tNum);
      if (tab > 0) {
        let q = '';
        const row = (vals, y, at, name, col) => {
          q += g(W.fadeIn(t, at), HUD.T(130, y, name, { size: 56, anchor: 'start', fill: col }));
          vals.forEach((v, i) => {
            q += g(
              W.fadeIn(t, at + 0.15 + i * 0.1),
              HUD.T(640 + i * 150, y, String(v), { size: 70 }),
            );
          });
        };
        q += `<rect x="90" y="190" width="1400" height="400" rx="24" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="4"/>`;
        [1, 2, 3, 4, 5, 6].forEach((w, i) => {
          q += HUD.T(640 + i * 150, 270, `week ${w}`, {
            size: 38,
            fam: 'Inter',
            weight: 500,
            fill: W.INK2,
          });
        });
        row(D.juice, 390, tJ, 'Juice', Graphs.COL.juice);
        row(D.choc, 520, tH, 'Hot chocolate', Graphs.COL.choc);
        q += HUD.timedPill(t, 790, 110, '12 numbers', tT, { tone: 'brass', size: 62 });
        q += HUD.timedPill(t, 700, 710, 'Can one picture show them all?', tCan, {
          tone: 'dark',
          size: 58,
          out: tToday - 0.1,
        });
        q += HUD.timedPill(t, 700, 710, 'Two lines on one graph', tToday, {
          tone: 'green',
          size: 68,
        });
        s += g(tab, q);
      }
      const kid = (id, x, pose) => Board.kid(t, id, pose, { x, a: tKids, h: 300 });
      s +=
        t < tNum
          ? ''
          : kid(
              'noha',
              1330,
              by(t, [
                [0, P('think', 'thinking', -20)],
                [tToday, P('cheer', 'happy', 0)],
              ]),
            );
      s +=
        t < tNum
          ? ''
          : kid(
              'mahmoud',
              1540,
              by(t, [
                [0, P('shrug', 'puzzled', -15)],
                [tToday, P('stand', 'happy', 0)],
              ]),
            );
      s +=
        t < tNum
          ? ''
          : kid(
              'aya',
              1750,
              by(t, [
                [0, P('stand', 'thinking', -20)],
                [tToday, P('stand', 'happy', 0)],
              ]),
            );
      if (t < tNum)
        s += ['noha', 'mahmoud', 'aya']
          .map((id, i) =>
            Board.kid(t, id, P('stand', 'happy', -15), {
              x: 1560 + i * 118,
              a: tKids,
              h: 280,
              y: 930,
            }),
          )
          .join('');
      return s;
    },
  });
})();
