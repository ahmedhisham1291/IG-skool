// Scene 1, hook: a present in a prism box to cover with gold paper; one sheet is 1200 cm2. Hussein
// counts 1120, so one sheet; Nadeen turns the box round and there is one more face.
(() => {
  const W = Work;
  const { P, by } = St;
  const { box: Bx, sheet, missed } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tBox = S.said('in a box'),
        tCover = S.said('They want'),
        tSheet = S.said('One sheet of paper'),
        tHus = S.said('Hussein adds'),
        t1120 = S.said('He gets'),
        tEn = S.said('One sheet is enough'),
        tTurn = S.said('Then Nadeen'),
        tFace = S.said('There is another'),
        tHow = S.said('So how much');
      let s = Wrap.room(t, 300) + Wrap.table(300);
      const F = Wrap.frame(120, 800, 28);
      // the box turns: it narrows to a line and opens again, mirrored, with its other end to us
      const u = K.prog(t, tTurn + 0.3, 1.4),
        turned = u > 0.5,
        w = Math.max(0.02, Math.abs(Math.cos(Math.PI * u)));
      let b = Wrap.box(F, Bx, { x: 0, y: 0, u: 1 }, 0, {
        on: (n) => (turned && n === 'front' ? W.fadeIn(t, tFace, 0.4) : 0),
      });
      b += Wrap.ribbon(F, Bx);
      const cx = 520;
      s += `<g transform="translate(${cx},0) scale(${(turned ? -w : w).toFixed(4)},1) translate(${-cx},0)">${b}</g>`;
      s += Wrap.pill(t, tFace + 0.4, 860, 600, 'one more face!', 'red', 54);
      const ks = W.fadeIn(t, tCover, 0.5);
      s += `<g opacity="${ks.toFixed(3)}"><rect x="1330" y="330" width="330" height="250" fill="#E9C25C" stroke="${Wrap.OUT}" stroke-width="5"/><path d="M 1330 520 L 1600 330 M 1400 580 L 1660 400" stroke="#F6DE9A" stroke-width="16"/></g>`;
      s += Wrap.pill(t, tSheet, 1495, 455, `1 sheet: ${sheet} cm²`, 'plain', 56);
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 230, a: 0.2 });
      s += kid('nadeen', 1080, [
        [0, P('stand', 'happy', -20)],
        [tCover, P('present', 'explaining', 20)],
        [tHus, P('stand', 'listening', 30)],
        [tTurn, P('point', 'explaining', -40)],
        [tHow, P('stand', 'thinking', -20)],
      ]);
      s += kid('hussein', 1420, [
        [0, P('stand', 'happy', -20)],
        [tHus, P('think', 'thinking', -20)],
        [tEn, P('thumbsUp', 'smug', -15)],
        [tFace, P('stand', 'surprised', -30)],
        [tHow, P('shrug', 'puzzled', -15)],
      ]);
      const top = (a, text, tone, out, size = 62) =>
        HUD.timedPill(t, 960, 150, text, a, { size, tone, out });
      s += HUD.banner(t, 0.2, 'Surface area of a triangular prism', {
        size: 62,
        y: 160,
        out: tBox + 2.4,
      });
      s += Wrap.pill(t, t1120, 1420, 632, `${missed} cm²`, 'plain', 56);
      s += top(tEn, `${missed} cm² < ${sheet} cm²: one sheet?`, 'brass', tTurn - 0.1);
      s += top(tHow, 'How much paper, really?', 'dark');
      return s;
    },
  });
})();
