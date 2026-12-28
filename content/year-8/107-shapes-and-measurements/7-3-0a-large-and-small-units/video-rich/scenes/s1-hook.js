// Scene 1, hook: three signs in a science museum, with units that look strange: Gm, µm, kL.
(() => {
  const { P, by } = St;
  const W = Work;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const a = [S.said('The Sun is'), S.said('A human hair'), S.said('And this water')],
        w = [S.said('gigametres'), S.said('micrometres'), S.said('kilolitres')],
        q = [S.said('Giga?'), S.said('Micro?'), S.said('Kilo?')],
        n = S.said('Hana has never'),
        y0 = S.said('But Yassir'),
        y1 = S.said('Kilo! Like'),
        y2 = S.said('Like in kilometre'),
        y3 = S.said('and in kilogram'),
        e0 = S.said('So maybe');
      let s = Un.hall(760);
      const X = [190, 720, 1250],
        pic = [Un.sun(230, 150, 76), Un.hair(215, 145, 108), Un.tank(130, 55, 200, 170)];
      const text = ['150 gigametres', '80 micrometres', '3 kilolitres'];
      X.forEach((x, i) => {
        s += Un.sign(x, 190, 460, 380, Circ.p(t, a[i]), pic[i], '', 54);
        s += Circ.math(t, w[i] - 0.9, x + 230, 532, text[i], 54, W.INK, { anchor: 'middle' });
        const hot = Circ.p(t, q[i], [q[1], q[2], y0][i]);
        if (hot > 0)
          s += `<rect x="${x - 14}" y="176" width="488" height="408" rx="28" fill="none" stroke="#B23434" stroke-width="10" opacity="${hot.toFixed(3)}"/>`;
      });
      s += HUD.banner(t, 0.2, 'At the science museum', {
        x: 960,
        y: 104,
        size: 60,
        out: q[0] - 0.2,
      });
      s += Circ.pill(t, q[0], 420, 100, 'giga?', 'red', 58, y0);
      s += Circ.pill(t, q[1], 950, 100, 'micro?', 'red', 58, y0);
      s += Circ.pill(t, q[2], 1480, 100, 'kilo?', 'red', 58, y0);
      s += Circ.pill(t, y1, 960, 100, 'kilo!', 'green', 64, y2);
      s += Circ.pill(t, y2, 780, 100, 'kilometre', 'green', 58, e0);
      s += Circ.pill(t, y3, 1140, 100, 'kilogram', 'green', 58, e0);
      s += Circ.pill(t, e0, 960, 100, 'Do the other words work like kilo?', 'dark', 56);
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 948, h: 300, a: 0.2 });
      s += kid('hana', 760, [
        [0, P('stand', 'happy', 20)],
        [q[0], P('think', 'thinking', 15)],
        [n, P('shrug', 'surprised', 10)],
        [y0, P('stand', 'listening', 25)],
      ]);
      s += kid('yassir', 960, [
        [0, P('stand', 'happy', -10)],
        [q[0], P('stand', 'thinking', -10)],
        [y0, P('pointUp', 'excited', 0)],
        [e0, P('present', 'happy', -20)],
      ]);
      s += kid('mohamed', 1160, [
        [0, P('stand', 'happy', -20)],
        [q[0], P('stand', 'thinking', -20)],
        [y0, P('stand', 'listening', -25)],
      ]);
      return s;
    },
  });
})();
