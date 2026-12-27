// Scene 3, a letter for every face: A the bottom, B and C the sloping sides, D and E the ends. The list
// gives each area once, C is the same as B and E the same as D: 1240 cm2, more than the sheet.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Wrap;
  const { box: Bx, sheet, short } = D;
  const N = { x: 345, y: 600, u: 15.6 };
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const lA = S.said('The bottom is A'),
        lB = S.said('The sloping sides are B'),
        lC = S.said('C.', lB),
        lD = S.said('The two ends are D'),
        lE = S.said('E.', lD),
        tLen = S.said('Now the lengths'),
        t20 = S.said('The box is twenty'),
        t16 = S.said('The triangle has a base'),
        t15 = S.said('and a height of'),
        t17 = S.said('The sloping sides are seventeen'),
        a0 = S.said('Start with A'),
        a1 = S.said('twenty by sixteen'),
        a2 = S.said('That is three hundred and twenty'),
        b0 = S.said('Next, B'),
        b1 = S.said('Twenty by seventeen'),
        b2 = S.said('That is three hundred and forty'),
        c0 = S.said('Look at C'),
        c1 = S.said('It is the same'),
        d0 = S.said('Now D'),
        d1 = S.said('A half, times sixteen'),
        d2 = S.said('That is one hundred and twenty'),
        e0 = S.said('And E is'),
        s0 = S.said('Now add them'),
        s1 = S.said('Three hundred and twenty, plus two'),
        s2 = S.said('That is three hundred and twenty, plus'),
        s3 = S.said('The surface area is'),
        n1 = S.said('Is one sheet'),
        n2 = S.said('They are forty');
      const { b, h, e, l } = Bx;
      let s = Wrap.table();
      const F = Wrap.frame(60, 215, 8);
      const p = (x, z) => W.fadeIn(t, x, 0.3) * (1 - W.fadeIn(t, z, 0.3));
      const on = (n) =>
        ({ base: p(a0, b0), left: p(b0, c0), right: p(c0, d0), front: p(d0, e0), back: p(e0, s0) })[
          n
        ];
      s += Wrap.box(N && Wrap.frame(0, 0, 1), Bx, N, 1, { on });
      // the closed box, small, in the empty corner; a length lights up on both
      s += Wrap.box(F, Bx, N, 0);
      const X = (x) => N.x + x * N.u,
        Y = (y) => N.y - y * N.u;
      const line = (at, x0, y0, x1, y1, dash) => {
        const u = K.ease.io(K.prog(t, at, 0.6));
        return u <= 0
          ? ''
          : `<path d="M ${X(x0)} ${Y(y0)} L ${X(x0 + (x1 - x0) * u)} ${Y(y0 + (y1 - y0) * u)}" stroke="#C23B3B" stroke-width="9" stroke-linecap="round"${dash ? ' stroke-dasharray="16 12"' : ''}/>`;
      };
      const both = (at, q0, q1) => Wrap.seg(t, at, F, q0, q1, { col: '#C23B3B', sw: 8 });
      s += line(t20, b + e, 0, b + e, l) + both(t20, [b, 0, 0], [b, 0, l]);
      s += line(t16, 0, 0, b, 0) + both(t16, [0, 0, 0], [b, 0, 0]);
      s += line(t15, b / 2, 0, b / 2, -h, true) + both(t15, [b / 2, 0, 0], [b / 2, h, 0]);
      s +=
        t > t15
          ? `<path d="M ${X(b / 2) + 24} ${Y(0)} v 24 h -24" fill="none" stroke="${Wrap.OUT}" stroke-width="5" opacity="${W.fadeIn(t, t15).toFixed(3)}"/>`
          : '';
      s +=
        line(t17, -e, 0, 0, 0) +
        line(t17, b, 0, b + e, 0) +
        both(t17, [0, 0, 0], [b / 2, h, 0]) +
        both(t17, [b, 0, 0], [b / 2, h, 0]);
      const pill = (at, x, y, text) => Wrap.pill(t, at, x, y, text, 'plain', 44);
      s += pill(t20 + 0.4, X(b + e) + 70, Y(l / 2), `${l} cm`);
      s += pill(t16 + 0.4, X(b * 0.24), Y(0), `${b} cm`);
      const kh = W.fadeIn(t, t15 + 0.3, 0.3);
      s +=
        `<path d="M ${X(b / 2) + 8} ${Y(-h * 0.72)} H ${X(b) + 60}" stroke="#C23B3B" stroke-width="5" opacity="${kh.toFixed(3)}"/>` +
        pill(t15 + 0.4, X(b) + 90, Y(-h * 0.72), `${h} cm`);
      s +=
        pill(t17 + 0.4, X(-e / 2), Y(0), `${e} cm`) +
        pill(t17 + 0.4, X(b + e / 2), Y(0), `${e} cm`);
      const P = Wrap.faces(F, Bx, N, 1);
      const put = (at, n, text, dy, hot) => Wrap.letter(t, at, P, n, text, { dy, hot: hot > 0.5 });
      s +=
        put(lA, 'base', 'A', -52, on('base')) +
        put(lB + 1, 'left', 'B', -52, on('left')) +
        put(lC, 'right', 'C', -52, on('right'));
      s += put(lD + 1, 'front', 'D', -8, on('front')) + put(lE, 'back', 'E', 8, on('back'));
      const area = (at, n, v) => {
        const [x, y] = Wrap.mid(P, n);
        return Wrap.pill(t, at, x, y + 44, `${v} cm²`, 'brass', 46);
      };
      s += area(a2, 'base', Bx.A) + area(b2, 'left', Bx.B) + area(c1 + 1, 'right', Bx.C);
      s +=
        Wrap.pill(t, d2, X(-4.5), Y(-6), `D: ${Bx.D} cm²`, 'sky', 46) +
        Wrap.pill(t, e0 + 1, X(b + 3.6), Y(l + 7), `E: ${Bx.E} cm²`, 'sky', 46);
      s += Wrap.card(1, 1110, 30, 770, 890);
      const L = (at, y, text, size = 62, col = W.INK, out, x = 1150) =>
        ink(t, at, x, y, text, { ...J(size, col), out });
      const o = a0 - 0.2;
      s += L(0.4, 150, 'A letter for every face', 62, W.INK2, o);
      s +=
        L(lA, 280, 'A: the bottom', 62, W.INK, o) +
        L(lB, 380, 'B, C: the sloping sides', 62, W.INK, o) +
        L(lD, 480, 'D, E: the two ends', 62, W.INK, o);
      s += L(tLen, 620, 'the lengths, in cm', 58, W.INK2, o);
      s +=
        L(a0, 106, 'A') +
        L(a1, 106, `= ${l} × ${b}`, 62, W.INK, null, 1200) +
        L(a2, 106, `= ${Bx.A} cm²`, 62, W.BRASS_D, null, 1510);
      s +=
        L(b0, 190, 'B') +
        L(b1, 190, `= ${l} × ${e}`, 62, W.INK, null, 1200) +
        L(b2, 190, `= ${Bx.B} cm²`, 62, W.BRASS_D, null, 1510);
      s +=
        L(c0, 274, 'C') +
        L(c1, 274, 'same as B', 56, W.INK2, null, 1200) +
        L(c1 + 1, 274, `= ${Bx.C} cm²`, 62, W.BRASS_D, null, 1510);
      s +=
        L(d0, 358, 'D') +
        L(d1, 358, `= ½ × ${b} × ${h}`, 50, W.INK, null, 1200) +
        L(d2, 358, `= ${Bx.D} cm²`, 62, W.SKY_D, null, 1548);
      s +=
        L(e0, 442, 'E') +
        L(e0 + 0.5, 442, 'same as D', 56, W.INK2, null, 1200) +
        L(e0 + 1, 442, `= ${Bx.E} cm²`, 62, W.SKY_D, null, 1548);
      s += `<path d="M 1150 476 H 1840" stroke="${W.LINE}" stroke-width="4" opacity="${W.fadeIn(t, s0).toFixed(3)}"/>`;
      s += L(s0, 542, 'Surface area', 54, W.INK2);
      s +=
        L(s1, 618, `= ${Bx.A} + ${Bx.B} × 2 + ${Bx.D} × 2`, 56) +
        L(s2, 694, `= ${Bx.A} + ${Bx.B * 2} + ${Bx.D * 2}`, 56) +
        L(s3, 792, `= ${Bx.total} cm²`, 88, W.GREEN_D);
      s +=
        L(n1, 880, `1 sheet: ${sheet} cm²`, 44, W.INK2) +
        L(n2, 880, `✗ ${short} cm² short`, 46, W.RED_D, null, 1530);
      return s;
    },
  });
})();
