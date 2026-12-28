// Scene 10, summary: the prefix, large units, small units, the letters. Then the three signs, now
// easy to read, and one more sign with five minutes on it.
(() => {
  const W = Work;
  const { P, by } = St;
  Lesson.add({
    id: 's10',
    draw(t, S) {
      const a0 = S.said('The prefix tells'),
        a1 = S.said('Large units go'),
        a2 = S.said('Small units go'),
        a3 = S.said('And always check'),
        a4 = S.said('small or capital'),
        e0 = S.said('Now the three'),
        e1 = S.said('Then Mohamed'),
        e2 = S.said('The museum closes'),
        e3 = S.said('Five minutes?'),
        e4 = S.said('Is that a very');
      const SW = e0 - 0.3;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        s += Circ.rows(
          t,
          110,
          240,
          [
            [a0, 'The prefix: what to multiply by', 72],
            [a1, 'Large:  kilo, mega, giga, tera', 72, W.SKY_D],
            [a2, 'Small:  milli, micro, nano', 72, W.BRASS_D],
            [a3, 'Check the letters', 72],
          ],
          160,
        );
        s +=
          Circ.pill(t, a4, 1160, 700, 'm: milli', 'plain', 64) +
          Circ.pill(t, a4 + 0.7, 1560, 700, 'M: mega', 'red', 64);
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      let g = Un.hall(760);
      const X = [190, 720, 1250],
        pic = [Un.sun(230, 120, 60), Un.hair(215, 115, 84), Un.tank(140, 40, 180, 140)],
        text = ['150 Gm', '80 µm', '3 kL'],
        mean = ['150 × 10^{9} m', '80 × 10^{-6} m', '3000 L'];
      const old = 1 - Circ.p(t, e2);
      if (old > 0) {
        let b = '';
        X.forEach((x, i) => {
          b += Un.sign(x, 150, 460, 420, 1, pic[i], '');
          b += Un.m(t, SW, x + 230, 432, text[i], 72, W.INK, { anchor: 'middle' });
          b += Un.m(t, e0 + 0.6 + i * 0.4, x + 230, 528, mean[i], 50, W.GREEN_D, {
            anchor: 'middle',
          });
        });
        g += `<g opacity="${old.toFixed(3)}">${b}</g>`;
      }
      if (t > e2)
        g += Un.sign(
          560,
          150,
          800,
          420,
          Circ.p(t, e2),
          `<circle cx="400" cy="120" r="84" fill="#F5F7FA" stroke="${Circ.OUT}" stroke-width="7"/><path d="M 400 120 V 64 M 400 120 L 372 76" stroke="${Circ.OUT}" stroke-width="8" stroke-linecap="round"/>${HUD.T(400, 290, 'The museum closes', { size: 64 })}`,
          'in 5 minutes',
          64,
          W.RED_D,
        );
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 948, h: 300, a: SW });
      g += kid('hana', 700, [
        [0, P('thumbsUp', 'happy', 20)],
        [e2, P('stand', 'surprised', 20)],
        [e4, P('stand', 'laughing', 25)],
      ]);
      g += kid('yassir', 960, [
        [0, P('stand', 'happy', 0)],
        [e4, P('stand', 'laughing', 25)],
      ]);
      g += kid('mohamed', 1220, [
        [0, P('stand', 'happy', -20)],
        [e1, P('pointUp', 'surprised', -20)],
        [e3, P('think', 'thinking', -10)],
        [e4, P('shrug', 'smug', -10)],
      ]);
      g += Circ.pill(t, e4, 960, 80, 'minutes, not milli!', 'dark', 52);
      return s + `<g opacity="${k.toFixed(3)}">${g}</g>`;
    },
  });
})();
