// Scene 1, hook: Rehab's present, a box to cover with gold paper; one sheet is 1200 cm2. Hussein turns
// the box and counts four faces, 1120 cm2. Nadeen finds the fifth, the end at the back.
(() => {
  const { P, by } = St;
  const { box: Bx, sheet, missed } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tCover = S.said('They want'),
        tSheet = S.said('They have one'),
        t1200 = S.said('It is one thousand'),
        tHus = S.said('Hussein turns'),
        c1 = S.said('One, two, three, four'),
        c2 = S.said('two', c1),
        c3 = S.said('three', c2),
        c4 = S.said('four', c3),
        t1120 = S.said('and gets one thousand'),
        tEn = S.said('One sheet is enough'),
        tNad = S.said('But Nadeen'),
        tEnd = S.said('It is the end'),
        tHow = S.said('So how much'),
        tDay = S.said('Today we');
      let s = Wrap.room(t, 300) + Wrap.table(300);
      const F = Wrap.frame(120, 800, 28),
        cx = 520;
      // it narrows to a line and opens again, mirrored: a turn. Once for Hussein, once for Nadeen.
      const u = K.prog(t, c2 + 0.25, c3 - c2) + K.prog(t, tNad + 0.4, 1.2);
      const w = Math.cos(Math.PI * u),
        sx = Math.abs(w) < 0.02 ? 0.02 : w;
      const back = u > 1.5;
      let b = Wrap.box(F, Bx, { x: 0, y: 0, u: 1 }, 0, {
        on: (n) => (back && n === 'front' ? Work.fadeIn(t, tEnd, 0.4) : 0),
      });
      b += Wrap.ribbon(F, Bx);
      s += `<g transform="translate(${cx},0) scale(${sx.toFixed(4)},1) translate(${-cx},0)">${b}</g>`;
      const flip = (x) => 2 * cx - x;
      const num = (at, x, y, n, out, tone = 'plain') => Wrap.pill(t, at, x, y, n, tone, 60, out);
      const [fx, fy] = F.P(8, 5),
        [rx, ry] = F.P(12, 7.5, 10);
      s += num(c1, fx, fy, '1', c2 + 0.3) + num(c2, rx, ry, '2', c2 + 0.35);
      s +=
        num(c3, flip(rx), ry, '3', tNad + 0.3) +
        num(c4, flip(fx), 838, '4: underneath', tNad + 0.3);
      s += num(tEnd, fx + 40, fy - 10, '5: the end at the back', tDay + 60, 'red');
      const ks = Work.fadeIn(t, tCover, 0.5);
      s += `<g opacity="${ks.toFixed(3)}"><rect x="1330" y="330" width="330" height="250" fill="#E9C25C" stroke="${Wrap.OUT}" stroke-width="5"/><path d="M 1330 520 L 1600 330 M 1400 580 L 1660 400" stroke="#F6DE9A" stroke-width="16"/></g>`;
      s +=
        Wrap.pill(t, tSheet, 1495, 330, '1 sheet', 'plain', 52) +
        Wrap.pill(t, t1200, 1495, 455, `${sheet} cm²`, 'plain', 60);
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 230, a: 0.2 });
      s += kid('nadeen', 1130, [
        [0, P('stand', 'happy', -20)],
        [tCover, P('present', 'explaining', 20)],
        [tHus, P('stand', 'listening', 30)],
        [tNad, P('point', 'explaining', -40)],
        [tHow, P('think', 'thinking', -20)],
      ]);
      s += kid('hussein', 1500, [
        [0, P('stand', 'happy', -20)],
        [tHus, P('point', 'explaining', -30)],
        [t1120, P('think', 'thinking', -20)],
        [tEn, P('thumbsUp', 'smug', -15)],
        [tNad, P('stand', 'surprised', -30)],
        [tHow, P('shrug', 'puzzled', -15)],
      ]);
      const top = (at, text, tone, out, size = 62) =>
        HUD.timedPill(t, 960, 150, text, at, { size, tone, out });
      s += HUD.banner(t, 0.2, "Rehab's present", { size: 66, y: 160, out: tSheet - 0.2 });
      s += top(t1120, `4 faces: ${missed} cm²`, 'plain', tEn - 0.1);
      s += top(tEn, `${missed} cm² < ${sheet} cm²: one sheet?`, 'brass', tNad - 0.1);
      s += top(tHow, 'How much paper, really?', 'dark');
      return s;
    },
  });
})();
