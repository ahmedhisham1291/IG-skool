// Scene 8, your turn, exam style [8]: (a) show that the shaded area is 64(4 - pi); (b) a triangle in a
// semicircle, 162(pi - 2); (c) the rule with r = 11, 103.9 cm2. A 5-second pause first.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Circ;
  const { partA: A, partB: B, partC: C } = D;
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const a0 = S.said('Part a'),
        a1 = S.said('A circle with'),
        a2 = S.said('Show that'),
        b0 = S.said('Part b'),
        b1 = S.said('A triangle sits'),
        b2 = S.said('The radius is eighteen'),
        b3 = S.said('Write the shaded'),
        c0 = S.said('Part c'),
        c1 = S.said('Use the rule'),
        c2 = S.said('The radius is eleven'),
        c3 = S.said('Work out the gold'),
        tPause = S.said('work it out.') + 0.8,
        r0 = S.said('Part a', tPause),
        r1 = S.said('The side is sixteen'),
        r2 = S.said('Sixteen squared'),
        r3 = S.said('The circle is sixty-four'),
        r4 = S.said('Sixty-four times'),
        r5 = S.said('So the area'),
        u0 = S.said('Part b', tPause),
        u1 = S.said('The semicircle is one'),
        u2 = S.said('The triangle is a half'),
        u3 = S.said('That is three hundred'),
        u4 = S.said('So the answer'),
        v0 = S.said('Part c', tPause),
        v1 = S.said('Eleven squared'),
        v2 = S.said('Times four minus'),
        v3 = S.said('that is one hundred and three');
      let s = Board.board(t, { label: 'Exam practice' });
      const ask = [a0, b0, c0],
        ans = [r0, u0, v0];
      ask.forEach((at, i) => {
        const k = W.fadeIn(t, at, 0.4);
        if (k <= 0) return;
        const hot =
          t < tPause ? t < (ask[i + 1] ?? 1e9) : t > ans[i] - 0.3 && t < (ans[i + 1] ?? 1e9) - 0.3;
        s += `<rect x="${X[i]}" y="112" width="${CW}" height="812" rx="24" fill="${hot ? '#FFFDF8' : '#F5F7FA'}" stroke="${hot ? W.BRASS : W.LINE}" stroke-width="${hot ? 4 : 2}" opacity="${k.toFixed(3)}"/>`;
        s +=
          ink(t, at, X[i] + 28, 176, `(${'abc'[i]})`, J(48)) +
          ink(t, at + 0.5, X[i] + CW - 28, 176, `[${[3, 3, 2][i]}]`, {
            anchor: 'end',
            size: 38,
            fill: W.INK2,
          });
      });
      const q = (at, i, text, y = 236) => ink(t, at, X[i] + 28, y, text, { size: 37 });
      const mid = (i) => X[i] + CW / 2;
      const lab = (at, x, y, text, col) =>
        ink(t, at, x, y, text, { anchor: 'middle', ...J(42, col) });
      s +=
        Tile.tile(mid(0), 420, 130, { op: W.fadeIn(t, a1, 0.4) }) +
        Circ.math(t, a2, X[0] + 28, 240, `Show: ${A.k}(4 − π)`, 42);
      s +=
        Circ.line(t, a1 + 0.8, mid(0), 420, mid(0) + 130, 420, {
          sw: 7,
          dot: true,
          col: '#0F2542',
        }) + lab(a1 + 1.2, mid(0) + 66, 402, `${A.r} cm`, '#FFFFFF');
      s +=
        Tile.gate(mid(1), 520, 200, { op: W.fadeIn(t, b1, 0.4) }) +
        q(b3, 1, 'Gold area? Factorise it.');
      s +=
        // the radius stands up from the centre dot, inside the shape: under the base it reads as the base
        Circ.line(t, b2, mid(1), 520, mid(1), 320, { sw: 7, dot: true, col: '#0F2542' }) +
        lab(b2 + 0.4, mid(1) + 66, 500, `${B.r} cm`, '#FFFFFF');
      s +=
        Tile.tile(mid(2), 420, 130, { op: W.fadeIn(t, c1, 0.4) }) +
        q(c3, 2, 'Gold area, to 1 d.p.?');
      s +=
        Circ.line(t, c2, mid(2), 420, mid(2) + 130, 420, { sw: 7, dot: true, col: '#0F2542' }) +
        lab(c2 + 0.4, mid(2) + 66, 402, `${C.r} cm`, '#FFFFFF');
      const k = W.fadeIn(t, r0, 0.4);
      s += `<path d="${X.map((x) => `M ${x + 28} 592 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${k.toFixed(3)}"/>`;
      const w = (at, i, y, text, col = W.INK, size = 48) =>
        Circ.math(t, at, X[i] + 28, y, text, size, col);
      s +=
        w(r1, 0, 652, `side = ${A.side} cm`) +
        w(r2, 0, 714, `${A.side}² = ${A.square}`) +
        w(r3, 0, 776, `circle = ${A.k}π`) +
        w(r4, 0, 838, `${A.k} × 4 = ${A.square}`) +
        w(r5, 0, 906, `= ${A.k}(4 − π)`, W.GREEN_D, 58);
      s +=
        w(u1, 1, 660, `semicircle = ${B.k}π`) +
        w(u2, 1, 750, `{1|2} × ${B.base} × ${B.r}`) +
        Circ.math(t, u3, X[1] + 318, 750, `= ${B.tri}`, 48) +
        w(u4, 1, 826, `${B.k}π − ${B.tri}`) +
        w(u4 + 1, 1, 902, `= ${B.k}(π − 2)`, W.GREEN_D, 58);
      s +=
        w(v1, 2, 670, `${C.r}² = ${C.k}`) +
        w(v2, 2, 770, `${C.k} × (4 − π)`) +
        w(v3, 2, 890, `= ${C.area} cm²`, W.GREEN_D, 60);
      s += HUD.banner(t, 0.4, 'Your turn', { x: 960, y: 480, size: 110, out: a0 - 0.3 });
      s += HUD.pauseCard(t, tPause, 5, 960, 765);
      return s;
    },
  });
})();
