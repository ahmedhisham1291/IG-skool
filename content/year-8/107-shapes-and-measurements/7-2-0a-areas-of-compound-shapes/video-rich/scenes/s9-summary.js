// Scene 9, summary: divide, missing lengths, areas, add or subtract, estimate. Then the robot walks,
// turns round, and its back is still brown.
(() => {
  const W = Work;
  const { P, by } = St;
  Lesson.add({
    id: 's9',
    draw(t, S) {
      const a0 = S.said('Divide the'),
        a1 = S.said('Find the missing'),
        a2 = S.said('Work out each'),
        a3 = S.said('Then add'),
        a4 = S.said('or subtract'),
        a5 = S.said('And make'),
        e0 = S.said('The robot is ready'),
        e1 = S.said('Mahmoud presses'),
        e2 = S.said('The robot walks'),
        e3 = S.said('more foil'),
        e4 = S.said('Its back');
      const SW = e0 - 0.3;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        s += Circ.rows(
          t,
          110,
          210,
          [
            [a0, '1.  divide into simple shapes', 68],
            [a1, '2.  find the missing lengths', 68],
            [a2, '3.  work out each area', 68],
            [a3, '4.  add the parts', 68, W.SKY_D],
            [a5, '5.  check with an estimate', 68, W.BRASS_D],
          ],
          150,
        );
        s += Circ.math(t, a4, 640, 660, 'or subtract the hole', 68, W.RED_D);
        s += `<g opacity="${W.fadeIn(t, a0, 0.4).toFixed(3)}">${Bot.robot(1520, 880, 6, {})}</g>`;
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      let g = Bot.hall(780);
      const go = K.ease.io(K.prog(t, e2, 2));
      const x = 960 + 180 * go,
        moving = t > e2 && t < e2 + 2;
      const back = t > e4;
      g += Bot.robot(x, 935, 6.1, {
        fill: back ? Bot.CARD : Bot.FOIL,
        back,
        step: moving ? (t - e2) * 9 : 0,
      });
      g += HUD.bubble(t, e3, 'More foil, please!', 1530, 190, x + 90, 330, { size: 56 });
      g += Circ.pill(t, e0 + 0.2, 500, 150, 'It shines!', 'dark', 62, e2 - 0.2);
      const kid = (id, kx, list) => Board.kid(t, id, by(t, list), { x: kx, y: 942, h: 280, a: SW });
      g += kid('mahmoud', 660, [
        [0, P('stand', 'proud', 20)],
        [e1, P('point', 'excited', 40)],
        [e2, P('celebrate', 'excited', 20)],
        [e4, P('stand', 'surprised', 30)],
      ]);
      g += kid('aya', 460, [
        [0, P('stand', 'happy', 25)],
        [e2, P('cheer', 'excited', 20)],
        [e4, P('oops', 'laughing', 25)],
      ]);
      g += kid('eslam', 270, [
        [0, P('stand', 'happy', 25)],
        [e4, P('shrug', 'laughing', 25)],
      ]);
      return s + `<g opacity="${k.toFixed(3)}">${g}</g>`;
    },
  });
})();
