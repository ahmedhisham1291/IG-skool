// Scene 8, summary and payoff: the idea sentence, across / up / join, two lines on one graph, the
// memory line (pin the middle, pull the string tight); then the food takes 41 minutes, inside
// Turbo's last class (6 orders): usually is not always. Next: an old phone's battery.
(() => {
  const W = Work;
  const B = Boxes;
  const { P, H, by, ink, g } = St;
  const T = D.turbo,
    M = D.mega;
  const G = Plot({
    x: 1050,
    y: 800,
    w: 770,
    h: 640,
    xs: [0, 50, 10],
    ys: [0, 20, 2],
    xTitle: 'Time (minutes)',
    yTitle: 'Frequency (orders)',
  });
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const tIs = S.said('A frequency polygon'),
        tAc = S.said('Across'),
        tUp = S.said('Up, use'),
        tJoin = S.said('Join with'),
        tTwo = S.said('Two lines on'),
        tRem = S.said('And remember'),
        tPin = S.said('pin the middle'),
        tPull = S.said('pull the string'),
        tSo = S.said('So they order'),
        tFood = S.said('The food takes'),
        t41 = S.said('forty-one'),
        tEs = S.said('Eslam looks'),
        tHad = S.said('Hadeer says'),
        tUs = S.said('usually does'),
        tNext = S.said('Next time'),
        tFind = S.said('We find out');
      let s = Board.board(t, {
        label: t < tSo ? 'Summary' : t < tNext ? 'Thursday night' : 'Next time',
      });
      const k0 = 1 - W.fadeIn(t, tNext - 0.1, 0.4);
      const kL = 1 - W.fadeIn(t, tSo - 0.1, 0.4);
      const L = (at, y, txt, o = {}) => ink(t, at, 90, y, txt, { j: 1, size: 54, ...o });
      s += g(
        kL,
        L(tIs, 180, 'A line graph: how many values', { size: 56 }) +
          L(tIs + 1, 248, 'are in each class.', { size: 56 }) +
          L(tAc, 370, 'Across →  the midpoint', { fill: W.BRASS_D }) +
          L(tUp, 446, 'Up ↑  the frequency', { fill: W.SKY_D }) +
          L(tJoin, 522, 'Join: straight lines', { fill: W.INK }) +
          B.key(90, 628, [
            [W.fadeIn(t, tTwo) * (1 - W.fadeIn(t, tRem)), T.name, W.SKY_D],
            [W.fadeIn(t, tTwo + 0.3) * (1 - W.fadeIn(t, tRem)), M.name, W.BRASS_D],
          ]) +
          HUD.timedPill(t, 640, 800, 'Pin the middle,', tPin, { tone: 'dark', size: 60 }) +
          HUD.timedPill(t, 640, 896, 'pull the string tight.', tPull, { tone: 'dark', size: 60 }),
      );
      if (k0 > 0) {
        let a = G.band(40, 50, W.fadeIn(t, tUs)) + G.axes();
        const box = W.fadeIn(t, tRem) * (1 - W.fadeIn(t, tSo));
        a += g(
          box,
          B.stacks(G, T, (i) => T.freq[i], B.TURBO),
        );
        a += g(
          W.fadeIn(t, tTwo) * (1 - W.fadeIn(t, tRem)),
          B.string(G, M.points, K.prog(t, tTwo, 1.4), { col: W.BRASS_D }) +
            M.points.map(([m, v]) => B.pin(G, m, v, 1, { col: W.BRASS_D })).join(''),
        );
        const sag = W.fadeIn(t, tRem, 0.5) * (1 - K.ease.io(K.prog(t, tPull, 0.7)));
        a += B.string(G, T.points, K.prog(t, tJoin, 1.2), { bend: 60 * sag });
        T.points.forEach(
          ([m, v], i) => (a += B.pin(G, m, v, K.pop(t, tAc + i * 0.3), { needle: box })),
        );
        a += HUD.timedPill(t, G.X(45) - 10, G.Y(6) - 70, `${T.freq[3]} orders`, tUs, {
          tone: 'brass',
          size: 46,
        });
        s += g(k0, a);
      }
      const kP = W.fadeIn(t, tSo) * k0;
      if (kP > 0) {
        let a = HUD.timedPill(t, 480, 170, 'Order from Turbo Grill', tSo, {
          tone: 'sky',
          size: 60,
        });
        a += g(W.fadeIn(t, tFood), Draw.bag(480, 640, 1.7));
        a += HUD.timedPill(t, 480, 720, `${D.arrived} minutes!`, t41, { tone: 'red', size: 76 });
        a += HUD.timedPill(t, 560, 850, '“Usually” is not “always”.', tUs, {
          tone: 'dark',
          size: 56,
        });
        a += Board.kid(t, 'eslam', P('armsFolded', 'deadpan', 25), { x: 160, a: tEs, out: tHad });
        a += Board.kid(t, 'youssef', P('shrug', 'oops', -25), { x: 830, a: tEs + 0.3, out: tHad });
        a += Board.kid(t, 'hadeer', P('point', 'smug', 25), { x: 130, a: tHad });
        s += g(kP, a);
      }
      const kN = W.fadeIn(t, tNext);
      if (kN > 0) {
        let a = Draw.phone(480, 480, 1.7);
        a +=
          HUD.T(1240, 360, 'Old phone,', { size: 90 }) +
          HUD.T(1240, 470, 'weaker battery?', { size: 90 });
        a += HUD.timedPill(t, 1240, 640, 'A new graph', tFind + 0.4, { tone: 'dark', size: 76 });
        s += g(kN, a);
      }
      return s;
    },
  });
})();
