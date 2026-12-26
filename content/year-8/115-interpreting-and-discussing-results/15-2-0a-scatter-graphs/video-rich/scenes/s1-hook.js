// Scene 1, hook: Mahmoud's phone is on 4 percent. A cheap second-hand phone is four years old; the
// seller says the battery lasts all day. Noha asks ten students two questions: age, and hours on
// a full charge. Are the two connected? Draw a scatter graph.
(() => {
  const W = Work;
  const { P, H, by, ink, g } = St;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tAgain = S.said('Again.'),
        tFound = S.said('He has found'),
        tCheap = S.said('and very cheap'),
        tFour = S.said('it is four years'),
        tHow = S.said('How long will'),
        tAll = S.said('The seller says'),
        tAya = S.said('Aya does not'),
        tNoha = S.said('So Noha'),
        tQ1 = S.said('How old is'),
        tQ2 = S.said('And how many hours'),
        tCon = S.said('Are the two'),
        tFind = S.said('To find out'),
        tName = S.said('draw a scatter');
      let s = Board.board(t, { label: 'Break time' });
      const k1 = 1 - W.fadeIn(t, tNoha - 0.2, 0.4);
      if (k1 > 0) {
        let a = Draw.phone(420, 470, 1.15, { level: 0.04, text: '4%' });
        a += HUD.T(420, 900, "Mahmoud's phone", { size: 48, fill: W.INK2 });
        let c = `<rect x="900" y="120" width="880" height="540" rx="28" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="4"/>`;
        c += Draw.phone(1080, 390, 0.76, { level: 1, text: '?', body: '#5B6F8C' });
        c += HUD.T(1240, 230, 'Second-hand', { anchor: 'start', size: 72, fill: W.INK });
        a += g(W.fadeIn(t, tFound), c);
        a += ink(t, tCheap, 1240, 330, 'Very cheap', { j: 1, size: 60, fill: W.GREEN_D });
        a += ink(t, tFour, 1240, 430, '4 years old', { j: 1, size: 60, fill: W.RED_D });
        a += ink(t, tHow, 1240, 530, 'Battery life?', { j: 1, size: 60, fill: W.BRASS_D });
        a += HUD.timedPill(t, 1310, 740, 'Seller: “All day, my friend.”', tAll + 0.6, { size: 54 });
        s += g(k1, a);
      }
      const k2 = W.fadeIn(t, tNoha, 0.5);
      if (k2 > 0) {
        let a = HUD.T(960, 170, 'Noha asks ten students', { size: 72, fill: W.INK });
        [
          [tQ1, 110, 'How old is your phone?', 'age, in years', W.BRASS_D, W.BRASS_L],
          [tQ2, 990, 'How long does it last?', 'hours on a full charge', W.SKY_D, W.SKY_L],
        ].forEach(([at, x, q, u, col, pale]) => {
          a += g(
            W.fadeIn(t, at),
            `<rect x="${x}" y="250" width="820" height="270" rx="26" fill="${pale}" stroke="${col}" stroke-width="4"/>` +
              HUD.T(x + 410, 370, q, { size: 68, fill: W.INK }) +
              HUD.T(x + 410, 460, u, { size: 54, fill: col }),
          );
        });
        a += ink(t, tCon, 960, 640, 'Are they connected?', {
          anchor: 'middle',
          j: 1,
          size: 76,
          fill: W.INK,
        });
        a += HUD.timedPill(t, 960, 790, 'Scatter graph', tName + 0.3, { tone: 'dark', size: 88 });
        s += g(k2, a);
      }
      s += Board.kid(
        t,
        'mahmoud',
        by(t, [
          [0, P('shrug', 'worried', 20)],
          [tAgain, P('stand', 'tired', 20)],
          [tFound, P('point', 'happy', 20)],
        ]),
        {
          x: 760,
          a: 0.3,
          out: tAya - 0.1,
        },
      );
      s += Board.kid(t, 'aya', P('armsFolded', 'deadpan', 20), {
        x: 760,
        a: tAya,
        out: tNoha - 0.2,
      });
      s += Board.kid(
        t,
        'noha',
        by(t, [
          [0, H('clipboard', 'explaining', 25)],
          [tFind, H('pencil', 'happy', 25)],
        ]),
        { x: 170, a: tNoha + 0.2 },
      );
      return s;
    },
  });
})();
