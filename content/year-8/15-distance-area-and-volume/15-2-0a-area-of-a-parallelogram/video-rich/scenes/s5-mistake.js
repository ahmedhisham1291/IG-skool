// Scene 5, two common mistakes, on the playground. One: 10 x 5 is a rectangle 5 m high, bigger than
// the shape, which is 3 m high. Two: a half of 10 x 3 is one triangle of 15; the parallelogram is two
// of them, 30.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Gd;
  const { court: Ct, wrong: Wr, halves: Hv } = D;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const m1 = S.said('Mistake one'),
        tMul = S.said('He multiplied'),
        tRect = S.said('But ten times five'),
        t5 = S.said('It is five metres'),
        t3 = S.said('Our shape is'),
        tUse = S.said('Use the perpendicular'),
        tOk = S.said('Ten times three is thirty'),
        m2 = S.said('Mistake two'),
        tHalf = S.said('Yassin writes'),
        t15 = S.said('and gets fifteen'),
        tTri = S.said('But the half'),
        tCut = S.said('Cut the parallelogram'),
        tTwo = S.said('and you get two'),
        tEach = S.said('Each triangle'),
        tBoth = S.said('The parallelogram is both'),
        t30 = S.said('That is thirty'),
        tSo = S.said('So no sloping');
      const { b, h, lean, slope } = Ct;
      let s = Gd.tarmac();
      const kA = 1 - W.fadeIn(t, m2 + 1.7, 0.3),
        kB = W.fadeIn(t, m2 + 2, 0.4);
      const L = (a, x, y, text, size, col = W.INK, out) =>
        ink(t, a, x, y, text, { ...J(size, col), out });
      if (kA > 0) {
        const F = Gd.frame(400, 860, 88);
        let a = Gd.poly(F, Gd.shape(b, h, lean));
        const kr = W.fadeIn(t, tRect, 0.5) * (1 - 0.75 * W.fadeIn(t, tUse, 0.4));
        a += `<g opacity="${kr.toFixed(3)}"><rect x="${F.X(0)}" y="${F.Y(slope)}" width="${b * F.u}" height="${slope * F.u}" fill="#FF8585" fill-opacity="0.35" stroke="#FFB3B3" stroke-width="10" stroke-dasharray="26 16"/></g>`;
        a += Gd.seg(t, tMul, F, [0, 0], [lean, h], { col: '#FF8585', sw: 14 });
        a += Gd.under(t, 0.4, F, 0, b, `${b} m`, { size: 52 });
        a += Gd.label(t, tMul + 0.4, 560, 640, `${slope} m`, 'red', 52, tRect);
        a += Gd.label(t, t5, 290, 640, `${slope} m high`, 'red', 52, tUse);
        a += Gd.seg(t, t3, F, [lean, 0], [lean, h], { dash: '26 18' });
        a += Gd.right(t, t3 + 0.4, F, lean, 0, { size: 46, sw: 10 });
        a += Gd.label(t, t3 + 0.5, F.X(lean) + 170, 735, `${h} m high`, 'plain', 52);
        a += Gd.card(1, 330);
        a += L(m1, 110, 112, 'Mistake 1: using the sloping side', 58, W.INK2);
        a += L(tMul, 110, 216, `✗  A = ${b} × ${slope} = ${Wr.slope} m²`, 78, W.RED_D);
        a += L(tUse, 110, 324, `✓  A = ${b} × ${h}`, 78, W.GREEN_D);
        a += L(tOk, 622, 324, `= ${Ct.area} m²`, 78, W.GREEN_D);
        a += L(tUse, 1010, 324, 'perpendicular height', 56, W.GREEN_D);
        a += Board.kid(t, 'youssef', P('oops', 'oops', -20), {
          x: 1760,
          y: 945,
          h: 210,
          a: tMul,
          out: tUse,
        });
        s += `<g opacity="${kA.toFixed(3)}">${a}</g>`;
      }
      if (kB > 0) {
        const F = Gd.frame(270, 850, 100);
        // the cut from corner to corner opens a little, then closes again
        const g =
          0.22 * K.ease.io(K.prog(t, tTwo - 0.2, 0.7)) * (1 - K.ease.io(K.prog(t, tBoth, 0.8)));
        const cut = W.fadeIn(t, tCut, 0.4);
        let a = '';
        if (cut <= 0) a += Gd.poly(F, Gd.shape(b, h, lean));
        else {
          a += Gd.poly(F, [
            [-g, 0],
            [b - g, 0],
            [lean - g, h],
          ]);
          a += Gd.poly(
            F,
            [
              [b + g, 0],
              [b + lean + g, h],
              [lean + g, h],
            ],
            { fill: Gd.CUT },
          );
        }
        a += Gd.under(t, m2 + 0.3, F, 0, b, `${b} m`, { size: 52 });
        a += Gd.label(t, tEach, F.X(4.6), 762, `${Hv[0]} m²`, 'plain', 62);
        a += Gd.label(t, tEach + 0.3, F.X(9.4), 640, `${Hv[1]} m²`, 'plain', 62);
        a += Gd.card(1, 400);
        a += L(m2, 110, 112, 'Mistake 2: halving', 58, W.INK2);
        a += L(tHalf, 110, 214, `✗  A = ½ × ${b} × ${h}`, 78, W.RED_D);
        a += L(t15, 800, 214, `= ${Wr.half} m²`, 78, W.RED_D);
        a += L(tTri, 1150, 214, '½ is for a triangle', 62, W.RED_D);
        a += L(tBoth, 110, 322, `✓  ${Hv[0]} + ${Hv[1]}`, 78, W.GREEN_D);
        a += L(t30, 510, 322, `= ${Ct.area} m²`, 78, W.GREEN_D);
        a += L(tSo, 110, 404, 'No sloping side. No half.  A = b × h', 62);
        a += Board.kid(t, 'yassin', P('oops', 'oops', -20), {
          x: 1770,
          y: 945,
          h: 200,
          a: tHalf,
          out: tCut,
        });
        s += `<g opacity="${kB.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
