// Scene 1, hook: ten past seven and the bus is late again. A new route: Mohamed says it is better,
// Hana says it is not. Nadeen has a log of both: 20 and 25 mornings.
(() => {
  const W = Work;
  const { P, H, by, g } = St;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tAgain = S.said('Again.'),
        tSays = S.said('Mohamed says: it'),
        tNew = S.said('So the driver'),
        tBetter = S.said('Is the new'),
        tYes = S.said('Mohamed says yes'),
        tNo = S.said('Hana says no'),
        tNad = S.said('Nadeen says'),
        tLog = S.said('She has kept'),
        tToday = S.said('Today we find');
      let s = Board.board(t, { label: 'Monday morning' });
      const k1 = 1 - W.fadeIn(t, tNew - 0.2, 0.4);
      if (k1 > 0) {
        let a = `<rect x="41" y="760" width="1838" height="150" fill="#5B6F8C"/><path d="M 60 835 H 1860" stroke="#FFFFFF" stroke-width="8" stroke-dasharray="60 40"/>`;
        a += Draw.stop(330, 760, 1.25) + Draw.clock(960, 230, 1.15, 7, 10);
        a += HUD.timedPill(t, 1330, 230, 'late. Again.', tAgain, { tone: 'red', size: 64 });
        const big = (id, x, pose) => Board.kid(t, id, pose, { x, y: 756, h: 340, a: 0 });
        a += big('hana', 1020, P('armsFolded', 'deadpan', -15));
        a += big('nadeen', 1340, H('clipboard', 'thinking', -20));
        a += big(
          'mohamed',
          680,
          by(t, [
            [0, P('stand', 'tired', 15)],
            [tSays, P('shrug', 'worried', 15)],
          ]),
        );
        a += HUD.bubble(t, tSays + 0.3, 'Always half an hour!', 560, 330, 670, 430, { size: 54 });
        s += g(k1, a);
      }
      const k2 = W.fadeIn(t, tNew, 0.5);
      if (k2 > 0) {
        const go = K.clamp((t - tNew) / 3);
        let a = '';
        [
          [70, 'Old route', W.SKY_D, W.SKY_L, 'M 40 180 V 90 H 230 V 190 H 420 V 60 H 590 V 0'],
          [990, 'New route', W.BRASS_D, W.BRASS_L, 'M 40 180 L 600 0'],
        ].forEach(([x, name, col, pale, path], i) => {
          a += `<rect x="${x}" y="110" width="860" height="470" rx="24" fill="${pale}" stroke="${col}" stroke-width="4"/>`;
          a += HUD.T(x + 40, 190, name, { anchor: 'start', size: 66, fill: col });
          a += g(1 - W.fadeIn(t, tLog), Draw.route(x + 60, 330, path, col));
          a += g(
            W.fadeIn(t, tLog + i * 0.5),
            Draw.notebook(
              x + 430,
              390,
              1.25,
              'Nadeen’s log',
              i ? `${D.route.n} mornings` : `${D.bus.n} mornings`,
              col,
            ),
          );
        });
        a += g(
          1 - W.fadeIn(t, tLog),
          Draw.bus(K.lerp(1090, 1560, go), K.lerp(520, 372, go), 0.42, t * 6),
        );
        a += HUD.timedPill(t, 960, 680, 'Is the new route better?', tBetter, {
          size: 60,
          out: tNad,
        });
        a += HUD.timedPill(t, 330, 800, 'Yes!', tYes, { tone: 'green', size: 64, out: tNad });
        a += HUD.timedPill(t, 1590, 800, 'No!', tNo, { tone: 'red', size: 64, out: tNad });
        a += HUD.timedPill(t, 960, 690, 'Let’s compare them.', tNad + 0.3, { size: 60 });
        a += HUD.timedPill(t, 960, 830, 'Which route is better?', tToday + 0.4, {
          tone: 'dark',
          size: 76,
        });
        s += g(k2, a);
        s += Board.kid(t, 'mohamed', P('point', 'happy', 20), { x: 170, a: tYes, out: tNad });
        s += Board.kid(t, 'hana', P('armsFolded', 'smug', -20), { x: 1760, a: tNo, out: tNad });
        s += Board.kid(t, 'nadeen', H('clipboard', 'happy', 25), { x: 170, a: tNad });
      }
      return s;
    },
  });
})();
