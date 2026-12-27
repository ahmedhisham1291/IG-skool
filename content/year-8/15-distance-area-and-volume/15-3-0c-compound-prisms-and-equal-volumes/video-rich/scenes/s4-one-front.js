// Scene 4, the second way: the front is the cross-section, 48 + 15 = 63 cm2, times the length once.
(() => {
  const W = Work;
  const { carton: C } = D;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tLook = S.said('Look at the front'),
        tCross = S.said('so it is the cross-section'),
        tRT = S.said('It is a rectangle'),
        a1 = S.said('The rectangle is six'),
        a2 = S.said('That is forty-eight'),
        a3 = S.said('The triangle is'),
        a4 = S.said('Together'),
        b1 = S.said('Now multiply'),
        b2 = S.said('Sixty-three times'),
        b3 = S.said('The same answer'),
        c1 = S.said('So which way'),
        c2 = S.said('If both parts'),
        c3 = S.said('add the areas'),
        c4 = S.said('Then you');
      let s = Board.board(t, { label: 'The second way' });
      s += `<path d="M 1010 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const F = Wrap.frame(150, 850, 46);
      // the front comes forward out of the solid
      const u = K.ease.io(K.prog(t, tLook + 0.6, 1));
      s += Carton.solid(F, C);
      const G = Wrap.frame(150 + 440 * u, 850, 46);
      const op = W.fadeIn(t, tLook, 0.3);
      if (op > 0) {
        const r = Wrap.rect(C.w, C.h).map((q) => G.P(...q)),
          tr = [
            [0, C.h],
            [C.w, C.h],
            [C.w / 2, C.h + C.r],
          ].map((q) => G.P(...q));
        const lit = (a, b) => Carton.p(t, a, b);
        s += `<g opacity="${op.toFixed(3)}">${Wrap.face(r, Carton.BODY.front)}${Wrap.face(tr, Carton.ROOF.front)}</g>`;
        s +=
          Wrap.face(r, '#FFE08A', { fo: 0.8 * lit(a1, a3), sw: 7 }) +
          Wrap.face(tr, '#FFE08A', { fo: 0.8 * lit(a3, a4), sw: 7 });
      }
      const lab = (at, q, dx, dy, text, tone = 'plain', out) =>
        Wrap.label(t, at, G, q, dx, dy, text, tone, 48, out);
      s +=
        lab(a1, [C.w / 2, 0], 0, 34, `${C.w} cm`) +
        lab(a1 + 0.6, [C.w, C.h * 0.3], 30, 0, `${C.h} cm`);
      s +=
        lab(a2 + 0.6, [C.w / 2, C.h / 2], 0, 0, `${C.rect} cm²`, 'brass') +
        lab(a3 + 0.8, [C.w / 2, C.h + 1.5], 0, 0, `${C.tri} cm²`, 'sky');
      s += Wrap.label(
        t,
        b1 + 0.6,
        F,
        [C.w / 2, C.h + C.r, C.l / 2],
        -40,
        -34,
        `${C.l} cm`,
        'plain',
        48,
      );
      s += Carton.rows(
        t,
        1060,
        160,
        [
          [tCross, 'the cross-section', 72, W.RED_D],
          [tRT, 'a rectangle and a triangle', 56, W.INK2],
          [a1, `${C.w} × ${C.h} = ${C.rect} cm²`, 62],
          [a4, `${C.rect} + ${C.tri} = ${C.front} cm²`, 62],
          [b2, `${C.front} × ${C.l} = ${C.total} cm³  ✓`, 74, W.GREEN_D],
          [c2, 'The same length?', 60, W.INK2],
          [c3, '1.  add the areas', 60, W.INK],
          [c4, '2.  multiply only once', 60, W.INK],
        ],
        100,
      );
      void b3;
      void c1;
      return s;
    },
  });
})();
