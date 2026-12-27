// Scene 3, the long way: the two joined stages measure 13 + 7 = 20 m by 4 m, 80 m2 for two stages, so
// 40 m2 for one; and 40 is between 28 and 52, as the hook said.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Hall;
  const { stage: Sg, big, small, pair } = D;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tLong = S.said('How long is'),
        tF = S.said('Here is the front'),
        t13 = S.said('Thirteen metres'),
        tB = S.said('And here is the back'),
        t7 = S.said('Seven metres'),
        tSum = S.said('Thirteen plus seven'),
        tHigh = S.said('How high'),
        t4 = S.said('Still four'),
        tMul = S.said('So the area is twenty'),
        t80 = S.said('That is eighty'),
        tBut = S.said('But eighty is'),
        tOne = S.said('We have one'),
        tHalf = S.said('So take half'),
        t40 = S.said('Half of eighty'),
        tRem = S.said('Remember'),
        tIs = S.said('Forty is');
      const { a, b, h, lean, area } = Sg;
      const F = Hall.frame(200, 815, 68.6);
      const gone = W.fadeIn(t, tOne, 0.6);
      let s = Hall.floor();
      s += Hall.poly(F, Hall.trap(a, b, h));
      s += Hall.copy(F, Sg, 1, 1, { op: 1 - 0.8 * gone });
      s += Hall.pair(F, Sg, 1 - gone);
      if (t < tOne) {
        s += Hall.seg(t, tF, F, [0, 0], [b, 0], { col: '#C9A35B', sw: 16 });
        s += Hall.seg(t, tB, F, [b, 0], [a + b, 0], { col: '#7CC4F2', sw: 16 });
      }
      const o = tOne - 0.1;
      s += Hall.label(t, t13, F.X(b / 2), F.Y(0), `${b} m`, 'brass', 58, tSum + 1.6);
      s += Hall.label(t, t7, F.X(b + a / 2), F.Y(0), `${a} m`, 'sky', 58, tSum + 1.6);
      if (t < o + 0.3)
        s += `<g opacity="${(1 - W.fadeIn(t, o, 0.3)).toFixed(3)}">${Hall.under(t, tSum + 1.9, F, 0, a + b, `${a + b} m`, { size: 60, gap: 50 })}</g>`;
      s += Hall.seg(t, tHigh, F, [lean, 0], [lean, h], { col: Hall.OUT, dash: '22 16', sw: 10 });
      s += Hall.right(t, tHigh, F, lean, 0, { col: Hall.OUT, size: 42 });
      s += Hall.label(t, t4, F.X(lean) + 100, F.Y(h / 2), `${h} m`, 'plain', 56);
      s += Hall.label(t, t80, F.X(12), F.Y(h / 2), `two stages: ${pair} m²`, 'plain', 66, o);
      s += Hall.label(t, t40 + 0.8, F.X(8), F.Y(h / 2), `${area} m²`, 'green', 78);
      s += Hall.card(1, 400);
      const L = (at, x, y, text, size, col = W.INK, out) =>
        ink(t, at, x, y, text, { ...J(size, col), out });
      const o2 = tRem - 0.2;
      s +=
        L(tLong, 120, 128, 'the base', 58, W.INK2, o2) +
        L(tSum, 480, 128, `${b} + ${a} = ${a + b} m`, 72, W.INK, o2);
      s +=
        L(tHigh, 120, 226, 'the height', 58, W.INK2, o2) + L(t4, 480, 226, `${h} m`, 72, W.INK, o2);
      s +=
        L(tMul, 120, 356, `${a + b} × ${h}`, 86, W.INK, o2) +
        L(t80, 420, 356, `= ${pair} m²`, 86, W.INK, o2);
      s += `<path d="M 1010 80 V 390" stroke="${W.LINE}" stroke-width="4" opacity="${(W.fadeIn(t, tBut) * (1 - W.fadeIn(t, o2, 0.3))).toFixed(3)}"/>`;
      s += L(tBut, 1060, 128, `${pair} m²: two stages`, 62, W.RED_D, o2);
      s += L(tHalf, 1060, 226, 'We want one: take half', 60, W.INK2, o2);
      s += L(t40, 1060, 356, `½ × ${pair} = ${area} m²`, 86, W.GREEN_D, o2);
      s += ink(t, tRem, 960, 150, 'Between the two rectangles?', {
        anchor: 'middle',
        ...J(68, W.INK2),
      });
      s += ink(t, tRem + 1.2, 960, 310, `${small} m²  <  ${area} m²  <  ${big} m²`, {
        anchor: 'middle',
        ...J(104, W.GREEN_D),
      });
      s += ink(t, tIs, 1640, 310, '✓', J(110, W.GREEN_D));
      return s;
    },
  });
})();
