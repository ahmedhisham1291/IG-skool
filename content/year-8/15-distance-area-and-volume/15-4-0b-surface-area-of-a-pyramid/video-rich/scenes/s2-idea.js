// Scene 2, the idea: the pyramid opens out into its net, one square and four triangles; the height of a
// triangle goes up the middle of its face, 25 cm; the 20 cm is inside and on no face.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Pyr;
  const { model: Md } = D;
  const N = { x: 330, y: 616, u: 10.6 };
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tOpen = S.said('Open the pyramid'),
        tNet = S.said('This is its net'),
        tSq = S.said('There is one square'),
        tTr = S.said('and four triangles'),
        tFive = S.said('That is five'),
        tSA = S.said('The surface area is'),
        tLook = S.said('Now look at'),
        tB = S.said('Its base is'),
        tH = S.said('Its height goes'),
        t25 = S.said('That is the twenty-five'),
        t20 = S.said('The twenty goes'),
        tNot = S.said('It is not on'),
        tNo = S.said('So we do not');
      const { a, h, up } = Md;
      const F = Pyr.frame(90, 800, 18);
      const k =
        K.ease.io(K.prog(t, tOpen + 0.2, tNet - tOpen + 0.4)) *
        (1 - K.ease.io(K.prog(t, t20 - 0.3, 1.1)));
      let s = Pyr.table();
      const pulse = (x, y) => W.fadeIn(t, x, 0.3) * (1 - W.fadeIn(t, y, 0.3));
      s += Pyr.solid(F, Md, N, k, {
        fo: 1 - 0.5 * W.fadeIn(t, t20, 0.8),
        on: (n) =>
          n === 'base'
            ? pulse(tSq, tTr)
            : Math.max(pulse(tTr, tFive), n === 'front' ? pulse(tLook, t20 - 0.4) : 0),
      });
      const G = Pyr.faces(F, Md, N, 1),
        out = tLook - 0.2;
      const num = (n, at, text) => {
        const [x, y] = Pyr.mid(G, n);
        return HUD.timedPill(t, x, y, text, at, { size: 60, out });
      };
      s += num('base', tSq + 0.3, '1');
      Pyr.SIDES.forEach((n, i) => (s += num(n, tTr + 0.3 + i * 0.25, String(i + 2))));
      // the front triangle in the net: its base and its height
      const X = N.x + (a / 2) * N.u,
        o2 = t20 - 0.5;
      if (t < o2 + 0.4) {
        const kk = 1 - W.fadeIn(t, o2, 0.3);
        const u = K.ease.io(K.prog(t, tH, 0.8));
        let g = '';
        if (t > tB)
          g += `<path d="M ${N.x} ${N.y} H ${N.x + a * N.u * K.ease.io(K.prog(t, tB, 0.6))}" stroke="#1C6FB7" stroke-width="13"/>`;
        if (u > 0)
          g += `<path d="M ${X} ${N.y} v ${h * N.u * u}" stroke="#C23B3B" stroke-width="10"/><path d="M ${X + 26} ${N.y} v 26 h -26" fill="none" stroke="${Pyr.OUT}" stroke-width="5" opacity="${W.fadeIn(t, tH + 0.6).toFixed(3)}"/>`;
        s += `<g opacity="${kk.toFixed(3)}">${g}</g>`;
        s += Pyr.pill(t, tB + 0.3, X, N.y - 40, `${a} cm`, 'sky', 48, o2);
        s += Pyr.pill(t, t25, X + 92, N.y + 104, `${h} cm`, 'red', 50, o2);
      }
      // back to the solid: the two heights
      const o = t20 + 0.8;
      s += Pyr.inside(t, o, F, Md, { col: Pyr.OUT, sw: 9 });
      s += Pyr.label(t, o + 0.4, F, [a / 2, up * 0.4, a / 2], 88, 0, `${up} cm`, 'plain', 50, tNo);
      s += Pyr.label(t, tNo, F, [a / 2, up * 0.4, a / 2], 104, 0, `${up} cm  ✗`, 'red', 50);
      s += Pyr.slope(t, o, F, Md, { col: '#C23B3B', sw: 11 });
      s += Pyr.slopeMark(t, o + 0.4, F, Md, 2);
      s += Pyr.label(t, o + 0.4, F, [a / 4, up / 2, a / 4], -40, -50, `${h} cm`, 'green', 54);
      s += Pyr.card(1, 1110, 30, 770, 890);
      const x = 1156;
      const L = (at, y, text, size, col = W.INK, oo) =>
        ink(t, at, x, y, text, { ...J(size, col), out: oo });
      const o1 = tLook - 0.2;
      s += L(tNet, 126, 'The net', 96, W.SKY_D, o1);
      s += L(tNet + 0.8, 192, 'the solid, opened out flat', 50, W.INK2, o1);
      s += L(tSq, 290, '1 square', 80, W.BRASS_D, o1) + L(tTr, 400, '4 triangles', 80, W.INK, o1);
      s += L(tFive, 540, '5 faces', 104, W.RED_D, o1);
      s +=
        L(tSA, 690, 'Surface area:', 64, W.INK2, o1) +
        L(tSA + 0.6, 790, 'all 5 faces added', 72, W.GREEN_D, o1);
      s += L(tLook, 130, 'One triangle', 76, W.INK2);
      s += L(tB, 270, `base: ${a} cm`, 76, W.SKY_D);
      s +=
        L(tH, 390, 'height: up the', 70, W.RED_D) + L(tH, 470, 'middle of the face', 70, W.RED_D);
      s += L(t25, 570, `${h} cm  ✓`, 92, W.GREEN_D);
      s += L(t20, 700, `${up} cm is inside.`, 70);
      s += L(tNot, 780, 'It is on no face.', 70);
      s += L(tNo, 880, `Do not use ${up} cm.`, 70, W.RED_D);
      return s;
    },
  });
})();
