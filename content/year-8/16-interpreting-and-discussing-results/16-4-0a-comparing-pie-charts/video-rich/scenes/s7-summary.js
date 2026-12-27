// Scene 7: the summary with the two pizzas, then the big bus leaves, and Mohamed brings the pizza.
(() => {
  const W = Work;
  const { P, g } = St;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tS = S.said('A pie chart'),
        tP = S.said('To compare proportions'),
        tN = S.said('To compare numbers'),
        tM = S.said('and multiply'),
        tA = S.said('The same angle'),
        tZ = S.said('Think of the'),
        tNext = S.said('Next time'),
        tBus = S.said('The big bus'),
        tMo = S.said('And Mohamed'),
        tBr = S.said('He is bringing');
      let s = Board.board(t);
      const pill = (a, out, x, y, txt, tone, size = 56) =>
        HUD.timedPill(t, x, y, txt, a, { tone, size, out });
      const e = tNext - 0.1;
      s += pill(tS, e, 700, 110, 'a pie chart shows proportions, not numbers', 'dark', 52);
      s += pill(tP, e, 700, 260, 'proportions: compare the sectors', 'brass', 54);
      s += pill(tN, e, 700, 410, 'numbers:  angle ÷ 360', 'green', 56);
      s += pill(tM, e, 700, 540, '× the total', 'green', 56);
      s += pill(tA, e, 700, 700, 'same angle, not always the same number', 'red', 50);
      s += g(
        W.fadeIn(t, tZ) * (1 - W.fadeIn(t, e)),
        Draw.pizza(1520, 230, 90, { cut: 1, pull: 35 }) +
          Draw.pizza(1560, 640, 190, { cut: 1, pull: 50 }),
      );
      // next time: a chart with no total
      s += g(
        W.fadeIn(t, tNext) * (1 - W.fadeIn(t, tBus - 0.1)),
        Pie.chart({ cx: 640, cy: 500, r: 300, angles: D.y8.angles }) +
          HUD.pill(1370, 330, 'Next time', 1, { ...HUD.tones.dark, size: 66 }) +
          HUD.pill(1370, 500, 'total: ?', 1, { ...HUD.tones.red, size: 84 }),
      );
      const go = K.ease.in(K.prog(t, tMo + 0.6, 3.2)) * 500;
      s += g(
        W.fadeIn(t, tBus),
        `<rect x="42" y="26" width="1836" height="700" fill="#EAF2F8"/><rect x="42" y="726" width="1836" height="216" fill="#C9D3DF"/><path d="M 42 850 H 1878" stroke="#FFFFFF" stroke-width="8" stroke-dasharray="60 40"/>` +
          Draw.bus(640 + go * 0.25, 830, 1.5, 6, '#F2B84B', t),
      );
      s += pill(tBus, tMo - 0.1, 960, 150, 'Year 8, to the beach!', 'green', 70);
      s += pill(tMo, tBr - 0.1, 960, 150, 'And Mohamed?', 'dark', 66);
      s += pill(tBr, null, 960, 150, 'He is bringing the pizza!', 'green', 70);
      s += Board.kid(t, 'mohamed', P('present', 'happy', -10), { x: 1600, a: tMo, h: 470, y: 930 });
      s += g(
        W.fadeIn(t, tBr),
        Draw.box(1470, 700, 1.1) + Draw.box(1470, 645, 1.1) + Draw.box(1470, 590, 1.1),
      );
      return s;
    },
  });
})();
