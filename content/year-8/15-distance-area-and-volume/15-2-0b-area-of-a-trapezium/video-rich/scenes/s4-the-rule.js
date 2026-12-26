// Scene 4, the rule read off what was done: 7, 13 and 4 become a, b and h. Then the formula is tested on
// the stage, one line a step: substitute, bracket, half, times the height: 40 m2 again.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Hall;
  const { stage: Sg } = D;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tAdd = S.said('We added'),
        tMul = S.said('We multiplied'),
        tHalf = S.said('Then we took'),
        tEvery = S.said('This works'),
        tAb = S.said('Call the parallel'),
        tH = S.said('Call the height'),
        tF = S.said('The area is a half'),
        tTest = S.said("Let's test"),
        tWrite = S.said('Write the formula'),
        tPut = S.said('Then put in'),
        tNum = S.said('A half, times seven'),
        tBr = S.said('Do the bracket'),
        t20 = S.said('Seven plus thirteen is'),
        t10 = S.said('Half of twenty'),
        t40 = S.said('Ten times four'),
        tSame = S.said('The same answer');
      const { a, b, h, lean, sum, area } = Sg;
      const F = Hall.frame(495, 815, 72);
      let s = Hall.floor();
      s += Hall.poly(F, Hall.trap(a, b, h));
      s += Hall.seg(t, 0.2, F, [lean, 0], [lean, h], { col: Hall.OUT, dash: '22 16', sw: 10 });
      s += Hall.right(t, 0.2, F, lean, 0, { col: Hall.OUT, size: 44 });
      // each number turns into its letter, and back when the formula is tested
      const swap = (x, y, n, l, tone, at) =>
        Hall.label(t, 0.2, x, y, `${n} m`, tone, 58, at - 0.1) +
        Hall.label(t, at, x, y, l, tone, 70, tPut - 0.1) +
        Hall.label(t, tPut, x, y, `${l} = ${n} m`, tone, 58);
      s += swap(F.X(b / 2), F.Y(h), a, 'a', 'sky', tAb + 0.9);
      s += swap(F.X(b / 2), F.Y(0), b, 'b', 'brass', tAb + 1.4);
      s += swap(F.X(lean) + 125, F.Y(h / 2), h, 'h', 'plain', tH + 0.5);
      s += Hall.label(t, tSame, F.X(8.4), F.Y(h / 2), `${area} m²`, 'green', 80);
      s += Hall.card(1, 400);
      const L = (at, x, y, text, size, col = W.INK, out) =>
        ink(t, at, x, y, text, { ...J(size, col), out });
      const o1 = tEvery - 0.2,
        o2 = tTest - 0.2;
      s += L(tAdd, 130, 140, '1.  add the parallel sides', 72, W.INK, o1);
      s += L(tMul, 130, 248, '2.  multiply by the height', 72, W.INK, o1);
      s += L(tHalf, 130, 356, '3.  take half: two shapes, we want one', 72, W.INK, o1);
      const mid = (at, y, text, size, col, out) =>
        ink(t, at, 960, y, text, { anchor: 'middle', ...J(size, col), out });
      s += mid(tEvery, 140, 'every trapezium', 70, W.INK2, o2);
      s += mid(tF, 310, 'A = ½ × (a + b) × h', 132, W.RED_D, o2);
      s += L(tTest, 130, 126, "Let's test it on the stage.", 62, W.INK2, tWrite - 0.1);
      const x1 = 130,
        x2 = 1130;
      s += L(tWrite, x1, 126, 'A = ½ × (a + b) × h', 78, W.RED_D);
      s += L(tNum, x1, 240, `A = ½ × (${a} + ${b}) × ${h}`, 78);
      s += L(tPut, 880, 240, 'substitute', 50, W.INK2, tBr - 0.1);
      s += L(tBr, 880, 356, 'bracket first', 50, W.INK2, t10 - 0.1);
      s += L(t20, x1, 356, `A = ½ × ${sum} × ${h}`, 78);
      s += `<path d="M ${x2 - 60} 80 V 390" stroke="${W.LINE}" stroke-width="4" opacity="${W.fadeIn(t, t10).toFixed(3)}"/>`;
      s += L(t10, x2, 180, `A = ${sum / 2} × ${h}`, 84);
      s += L(t40, x2, 320, `A = ${area} m²`, 108, W.GREEN_D);
      return s;
    },
  });
})();
