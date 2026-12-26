// Scene 2, the idea: the box opens out into its net; two triangles and three rectangles, five faces;
// the surface area is all of them; each rectangle is one side of the triangle by the length.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Wrap;
  const { box: Bx } = D;
  const N = { x: 340, y: 640, u: 16.3 };
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tOpen = S.said('Open the box'),
        tNet = S.said('This flat shape'),
        tTwo = S.said('Two triangles'),
        tThree = S.said('And three rectangles'),
        tFive = S.said('That is five'),
        tSA = S.said('The surface area is'),
        tLook = S.said('Look at a rectangle'),
        tLen = S.said('Its length is'),
        tWid = S.said('Its width is'),
        tSo = S.said('So a triangle');
      const F = Wrap.frame(110, 790, 27);
      const k = K.ease.io(K.prog(t, tOpen + 0.2, tNet - tOpen));
      let s = Wrap.table();
      const pulse = (a, b) => W.fadeIn(t, a, 0.3) * (1 - W.fadeIn(t, b, 0.3));
      const on = (n) =>
        ['front', 'back'].includes(n)
          ? pulse(tTwo, tThree)
          : Math.max(pulse(tThree, tFive), n === 'right' ? pulse(tLook, tSo) : 0, pulse(tSo, 1e3));
      s += Wrap.box(F, Bx, N, k, { on });
      const P = Wrap.faces(F, Bx, N, 1);
      const at = (n, a, text, size = 60, out) => {
        const [x, y] = Wrap.mid(P, n);
        return HUD.timedPill(t, x, y, text, a, { size, out });
      };
      const out = tLook - 0.2;
      // the count, face by face
      s += at('front', tTwo, '1', 66, out) + at('back', tTwo + 0.5, '2', 66, out);
      s += at('left', tThree, '3', 66, out) + at('base', tThree + 0.5, '4', 66, out);
      s += at('right', tThree + 1, '5', 66, out);
      // a rectangle: the length of the box by one side of the triangle
      const R = P.right,
        line = (a, p, q, col) => {
          const u = K.ease.io(K.prog(t, a, 0.6));
          return u <= 0
            ? ''
            : `<path d="M ${p[0]} ${p[1]} L ${p[0] + (q[0] - p[0]) * u} ${p[1] + (q[1] - p[1]) * u}" stroke="${col}" stroke-width="14" stroke-linecap="round"/>`;
        };
      s += line(tLen, R[1], R[2], '#1C6FB7');
      s += Wrap.pill(t, tLen + 0.3, R[1][0] - 10, (R[1][1] + R[2][1]) / 2, 'length', 'sky', 50);
      s += line(tWid, R[0], R[1], '#C23B3B') + line(tWid, P.front[1], P.front[2], '#C23B3B');
      s += Wrap.pill(
        t,
        tWid + 0.3,
        (R[0][0] + R[1][0]) / 2 + 40,
        R[0][1] + 50,
        'side of the triangle',
        'red',
        44,
      );
      s += Wrap.card(1, 1110, 30, 770, 890);
      const x = 1156;
      const L = (a, y, text, size, col = W.INK, o2) =>
        ink(t, a, x, y, text, { ...J(size, col), out: o2 });
      s += L(tOpen, 104, 'Open it, lay it flat', 62, W.INK2);
      s +=
        L(tNet, 200, 'The net', 96, W.SKY_D) +
        L(tNet + 0.8, 264, 'the solid, opened out flat', 50, W.INK2);
      s += L(tTwo, 370, '2 triangles', 76) + L(tThree, 470, '3 rectangles', 76);
      s += L(tFive, 590, '5 faces', 100, W.RED_D);
      s += `<path d="M ${x} 640 H 1834" stroke="${W.LINE}" stroke-width="4" opacity="${W.fadeIn(t, tSA).toFixed(3)}"/>`;
      s +=
        L(tSA, 730, 'Surface area:', 64, W.INK2, out) +
        L(tSA + 0.8, 830, 'all 5 faces added', 72, W.GREEN_D, out);
      s += L(tLook, 720, 'Each rectangle:', 60, W.INK2);
      s += L(tLen, 800, 'length of the box', 60, W.SKY_D);
      s += L(tWid, 880, '× a side of the triangle', 60, W.RED_D);
      return s;
    },
  });
})();
