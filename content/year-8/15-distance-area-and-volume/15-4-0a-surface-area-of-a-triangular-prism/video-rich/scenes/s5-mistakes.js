// Scene 5, two mistakes on the present's net. Hussein's 1120 cm2 is A + B + C + D: the letter E is
// missing. Rehab's 16 x 15 for D is the whole rectangle round the triangle. And the unit is cm2.
(() => {
  const W = Work;
  const { P: Pose, ink } = St;
  const { J } = Wrap;
  const { box: Bx, missed } = D;
  const N = { x: 345, y: 600, u: 15.6 };
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tAdd = S.said('Hussein added'),
        t1120 = S.said('One thousand one hundred'),
        tWhich = S.said('Which letter'),
        tE = S.said('E, the end'),
        tMore = S.said('Add one hundred'),
        t1240 = S.said('and we get'),
        tShow = S.said('The letters show'),
        m2 = S.said('Rehab writes'),
        tRect = S.said('But that is'),
        tHalf = S.said('The triangle is only'),
        tTake = S.said('So take half'),
        tUnit = S.said('We add areas'),
        tSq = S.said('so the answer'),
        tCu = S.said('Not cubic');
      const { b, h, l } = Bx;
      let s = Wrap.table();
      const F = Wrap.frame(0, 0, 1),
        P = Wrap.faces(F, Bx, N, 1),
        X = (x) => N.x + x * N.u,
        Y = (y) => N.y - y * N.u;
      const ke = W.fadeIn(t, tMore, 0.5);
      s += Wrap.box(F, Bx, N, 1, {
        hide: ['back'],
        on: (n) => (n === 'front' ? W.fadeIn(t, m2, 0.3) * (1 - W.fadeIn(t, tUnit, 0.3)) : 0),
      });
      s += Wrap.face(P.back, Wrap.COL.back, {
        fo: ke,
        stroke: ke > 0.5 ? Wrap.OUT : '#FF9A94',
        dash: ke > 0.5 ? null : '18 13',
        sw: ke > 0.5 ? 5 : 8,
      });
      const put = (n, text, dy, hot) => Wrap.letter(t, 0.3, P, n, text, { dy, hot });
      s +=
        put('base', 'A', -52) +
        put('left', 'B', -52) +
        put('right', 'C', -52) +
        put('front', 'D', -8);
      const [qx, qy] = Wrap.mid(P, 'back');
      s +=
        Wrap.pill(t, tWhich, qx, qy + 8, '?', 'red', 64, tE) +
        Wrap.letter(t, tE, P, 'back', 'E', { dy: 8, hot: t < tShow });
      const area = (n, v) => {
        const [x, y] = Wrap.mid(P, n);
        return Wrap.pill(t, 0.3, x, y + 44, `${v} cm²`, 'brass', 46);
      };
      s += area('base', Bx.A) + area('left', Bx.B) + area('right', Bx.C);
      s +=
        Wrap.pill(t, 0.3, X(-4.5), Y(-6), `D: ${Bx.D} cm²`, 'sky', 46, m2 - 0.1) +
        Wrap.pill(t, tTake + 0.6, X(-4.5), Y(-6), `D: ${Bx.D} cm²`, 'green', 46);
      s += Wrap.pill(t, tMore, X(b + 3.6), Y(l + 7), `E: ${Bx.E} cm²`, 'sky', 46);
      // the rectangle round triangle D: twice the triangle
      const kr = W.fadeIn(t, tRect, 0.4);
      s += `<rect x="${X(0)}" y="${Y(0)}" width="${b * N.u}" height="${h * N.u}" fill="#FF8585" fill-opacity="0.35" stroke="#FFB3B3" stroke-width="9" stroke-dasharray="18 12" opacity="${kr.toFixed(3)}"/>`;
      s +=
        Wrap.pill(t, m2 + 0.6, X(b * 0.24), Y(0), `${b} cm`, 'plain', 44) +
        Wrap.pill(t, m2 + 1.2, X(b) + 72, Y(-h / 2), `${h} cm`, 'plain', 44);
      s += Wrap.card(1, 1110, 30, 770, 890);
      const L = (at, y, text, size = 62, col = W.INK, out, x = 1150) =>
        ink(t, at, x, y, text, { ...J(size, col), out });
      const o = m2 + 0.2,
        n = m2 + 0.6;
      s += L(0.4, 130, 'Mistake 1: a missing letter', 56, W.INK2, o);
      s +=
        L(tAdd, 260, 'A + B + C + D', 76, W.RED_D, o) +
        L(t1120, 370, `✗  ${missed} cm²`, 82, W.RED_D, o);
      s +=
        L(tWhich, 500, 'Which letter is missing?', 58, W.INK2, o) +
        L(tE, 600, 'E, the end at the back', 60, W.SKY_D, o);
      s +=
        L(tMore, 710, `${missed} + ${Bx.E}`, 72, W.INK, o) +
        L(t1240, 830, `✓  ${Bx.total} cm²`, 96, W.GREEN_D, o);
      s +=
        L(n, 130, 'Mistake 2: no half', 56, W.INK2) +
        L(n + 0.3, 250, `✗  D = ${b} × ${h}`, 76, W.RED_D);
      s += L(tRect, 340, 'the whole rectangle', 58, W.RED_D);
      s +=
        L(tHalf, 460, 'The triangle is half of it.', 58, W.INK2) +
        L(tTake, 570, `✓  D = ½ × ${b} × ${h}`, 70, W.GREEN_D) +
        L(tTake + 0.6, 660, `= ${Bx.D} cm²`, 76, W.GREEN_D, null, 1290);
      s +=
        L(tUnit, 770, 'We add areas:', 56, W.INK2) +
        L(tSq, 870, '✓  cm²', 82, W.GREEN_D) +
        L(tCu, 870, '✗  cm³: volume', 64, W.RED_D, null, 1440);
      const kid = (id, at, out) =>
        Board.kid(t, id, Pose('oops', 'oops', -20), { x: 1035, y: 942, h: 210, a: at, out });
      s += kid('hussein', t1120, tMore) + kid('rehab', n, tTake);
      return s;
    },
  });
})();
