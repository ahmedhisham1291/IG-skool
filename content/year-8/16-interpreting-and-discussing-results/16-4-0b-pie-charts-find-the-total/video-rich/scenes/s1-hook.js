// Scene 1, hook: Hana's pie chart of the pizzas; the cat eats the corner with the total. Only one number is
// left: twelve people chose cheese.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const NAMES = ['cheese', 'chicken', ['vege-', 'tables']];
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tEv = S.said('Everybody chose'),
        ch = [S.said('Cheese chicken'), S.said('chicken or'), S.said('or vegetables')],
        tHa = S.said('Hana made'),
        tWr = S.said('and she wrote'),
        tCat = S.said('But the cat'),
        tNow = S.said('Now nobody'),
        tRem = S.said('Hana remembers'),
        t12 = S.said('Twelve people'),
        tEn = S.said('Is that enough'),
        tIt = S.said('It is'),
        tOne = S.said('One sector'),
        tNum = S.said('and one number'),
        tBack = S.said('Today we work');
      let s = Board.board(t);
      s += `<rect x="42" y="26" width="1836" height="916" fill="#F4EFE6"/><rect x="42" y="800" width="1836" height="142" fill="#D9BC8F"/>`;
      const early = 1 - W.fadeIn(t, tHa - 0.1);
      s += HUD.timedPill(t, 960, 110, 'Friday is pizza day!', 0.7, {
        tone: 'dark',
        size: 72,
        out: tHa - 0.1,
      });
      s += g(early, Draw.pizza(960, 450, 220, { cut: W.fadeIn(t, tEv) }));
      ['cheese', 'chicken', 'vegetables'].forEach((n, i) => {
        s += HUD.timedPill(t, [400, 1520, 960][i], [450, 450, 760][i], n, ch[i], {
          tone: ['sky', 'brass', 'green'][i],
          size: 60,
          out: tHa - 0.1,
        });
      });
      // the paper with the chart; its corner is eaten bite by bite
      const bites = [
        'V 770 H 130 Z',
        'V 700 q -60 -20 -70 70 H 130 Z',
        'V 640 q -50 -14 -60 50 q -60 0 -80 80 H 130 Z',
        'V 580 q -50 -14 -60 34 q -56 6 -62 52 q -58 0 -74 52 Q 680 730 690 770 H 130 Z',
      ];
      const bite = Math.min(3, Math.max(0, Math.floor((t - tCat - 0.4) / 0.55) + 1));
      const paper = `M 130 80 H 930 ${bites[bite]}`;
      s += g(
        W.fadeIn(t, tHa),
        `<path d="${paper}" fill="#FFFFFF" stroke="#0A1A30" stroke-width="6" stroke-linejoin="round"/>` +
          Pie.chart({
            cx: 480,
            cy: 400,
            r: 265,
            angles: D.pizza.angles,
            draw: K.ease.io(K.prog(t, tHa, 1.2)),
            text: (i) => (i === 0 && t > t12 ? ['cheese', '12'] : NAMES[i]),
            pull: (i) => (i === 0 ? 24 * W.fadeIn(t, t12) : 0),
            size: 46,
          }),
      );
      s += g(
        W.fadeIn(t, tWr) * (bite ? 0 : 1),
        HUD.T(800, 735, 'the total', { size: 48, fill: W.BRASS_D }),
      );
      s += g(
        W.fadeIn(t, tCat - 0.6),
        Draw.cat(1090, 880, 1.05, {
          chew: t > tCat && t < tRem ? 0.5 + 0.5 * Math.sin(t * 11) : 0,
          look: -4,
        }),
      );
      const pill = (a, out, y, txt, tone, size = 56) =>
        HUD.timedPill(t, 1420, y, txt, a, { tone, size, out });
      s += pill(tCat + 0.8, tNow - 0.1, 130, 'crunch!', 'red', 74);
      s += pill(tNow, tRem - 0.1, 130, 'how many pizzas?', 'red', 64);
      s += pill(t12, tEn - 0.1, 130, 'cheese: 12 people', 'sky', 62);
      s += pill(tEn, tIt - 0.1, 130, 'enough to find the total?', 'dark', 52);
      s += pill(tIt, tOne - 0.1, 130, 'It is!', 'green', 76);
      s += pill(tOne, tBack - 0.1, 110, 'one sector', 'sky', 60);
      s += pill(tNum, tBack - 0.1, 230, 'and one number', 'sky', 60);
      s += pill(tBack, null, 130, 'Today: work backwards', 'green', 60);
      s += Board.kid(
        t,
        'hana',
        by(t, [
          [0, P('present', 'happy', -15)],
          [tCat, P('puzzled', 'surprised', -15)],
          [tNow, P('shrug', 'oops', 0)],
          [tRem, P('think', 'thinking', -10)],
          [tIt, P('cheer', 'happy', -10)],
        ]),
        { x: 1580, a: tHa, h: 520, y: 930 },
      );
      return s;
    },
  });
})();
