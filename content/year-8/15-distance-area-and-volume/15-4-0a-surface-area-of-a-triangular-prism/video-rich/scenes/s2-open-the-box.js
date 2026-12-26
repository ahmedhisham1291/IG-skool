// Scene 2, the idea: the surface area is all the faces together, and some of them hide. A cuboid opens
// into its net, as last year; the present opens the same way: three rectangles and two triangles.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Wrap;
  const { box: Bx, cereal: Ce } = D;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tSA = S.said('The area of all'),
        tName = S.said('is called the surface'),
        tHide = S.said('But some faces'),
        tSee = S.said('How can we'),
        tCub = S.said('Do you remember'),
        tCut = S.said('We cut along'),
        tNet = S.said('This flat shape'),
        tNo = S.said('Nothing can'),
        tSame = S.said('Now do the same'),
        tBot = S.said('The bottom stays'),
        tDown = S.said('The two sloping'),
        tOut = S.said('And the two ends'),
        tCount = S.said('Count the faces'),
        r1 = S.said('One, two, three rectangles'),
        r2 = S.said('two', r1),
        r3 = S.said('three', r2),
        d1 = S.said('One, two triangles'),
        d2 = S.said('two', d1),
        t5 = S.said('Five faces');
      let s = Wrap.table();
      const F = Wrap.frame(150, 800, 27),
        N = { x: 345, y: 600, u: 15.6 };
      const kc = W.fadeIn(t, tCub, 0.4) * (1 - W.fadeIn(t, tSame, 0.4));
      const kp = 1 - W.fadeIn(t, tCub, 0.4) + W.fadeIn(t, tSame, 0.4);
      if (kp > 0) {
        // the hidden faces glow through when the voice names them, then the box opens in two moves
        const k = K.ease.io(K.prog(t, tDown, tOut - tDown + 1.4));
        const glow = W.fadeIn(t, tHide) * (1 - W.fadeIn(t, tCub, 0.3));
        const on = (n) => {
          const p = (a, z) => W.fadeIn(t, a, 0.2) * (1 - W.fadeIn(t, z, 0.3));
          return n === 'base'
            ? Math.max(p(tBot, tDown), p(r1, t5))
            : n === 'left'
              ? p(r2, t5)
              : n === 'right'
                ? p(r3, t5)
                : n === 'front'
                  ? p(d1, t5)
                  : p(d2, t5);
        };
        let g = Wrap.box(F, Bx, N, k, { on });
        if (glow > 0) {
          const P = Wrap.faces(F, Bx, N, 0);
          for (const n of ['back', 'base', 'left'])
            g += `<g opacity="${(0.75 * glow).toFixed(3)}">${Wrap.face(P[n], '#FFE08A', { fo: 0.28, stroke: '#C23B3B', dash: '18 12', sw: 7 })}</g>`;
        }
        const P1 = Wrap.faces(F, Bx, N, 1);
        const put = (at, n, text) => {
          const [x, y] = Wrap.mid(P1, n);
          return Wrap.pill(t, at, x, y, text, 'plain', 64);
        };
        g +=
          put(r1, 'base', '1') +
          put(r2, 'left', '2') +
          put(r3, 'right', '3') +
          put(d1, 'front', '1') +
          put(d2, 'back', '2');
        s += `<g opacity="${Math.min(1, kp).toFixed(3)}">${g}</g>`;
      }
      if (kc > 0) {
        const G = Wrap.frame(330, 790, 46),
          M = { x: 385, y: 540, u: 24 };
        const k = K.ease.io(K.prog(t, tCut + 0.8, 2.2));
        s += `<g opacity="${kc.toFixed(3)}">${Wrap.cuboid(G, Ce, M, k, ['#F0B46A', '#EE8F6B', '#F6CF86'])}</g>`;
      }
      s += Wrap.card(1, 1110, 30, 770, 890);
      const L = (at, y, text, size, col = W.INK, out) =>
        ink(t, at, 1156, y, text, { ...J(size, col), out });
      const o1 = tCub - 0.2,
        o2 = tSame - 0.2;
      s +=
        L(0.4, 150, 'The paper covers', 64, W.INK2, o1) +
        L(0.4, 230, 'every face.', 64, W.INK2, o1);
      s +=
        L(tName, 380, 'surface area', 108, W.RED_D, o1) +
        L(tSA + 0.5, 470, 'all the faces together', 62, W.INK2, o1);
      s +=
        L(tHide, 640, 'Some faces hide:', 62, W.INK, o1) +
        L(tHide + 1.4, 720, 'at the back, underneath', 58, W.INK2, o1);
      s += L(tSee, 860, 'How can we see them all?', 60, W.SKY_D, o1);
      s +=
        L(tCub, 150, 'A cuboid', 72, W.INK2, o2) +
        L(tCut, 260, 'cut along some edges', 60, W.INK, o2) +
        L(tCut + 1.4, 340, 'open it out flat', 60, W.INK, o2);
      s +=
        L(tNet + 0.6, 520, 'the net', 120, W.SKY_D, o2) +
        L(tNet + 1.1, 610, 'a solid, opened out flat', 58, W.INK2, o2);
      s += L(tNo, 780, 'Nothing can hide.', 72, W.GREEN_D, o2);
      s += L(tSame, 150, 'The present: the same', 66, W.INK2);
      s +=
        L(tBot, 270, 'the bottom: stays', 58) +
        L(tDown, 350, '2 sloping sides: down', 58) +
        L(tOut, 430, '2 ends: out', 58);
      s +=
        L(r1, 590, '3 rectangles', 78, W.BRASS_D) +
        L(d1, 690, '2 triangles', 78, W.SKY_D) +
        L(t5, 840, '5 faces', 120, W.RED_D);
      s +=
        t > tCount
          ? `<path d="M 1156 490 H 1834" stroke="${W.LINE}" stroke-width="4" opacity="${W.fadeIn(t, tCount).toFixed(3)}"/>`
          : '';
      return s;
    },
  });
})();
