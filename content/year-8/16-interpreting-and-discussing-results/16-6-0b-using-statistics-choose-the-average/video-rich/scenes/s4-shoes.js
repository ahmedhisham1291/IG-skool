// Scene 4: when the mode is best. Sizes sold today: mode 37, and 41 in the other shop. Four different sizes
// have no mode.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tSell = S.said('Today it sold'),
        n = [
          'Thirty-six',
          'thirty-seven thirty-seven thirty-seven',
          'thirty-seven thirty-seven thirty-eight',
          'thirty-seven thirty-eight',
          'thirty-eight',
          'thirty-nine and',
          'and forty',
        ].map((p) => S.said(p)),
        tWh = S.said('Which size'),
        tMn = S.said('The mean'),
        tNob = S.said('Nobody has'),
        tOft = S.said('The shop wants'),
        tMo = S.said('That is the mode'),
        t37 = S.said('Thirty-seven In'),
        t2 = S.said('In the shop'),
        t41 = S.said('the mode is forty-one'),
        tCmp = S.said('So we can'),
        tBig = S.said('People in'),
        tBut = S.said('But the mode'),
        tFour = S.said('Look at these'),
        tOnce = S.said('Each one'),
        tNo = S.said('No value'),
        tNone = S.said('So this list');
      let s = Board.board(t);
      const one = 1 - W.fadeIn(t, tBut - 0.1);
      const lift = K.ease.io(K.prog(t, t2 - 0.4, 0.8));
      const Y1 = K.lerp(620, 430, lift);
      const row = (list, y, a, hot, from) =>
        `<path d="M 80 ${y + 8} H ${120 + list.length * 214}" stroke="#B9814B" stroke-width="20" stroke-linecap="round"/>` +
        list
          .map((v, i) =>
            g(
              W.fadeIn(t, a(i) - 0.15),
              Draw.shoe(190 + i * 214, y, 1, v, v === hot && t > from ? '#7FD1B0' : undefined),
            ),
          )
          .join('');
      s += g(
        one,
        row(D.shoes, Y1, (i) => n[i], 37, tMo),
      );
      s += g(
        one * W.fadeIn(t, t2),
        row(D.shoes2, 760, (i) => t2 + 0.2 + i * 0.12, 41, t41),
      );
      s += g(
        one * lift,
        HUD.T(1500, 870, 'the second shop', { size: 44, fam: 'Inter', weight: 500, fill: W.INK2 }),
      );
      const pill = (a, out, x, y, txt, tone, size = 58) =>
        HUD.timedPill(t, x, y, txt, a, { tone, size, out });
      s += pill(0.5, tWh - 0.1, 800, 130, 'sold today', 'dark', 62);
      s += pill(tWh, tMn - 0.1, 800, 130, 'which size to buy more of?', 'dark');
      // a very strange shoe, for the mean
      const odd = W.fadeIn(t, tMn) * (1 - W.fadeIn(t, tOft - 0.1));
      s += g(odd, Draw.shoe(1200, 330, 1.5, '37.7', '#F6B8B0'));
      s += pill(tMn, tOft - 0.1, 560, 160, 'mean: a bit less than 38', 'red', 54);
      s += pill(tNob, tOft - 0.1, 560, 300, 'no feet like that!', 'red', 54);
      s += pill(tOft, tMo - 0.1, 800, 130, 'the size people buy most often', 'brass', 56);
      s += pill(tMo, tBut - 0.1, 480, 120, 'the mode', 'dark', 62);
      s += pill(t37, tBut - 0.1, 900, 120, 'mode = 37', 'green', 66);
      s += pill(t41, tBut - 0.1, 1520, 560, 'mode = 41', 'green', 60);
      s += pill(tBig, tBut - 0.1, 1420, 120, 'bigger shoes there', 'sky', 46);
      // no mode at all
      s += g(
        W.fadeIn(t, tFour),
        row(D.once, 640, (i) => tFour + 0.4 + i * 0.35, null, 0),
      );
      s += pill(tBut, tOnce - 0.1, 800, 150, 'the mode does not always work', 'dark', 60);
      s += pill(tOnce, tNone - 0.1, 800, 150, 'each size comes once', 'brass', 60);
      s += pill(tNone, null, 800, 150, 'no mode at all', 'red', 76);
      s += Board.kid(
        t,
        'hadeer',
        by(t, [
          [0, P('point', 'happy', -20)],
          [tMn, P('puzzled', 'puzzled', -10)],
          [tOft, P('point', 'happy', -20)],
          [tBut, P('think', 'thinking', -15)],
          [tNone, P('shrug', 'happy', 0)],
        ]),
        { x: 1760, a: 0.4, h: 320 },
      );
      return s;
    },
  });
})();
