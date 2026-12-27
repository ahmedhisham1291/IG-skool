// Scene 7, summary: two lines and a key, compare at the same time, estimate between, the highest one
// we measured, a trend helps but does not promise. The shop is ready, and there is juice in the bag.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const G = Graphs.drinks,
    C = Graphs.COL;
  const J = D.juice.map((v, i) => [i + 1, v]),
    H2 = D.choc.map((v, i) => [i + 1, v]);
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const t2 = S.said('You can put'),
        tK = S.said('Always add'),
        tC = S.said('To compare'),
        tM = S.said('Where the lines'),
        tE = S.said('Between two'),
        tH = S.said('The highest point'),
        tT = S.said('And a trend'),
        tBut = S.said('but it cannot'),
        tShop = S.said('The shop is'),
        tAny = S.said('Would anybody'),
        tBag = S.said('There is still');
      let s = Board.board(t);
      let a = '';
      a += g(
        W.fadeIn(t, tC) * (1 - W.fadeIn(t, tM - 0.1)),
        `<rect x="${G.X(2) - 50}" y="${G.y - G.h}" width="100" height="${G.h + 70}" rx="20" fill="#FBF4E6" stroke="${W.BRASS}" stroke-width="5"/>`,
      );
      a += Graphs.axes(G);
      a += Graphs.series(t, G, J, { col: C.juice }) + Graphs.series(t, G, H2, { col: C.choc });
      a += g(
        W.fadeIn(t, tM) * (1 - W.fadeIn(t, tE - 0.1)),
        `<circle cx="${G.X(4)}" cy="${G.Y(30)}" r="46" fill="none" stroke="${W.GREEN_D}" stroke-width="9"/>`,
      );
      a += g(
        W.fadeIn(t, tE) * (1 - W.fadeIn(t, tH - 0.1)),
        `<path d="M ${G.X(4.5)} ${G.y} V ${G.Y(34)} H ${G.x}" fill="none" stroke="${W.GREEN_D}" stroke-width="7" stroke-dasharray="16 11"/>`,
      );
      a += g(
        W.fadeIn(t, tH) * (1 - W.fadeIn(t, tT - 0.1)),
        `<circle cx="${G.X(1)}" cy="${G.Y(50)}" r="40" fill="none" stroke="${W.RED_D}" stroke-width="8"/>`,
      );
      a += g(
        W.fadeIn(t, tT),
        Graphs.arrow(K.ease.io(K.prog(t, tT, 1)), G.X(4.4), G.Y(24), G.X(6), G.Y(11), C.juice),
      );
      a +=
        Graphs.key(W.fadeIn(t, tK), 330, 90, C.juice, 'Juice') +
        Graphs.key(W.fadeIn(t, tK), 640, 90, C.choc, 'Hot chocolate');
      const line = (at, y, txt, tone, size = 46) =>
        HUD.timedPill(t, 1600, y, txt, at, { tone, size });
      a += line(t2, 130, 'two lines, one graph', 'dark', 48);
      a += line(tK, 240, 'always a key', 'brass');
      a += line(tC, 350, 'compare: the same time', 'sky', 42);
      a += line(tM, 460, 'they meet: equal', 'green');
      a += line(tE, 570, 'between: say “about”', 'green', 44);
      a += line(tH, 680, 'highest we measured', 'red', 44);
      a += line(tT, 790, 'a trend helps you decide', 'brass', 40);
      a += line(tBut, 890, 'but it cannot promise', 'red', 42);
      s += g(1 - W.fadeIn(t, tShop - 0.2), a);
      let b = '';
      for (let i = 0; i < 9; i++)
        b += `<path d="M ${120 + i * 120} 60 h 120 l -8 110 q -52 40 -104 0 Z" fill="${i % 2 ? '#FFFFFF' : '#C8504F'}" stroke="#0A1A30" stroke-width="5" stroke-linejoin="round"/>`;
      b += HUD.T(660, 250, 'Ready for winter', { size: 70 }) + Draw.table(160, 600);
      [320, 640].forEach((x, i) => {
        b += Draw.cup(x, 570, 1.1, t + i);
      });
      for (let i = 0; i < 12; i++)
        b += Draw.packet(260 + (i % 6) * 95, 895 - Math.floor(i / 6) * 100, 0.95);
      const j = K.pop(t, tBag, 0.5);
      if (j > 0)
        b +=
          Draw.juice(1090, 790 + 60 * (1 - j), 1.2, -8) +
          Draw.juice(1180, 790 + 60 * (1 - j), 1.2, 8);
      b += Draw.bag(1130, 900, 1.1);
      b += HUD.timedPill(t, 1480, 330, 'Some juice?', tAny, { tone: 'sky', size: 72 });
      s += g(W.fadeIn(t, tShop), b);
      ['aya', 'mahmoud', 'noha'].forEach((id, i) => {
        s += Board.kid(
          t,
          id,
          by(t, [
            [0, P('stand', 'happy', -10)],
            [tAny, P('stand', i ? 'surprised' : 'happy', -10)],
          ]),
          {
            x: 1400 + i * 190,
            a: tShop,
            h: 340,
            y: 930,
          },
        );
      });
      return s;
    },
  });
})();
