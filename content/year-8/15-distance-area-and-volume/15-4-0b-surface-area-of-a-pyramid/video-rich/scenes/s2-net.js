// Scene 2, the net of a square-based pyramid: the sides fold down, five faces, a letter for each; the
// height of a triangle lies on the face, 25 cm, and the stick of 20 cm lies on no face.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Wrap;
  const { gold: G } = D;
  const N = { x: 555, y: 470, u: 10.6 };
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tSame = S.said('We can do the same'),
        tBase = S.said('The base stays'),
        tFold = S.said('The sides fold'),
        tNet = S.said('This is the net'),
        tSq = S.said('There is a square'),
        tTri = S.said('and a triangle on'),
        tFive = S.said('Five faces'),
        lA = S.said('The base is A'),
        lB = S.said('The triangles are B'),
        tAll = S.said('so all four'),
        tFour = S.said('And here the four'),
        tLook = S.said('Now look at triangle'),
        tH = S.said('It goes from'),
        tR = S.said('and it makes'),
        tOn = S.said('We measure it'),
        t25 = S.said('That is the twenty-five'),
        t20 = S.said('And the twenty'),
        tIn = S.said('The stick is inside'),
        tNo = S.said('It is not on');
      let s = Wrap.table();
      const F = Wrap.frame(130, 830, 19.5);
      const k = K.ease.io(K.prog(t, tFold, tNet - tFold));
      const on = (n) =>
        n === 'A'
          ? Math.max(Pyr.p(t, tBase, tFold), Pyr.p(t, tSq, tTri), Pyr.p(t, lA, lB))
          : Math.max(
              Pyr.p(t, tTri, tFive),
              Pyr.p(t, tFour, tLook),
              n === 'B' ? Pyr.p(t, tLook, t20) : 0,
            );
      s += Pyr.draw(F, G, N, k, { on });
      const Q = Pyr.faces(F, G, N, 1);
      const put = (at, n) =>
        Wrap.letter(t, at, Q, n, n, { dy: n === 'B' ? -36 : 0, r: 34, dx: n === 'B' ? -42 : 0 });
      s += put(lA, 'A') + ['B', 'C', 'D', 'E'].map((n, i) => put(lB + 0.9 + i * 0.35, n)).join('');
      const c = [N.x, N.y + (G.b / 2) * N.u],
        tip = [N.x, c[1] + G.f * N.u];
      s += Pyr.dash(t, tH, c, tip);
      const kr = W.fadeIn(t, tR, 0.3);
      s += `<path d="M ${c[0] + 28} ${c[1]} v 28 h -28" fill="none" stroke="${Wrap.OUT}" stroke-width="6" opacity="${kr.toFixed(3)}"/>`;
      s += Wrap.pill(t, t25, c[0] + 190, c[1] + 120, `${G.f} cm`, 'sky', 56);
      const ks = W.fadeIn(t, tAll, 0.3);
      const a = (G.b / 2) * N.u;
      s += `<rect x="${N.x - a}" y="${N.y - a}" width="${2 * a}" height="${2 * a}" fill="none" stroke="#C23B3B" stroke-width="9" opacity="${(ks * (1 - W.fadeIn(t, tLook, 0.3))).toFixed(3)}"/>`;
      s += Wrap.card(1, 1110, 30, 770, 890);
      const L = (at, y, text, size, col = W.INK, out) =>
        ink(t, at, 1156, y, text, { ...J(size, col), out });
      const o = tLook - 0.2;
      s +=
        L(tSame, 140, 'Open the pyramid', 66, W.INK2, o) +
        L(tNet, 260, 'its net', 110, W.SKY_D, o) +
        L(tSq, 400, '1 square', 72, W.BRASS_D, o) +
        L(tTri, 490, '4 triangles', 72, W.BRASS_D, o) +
        L(tFive, 600, '5 faces', 96, W.RED_D, o) +
        L(lB + 1, 730, 'A, B, C, D, E', 66, W.INK, o) +
        L(tFour, 840, 'B = C = D = E', 72, W.SKY_D, o);
      s += L(tLook, 140, 'Triangle B: its height', 66, W.INK2);
      s +=
        L(tH, 250, 'middle of the base to the point', 50) +
        L(tR, 330, 'at a right angle', 50) +
        L(tOn, 450, 'on the face', 92, W.SKY_D) +
        L(t25, 540, `${G.f} cm  ✓`, 78, W.GREEN_D);
      // the closed pyramid again, small, with the stick inside
      const ki = W.fadeIn(t, t20, 0.4);
      if (ki > 0) {
        const M = Wrap.frame(1160, 880, 8);
        s += `<g opacity="${ki.toFixed(3)}">${Pyr.solid(M, G, { col: Pyr.PAPER, sw: 4 })}${Wrap.seg(t, t20 + 0.2, M, [15, 0, 15], [15, G.up, 15], { col: '#8A5F3C', sw: 11 })}</g>`;
        s +=
          L(t20 + 0.3, 650, '', 50) +
          ink(t, t20 + 0.3, 1560, 700, `${G.up} cm`, J(66)) +
          ink(t, tIn, 1560, 780, 'inside', J(62, W.INK2)) +
          ink(t, tNo, 1560, 860, '✗ no face', J(58, W.RED_D));
      }
      return s;
    },
  });
})();
