// Scene 1, hook: match night, and the food must arrive before kick-off. Turbo Grill or Mega
// Grill? Hadeer has 40 delivery times from each: two tables, eight frequencies, hard to compare.
// The graph that shows both sets on one grid is a frequency polygon.
(() => {
  const W = Work;
  const { P, H, by, ink, g, table } = St;
  const SHOPS = [
    [D.turbo, 70, W.SKY_D, W.SKY_L],
    [D.mega, 990, W.BRASS_D, W.BRASS_L],
  ];
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tFood = S.said('and the food'),
        tShop = [S.said('Youssef says'), S.said('Eslam says')],
        tSure = S.said('Both of them'),
        tNot = S.said('Neither of them'),
        tHad = S.said('Hadeer has checked'),
        tForty = S.said('She has the delivery'),
        tTwo = S.said('Two tables'),
        tHard = S.said('It is hard'),
        tKind = S.said('There is one kind'),
        tName = S.said('It is called');
      let s = Board.board(t, { label: 'Match night' });
      const k1 = 1 - W.fadeIn(t, tShop[0] - 0.3, 0.4);
      s += g(
        k1,
        Draw.tv(330, 230, 1.05) +
          HUD.timedPill(t, 802, 175, 'Thursday night: the big match', 0.3, {
            tone: 'dark',
            size: 54,
          }) +
          g(W.fadeIn(t, tFood), Draw.bag(1560, 790, 1.7)) +
          HUD.timedPill(t, 1560, 380, 'before kick-off', tFood + 0.8, { tone: 'brass', size: 44 }),
      );
      SHOPS.forEach(([d, x, col, pale], i) => {
        const k = W.fadeIn(t, tShop[i]);
        let a = `<rect x="${x}" y="110" width="860" height="560" rx="24" fill="${pale}" stroke="${col}" stroke-width="4"/>`;
        a += HUD.T(x + 48, 205, d.name, { anchor: 'start', size: 76, fill: col });
        a += g(1 - W.fadeIn(t, tForty), Draw.burger(x + 430, 440, 2.1));
        const up = W.fadeIn(t, tTwo - 0.2, 0.5);
        a += g(
          (1 - up) * W.fadeIn(t, tForty),
          HUD.T(x + 430, 420, `${d.total}`, { size: 170, fill: W.INK }) +
            HUD.T(x + 430, 510, 'delivery times', { size: 60, fill: W.INK2 }),
        );
        a += g(
          up,
          `<rect x="${x + 100}" y="250" width="660" height="396" fill="#FFFFFF"/>` +
            table(t, {
              x: x + 100,
              y: 250,
              rh: 80,
              hh: 76,
              size: 50,
              cols: [
                { w: 380, head: 'Time, t (minutes)', at: 0 },
                { w: 280, head: 'Frequency', at: 0 },
              ],
              rows: d.labels.map((l, r) => [l, d.freq[r]]),
              at: () => 0,
            }),
        );
        s += g(k, a);
      });
      s += ink(t, tHard, 960, 790, 'Hard to compare', {
        anchor: 'middle',
        j: 1,
        size: 60,
        fill: W.INK2,
        out: tKind,
      });
      s += ink(t, tKind, 960, 760, 'One graph, one grid, both sets', {
        anchor: 'middle',
        size: 48,
        fill: W.INK2,
      });
      s += HUD.timedPill(t, 960, 860, 'Frequency polygon', tName + 0.4, { tone: 'dark', size: 78 });
      s += Board.kid(t, 'youssef', P('point', 'happy', -20), {
        x: 170,
        a: tShop[0],
        out: tShop[1],
      });
      s += Board.kid(
        t,
        'eslam',
        by(t, [
          [0, P('point', 'smug', -20)],
          [tSure, P('armsFolded', 'smug', -20)],
          [tNot, P('shrug', 'oops', -20)],
        ]),
        { x: 1760, a: tShop[1], out: tHad - 0.2 },
      );
      s += Board.kid(t, 'hadeer', H('clipboard', 'determined', 25), {
        x: 170,
        a: tHad,
        out: tKind,
      });
      return s;
    },
  });
})();
