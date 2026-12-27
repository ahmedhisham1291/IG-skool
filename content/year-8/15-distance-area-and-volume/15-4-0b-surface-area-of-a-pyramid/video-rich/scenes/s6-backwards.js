// Scene 6, backwards: base side 8 cm, surface area 208 cm2: 208 - 64 = 144, / 4 = 36, so h = 9 cm.
(() => {
  const W = Work;
  const { back: B } = D;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a0 = S.said('A square-based'),
        a1 = S.said('Its surface area'),
        a2 = S.said('How high'),
        b0 = S.said('First, take'),
        b1 = S.said('Eight times eight'),
        b2 = S.said('Two hundred and eight take'),
        b3 = S.said('That is four'),
        b4 = S.said('So one triangle'),
        c0 = S.said('A half, times eight'),
        c1 = S.said('Half of eight'),
        c2 = S.said('Four times h'),
        c3 = S.said('So h is');
      let s = Board.board(t, { label: 'Backwards' });
      s += `<path d="M 1010 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const F = Wrap.frame(170, 800, 60);
      const on = (n) => (n === 'B' ? Math.max(Pyr.p(t, a2, b0), Pyr.p(t, b4)) : 0);
      s += Pyr.solid(F, B, { op: W.fadeIn(t, a0, 0.4), on });
      const c = B.b / 2;
      s += Wrap.seg(t, a2, F, [c, 0, 0], [c, B.up, c], { col: '#1C6FB7', sw: 10, dash: '18 14' });
      s += Wrap.right(t, a2 + 0.4, F, c, 0, { size: 30 });
      s += Wrap.label(t, a0 + 1.6, F, [c, 0], -110, 44, `${B.b} cm`, 'plain', 56);
      s +=
        Wrap.label(t, a2 + 0.4, F, [c, B.up * 0.5, c / 2], -150, -20, 'h = ?', 'sky', 58, c3) +
        Wrap.label(t, c3, F, [c, B.up * 0.5, c / 2], -160, -20, `h = ${B.f} cm`, 'green', 58);
      s += Wrap.pill(t, a1 + 1, 520, 150, `surface area ${B.total} cm²`, 'brass', 58);
      s += Pyr.rows(
        t,
        1060,
        160,
        [
          [b0, 'take away the base', 56, W.INK2],
          [b1, `${B.b} × ${B.b} = ${B.A}`, 66],
          [b2, `${B.total} − ${B.A} = ${B.four}`, 66],
          [b3, `${B.four} ÷ 4 = ${B.B}   one triangle`, 60],
          [c0, `½ × ${B.b} × h = ${B.B}`, 66],
          [c1, `${B.b / 2} × h = ${B.B}`, 66],
          [c3, `h = ${B.f} cm`, 100, W.GREEN_D],
        ],
        112,
      );
      void b4;
      void c2;
      return s;
    },
  });
})();
