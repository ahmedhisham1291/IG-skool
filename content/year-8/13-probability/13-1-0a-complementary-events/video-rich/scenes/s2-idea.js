// Scene 2, the idea: the whole wheel is 1. Lift the gold slice: what is left is not gold. One of
// the two must happen, and they cannot both happen: complementary events.
(() => {
  const W = Work;
  const { ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tStop = S.said('The arrow must stop'),
        tAll = S.said('So all the'),
        tOne = S.said('The whole wheel is one'),
        tLift = S.said('Now lift out'),
        tThis = S.said('This slice is gold'),
        tLeft = S.said('And what is left'),
        tNames = S.said('Green'),
        tMind = S.said('We'),
        tNot = S.said('All of it is'),
        tBack = S.said('Put the slice back'),
        tTwo = S.said('So there are two'),
        tG = S.said('Gold.', tTwo),
        tNG = S.said('And not gold'),
        tMust = S.said('One of them must'),
        tBoth = S.said('And they cannot'),
        tName = S.said('Two events like');
      const seq = ['Green', 'blue', 'red', 'purple'].map((n) => [
        n.toLowerCase(),
        S.said(n, tNames),
      ]);
      let s = Board.board(t, { label: 'The idea' });
      const lit = seq.filter(([, a], i) => t >= a && (seq[i + 1] ? t < seq[i + 1][1] : t < tMind));
      const notOn = (t > tNot && t < tBack) || (t > tNG && t < tMust);
      s += Wheel.draw({
        x: 520,
        y: 500,
        r: 310,
        w: D.fair,
        size: 44,
        lift: (n) => (n === 'gold' ? Wheel.up(t, tLift, tBack) : 0),
        text: (n) => [n],
        ring: (n) => {
          if (n === 'gold')
            return (t > tThis && t < tLeft) || (t > tG && t < tNG) ? W.BRASS_D : null;
          return (lit[0] && lit[0][0] === n) || notOn ? W.SKY_D : null;
        },
        turn: t > tStop && t < tLift - 0.2 ? 720 * K.ease.out(K.prog(t, tStop, 2.6)) + 200 : null,
        hub:
          t > tOne && t < tLift
            ? ['whole', '1', W.fadeIn(t, tOne)]
            : t > tBack + 0.7
              ? ['whole', '1', W.fadeIn(t, tBack + 0.7)]
              : null,
      });
      s += ink(t, tAll, 1020, 200, 'All the probabilities together', { size: 48, out: tTwo - 0.2 });
      s += ink(t, tOne, 1020, 290, 'whole wheel = 1', { ...J(84, W.GREEN_D), out: tTwo - 0.2 });
      s += ink(t, tThis, 1020, 480, 'lifted off:  gold', { ...J(68, W.BRASS_D), out: tTwo - 0.2 });
      s += ink(t, tLeft, 1020, 590, 'still on the wheel:', { size: 48, out: tTwo - 0.2 });
      s += ink(t, tNot, 1020, 690, 'not gold', { ...J(96, W.SKY_D), out: tTwo - 0.2 });
      // the two events, side by side
      [
        [1000, tG, 'gold', W.BRASS_D, '#FBF4E6'],
        [1420, tNG, 'not gold', W.SKY_D, '#E8F1FA'],
      ].forEach(([x, a, txt, col, bg]) => {
        const k = W.fadeIn(t, a);
        if (k > 0)
          s += `<g opacity="${k.toFixed(3)}"><rect x="${x}" y="150" width="390" height="180" rx="24" fill="${bg}" stroke="${col}" stroke-width="4"/>${HUD.T(x + 195, 265, txt, { size: 76, fill: col })}</g>`;
      });
      s += ink(t, tMust, 1000, 440, '✓  One of them must happen.', J(56));
      s += ink(t, tBoth, 1000, 540, '✓  They cannot both happen.', J(56));
      s += ink(t, tName + 0.6, 1000, 700, 'They are called', { size: 46 });
      s += ink(
        t,
        S.said('complementary events'),
        1000,
        800,
        'complementary events',
        J(80, W.GREEN_D),
      );
      return s;
    },
  });
})();
