// Scene 2, the idea: a copy of the trapezium, turned upside down and pushed against it, makes a
// parallelogram with base a + b and height h; one trapezium is half of it.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Hall;
  const { stage: Sg } = D;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tAb = S.said('The two parallel'),
        tH = S.said('The height is h'),
        tPerp = S.said('It is perpendicular'),
        tCopy = S.said('Now make a copy'),
        tTurn = S.said('Turn the copy'),
        tPush = S.said('Then push'),
        tMake = S.said('They make'),
        tBh = S.said('base times height'),
        tBase = S.said('The base is a'),
        tHt = S.said('The height is still'),
        tArea = S.said('So the area of the'),
        tBut = S.said('But that is'),
        tHalf = S.said('So take half'),
        tOne = S.said('The area of a trapezium');
      const { a, b, h, lean } = Sg;
      const push = K.ease.io(K.prog(t, tPush, 1.4)),
        turn = K.ease.io(K.prog(t, tTurn, 1.3)),
        kc = W.fadeIn(t, tCopy, 0.6);
      // alone in the middle, then left to make room, then the pair in the middle
      const x0 = 520 - 460 * K.ease.io(K.prog(t, tCopy - 0.2, 0.8)) + 140 * push;
      const F = Hall.frame(x0, 820, 66 * 1.04);
      let s = Hall.floor();
      s += Hall.poly(F, Hall.trap(a, b, h));
      if (kc > 0) {
        // the copy turns about its middle: from (20.5, 2) upright to (16.5, 2) upside down
        const cx = F.X(20 - 3.5 * push),
          cy = F.Y(h / 2);
        const gone = 1 - 0.72 * W.fadeIn(t, tHalf, 0.5);
        const G = Hall.frame(0, 0, F.u);
        const pts = Hall.trap(a, b, h).map(([x, y]) => [x - b / 2, y - h / 2]);
        s += `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${(180 * turn).toFixed(2)})" opacity="${(kc * gone).toFixed(3)}">${Hall.poly(G, pts, { fill: Hall.CUT })}</g>`;
      }
      if (t > tMake && t < tHalf + 0.5) {
        const k = W.fadeIn(t, tMake, 0.4) * (1 - W.fadeIn(t, tHalf, 0.4));
        s += `<g opacity="${k.toFixed(3)}">${Hall.poly(
          F,
          [
            [0, 0],
            [a + b, 0],
            [a + b + lean, h],
            [lean, h],
          ],
          { fo: 0, stroke: Hall.LIGHT, sw: 14 },
        )}</g>`;
      }
      const pill = (at, x, y, text, tone = 'plain', out) =>
        Hall.label(t, at, x, y, text, tone, 60, out);
      s += pill(tAb + 0.8, F.X(b / 2), F.Y(h), 'a', 'sky');
      s += pill(tAb + 1.3, F.X(b / 2), F.Y(0), 'b', 'brass');
      s += Hall.seg(t, tH, F, [lean, 0], [lean, h], { col: Hall.OUT, dash: '22 16', sw: 9 });
      s += Hall.right(t, tPerp, F, lean, 0, { col: Hall.OUT, size: 40 });
      s += pill(tH + 0.4, F.X(lean) + 62, F.Y(h / 2), 'h');
      const joined = tPush + 1.5;
      s += pill(joined, F.X(b + a / 2), F.Y(0), 'a', 'sky', tHalf);
      s += pill(joined, F.X(b + lean / 2 + 3.5), F.Y(h), 'b', 'brass', tHalf);
      if (t < tHalf + 0.4)
        s += `<g opacity="${(1 - W.fadeIn(t, tHalf, 0.3)).toFixed(3)}">${Hall.under(t, tBase, F, 0, a + b, 'base  a + b', { size: 54, gap: 74 })}</g>`;
      s += Hall.card(1, 400);
      const mid = (at, y, text, size, col = W.INK, out) =>
        ink(t, at, 960, y, text, { anchor: 'middle', ...J(size, col), out });
      const o1 = tCopy - 0.2,
        o2 = tMake - 0.2,
        o3 = tBut - 0.2;
      s += mid(0.3, 140, 'A trapezium', 76, W.INK2, o1);
      s += mid(tAb, 254, 'a and b: the parallel sides', 74, W.INK, o1);
      s += mid(tH, 366, 'h: the perpendicular height', 74, W.INK, o1);
      s += mid(tCopy, 150, '1.  Make a copy.', 74, W.INK, o2);
      s += mid(tTurn, 260, '2.  Turn it upside down.', 74, W.INK, o2);
      s += mid(tPush, 370, '3.  Push the two together.', 74, W.INK, o2);
      s += mid(tMake, 130, 'A parallelogram', 76, W.INK2, o3);
      s += mid(tBh, 240, 'Area = base × height', 78, W.INK, o3);
      s += mid(tArea, 366, 'Area = (a + b) × h', 96, W.SKY_D, o3);
      s += mid(tBut, 140, 'That is two trapezia. We want one.', 66, W.INK2);
      s += mid(tHalf, 230, 'Take half.', 70, W.RED_D);
      s += mid(tOne, 366, 'A = ½ × (a + b) × h', 112, W.RED_D);
      if (t > tHt && t < tArea)
        s += ink(t, tHt, 960, 350, 'height: still h', {
          anchor: 'middle',
          ...J(66, W.INK2),
          out: tArea - 0.3,
        });
      return s;
    },
  });
})();
