// Scene 1, hook: match night, and everyone is hungry. Youssef wants Turbo Grill, Eslam wants Mega
// Grill, and both say their place is faster. Hadeer has 40 delivery times from each, in two tables
// that are hard to compare: a picture is needed.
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
      const tHungry = S.said('and everyone'),
        tShop = [S.said('Youssef says'), S.said('Eslam says')],
        tBoth = S.said('Both say'),
        tWho = S.said('Who is right'),
        tHad = S.said('Hadeer has'),
        tBut = S.said('But two tables'),
        tNeed = S.said('We need a'),
        tToday = S.said('Today we find');
      let s = Board.board(t, { label: 'Match night' });
      const k1 = 1 - W.fadeIn(t, tShop[0] - 0.3, 0.4);
      s += g(
        k1,
        Draw.tv(330, 230, 1.05) +
          HUD.timedPill(t, 802, 175, 'Thursday night: a big match', 0.3, {
            tone: 'dark',
            size: 54,
          }) +
          g(W.fadeIn(t, tHungry), Draw.burger(1580, 600, 1.7)) +
          HUD.timedPill(t, 1580, 380, 'So hungry!', tHungry + 0.3, { tone: 'brass', size: 50 }),
      );
      SHOPS.forEach(([d, x, col, pale], i) => {
        let a = `<rect x="${x}" y="110" width="860" height="560" rx="24" fill="${pale}" stroke="${col}" stroke-width="4"/>`;
        a += HUD.T(x + 48, 205, d.name, { anchor: 'start', size: 76, fill: col });
        a += HUD.timedPill(t, x + 680, 180, 'faster!', tBoth + i * 0.4, {
          tone: i ? 'brass' : 'sky',
          size: 50,
          out: tHad,
        });
        a += g(1 - W.fadeIn(t, tHad), Draw.burger(x + 430, 440, 2.1));
        const up = W.fadeIn(t, tBut - 0.2, 0.5);
        a += g(
          (1 - up) * W.fadeIn(t, tHad),
          HUD.T(x + 430, 420, `${d.total}`, { size: 170, fill: W.INK }) +
            HUD.T(x + 430, 510, 'delivery times', { size: 60, fill: W.INK2 }),
        );
        a += g(
          up,
          `<rect x="${x + 80}" y="250" width="700" height="396" fill="#FFFFFF"/>` +
            table(t, {
              x: x + 80,
              y: 250,
              rh: 80,
              hh: 76,
              size: 50,
              cols: [
                { w: 380, head: 'Time (minutes)', at: 0 },
                { w: 320, head: 'Orders', at: 0 },
              ],
              rows: d.classes.map(([p, q], r) => [`${p} to ${q}`, d.freq[r]]),
              at: () => 0,
            }),
        );
        s += g(W.fadeIn(t, tShop[i]), a);
      });
      s += HUD.timedPill(t, 960, 800, 'Who is right?', tWho, { tone: 'dark', size: 84, out: tBut });
      s += ink(t, tBut + 0.6, 960, 770, 'Hard to compare', {
        anchor: 'middle',
        j: 1,
        size: 64,
        fill: W.INK2,
        out: tNeed,
      });
      s += ink(t, tNeed, 960, 770, 'We need a picture.', { anchor: 'middle', j: 1, size: 64 });
      s += HUD.timedPill(t, 960, 866, 'Today: a new kind of graph', tToday + 0.4, {
        tone: 'dark',
        size: 62,
      });
      s += Board.kid(t, 'youssef', P('point', 'happy', 20), { x: 170, a: tShop[0], out: tHad });
      s += Board.kid(
        t,
        'eslam',
        by(t, [
          [0, P('point', 'smug', -20)],
          [tBoth, P('armsFolded', 'smug', -20)],
          [tBut, P('think', 'puzzled', -20)],
        ]),
        { x: 1760, a: tShop[1], out: tToday },
      );
      s += Board.kid(t, 'hadeer', H('clipboard', 'determined', 25), { x: 170, a: tHad });
      return s;
    },
  });
})();
