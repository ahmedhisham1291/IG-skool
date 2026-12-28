// Scene 8, your turn, exam style [9]: (a) a rectangle and a semicircle, 68.1 cm2; (b) a square with a
// circle cut out, 71.7 m2; (c) an L with a missing length, 87 cm2. A 5-second pause first.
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
        a1 = S.said('A rectangle is'),
        a2 = S.said('A semicircle is joined'),
        a3 = S.said('Work out the total'),
        b0 = S.said('Part b'),
        b1 = S.said('A square has'),
        b2 = S.said('A circle with'),
        b3 = S.said('Work out the shaded'),
        c0 = S.said('Part c'),
        c1 = S.said('Work out the area of this'),
        tPause = S.said('work it out.') + 0.8,
        r0 = S.said('Part a', tPause),
        r1 = S.said('The rectangle is fifty-four'),
        r2 = S.said('The diameter is six'),
        r3 = S.said('The semicircle is fourteen'),
        r4 = S.said('Altogether'),
        u0 = S.said('Part b', tPause),
        u1 = S.said('The square is'),
        u2 = S.said('The circle is twenty-eight'),
        u3 = S.said('Subtract, and'),
        v0 = S.said('Part c', tPause),
        v1 = S.said('The missing height'),
        v2 = S.said('Five times'),
        v3 = S.said('Thirteen times'),
        v4 = S.said('Together, eighty-seven');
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
          ink(t, at + 0.5, X[i] + CW - 28, 176, `[${[3, 3, 3][i]}]`, {
            anchor: 'end',
            size: 38,
            fill: W.INK2,
          });
      });
      const q = (at, i, text, y = 236) => ink(t, at, X[i] + 28, y, text, { size: 37 });
      const mid = (i) => X[i] + CW / 2;
      const lab = (at, x, y, text, col) =>
        ink(t, at, x, y, text, { anchor: 'middle', ...J(42, col) });
      // (a) 9 by 6 and a semicircle on a side of 6
      const ua = 27,
        ax = X[0] + 110,
        ay = 330;
      const ka = W.fadeIn(t, a1, 0.4);
      s += Bot.rect(ax, ay, A.w * ua, A.h * ua, { fill: '#CDE4F5', op: ka });
      s += Bot.dome(ax + A.w * ua, ay, A.h * ua, 'right', {
        fill: '#CDE4F5',
        op: W.fadeIn(t, a2, 0.4),
      });
      s +=
        lab(a1 + 0.8, ax + (A.w * ua) / 2, ay + A.h * ua + 46, `${A.w} cm`) +
        lab(a1 + 1.6, ax - 52, ay + (A.h * ua) / 2 + 14, `${A.h} cm`) +
        q(a3, 0, 'Total area, to 1 d.p.?');
      // (b) 10 by 10 with a circle of radius 3 cut out
      const ub = 25,
        bx = mid(1) - 5 * ub,
        by = 272;
      s += Bot.rect(bx, by, B.s * ub, B.s * ub, { fill: '#F2C2BA', op: W.fadeIn(t, b1, 0.4) });
      s += Circ.circle(mid(1), by + 5 * ub, B.r * ub, {
        fill: '#FFFFFF',
        op: W.fadeIn(t, b2, 0.4),
      });
      s +=
        Circ.line(t, b2 + 0.5, mid(1), by + 5 * ub, mid(1) + B.r * ub, by + 5 * ub, {
          sw: 6,
          dot: true,
        }) + lab(b2 + 0.8, mid(1) + 34, by + 5 * ub - 14, `${B.r} m`);
      s +=
        lab(b1 + 1, mid(1), by + B.s * ub + 42, `${B.s} m`) + q(b3, 1, 'Shaded area, to 1 d.p.?');
      // (c) the L with its given measures
      const uc = 21,
        cx = mid(2) - 6.5 * uc,
        cy = 520;
      s +=
        Bot.bend(cx, cy, uc, C, { fill: '#CDE8D4', op: W.fadeIn(t, c1, 0.4) }) + q(c1, 2, 'Area?');
      s +=
        lab(c1 + 0.4, mid(2), cy + 42, `${C.w} cm`) +
        lab(c1 + 0.8, cx + C.w * uc + 58, cy - (C.b * uc) / 2 + 14, `${C.b} cm`);
      s +=
        lab(c1 + 1.2, cx + (C.a * uc) / 2, cy - C.h * uc - 12, `${C.a} cm`) +
        lab(c1 + 1.6, cx - 62, cy - (C.h * uc) / 2 + 14, `${C.h} cm`);
      s += Circ.line(t, v1, cx - 14, cy - C.b * uc, cx + C.a * uc + 14, cy - C.b * uc, {
        col: '#C23B3B',
        sw: 5,
        dash: '14 10',
      });
      const k = W.fadeIn(t, r0, 0.4);
      s += `<path d="${X.map((x) => `M ${x + 28} 592 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${k.toFixed(3)}"/>`;
      const w = (at, i, y, text, col = W.INK, size = 48) =>
        Circ.math(t, at, X[i] + 28, y, text, size, col);
      s +=
        w(r1, 0, 656, `${A.w} × ${A.h} = ${A.A}`) +
        w(r2, 0, 724, `r = ${A.h} ÷ 2 = ${A.r}`) +
        w(r3, 0, 812, `{1|2} × π × ${A.r}² = ${A.B}`) +
        w(r4, 0, 902, `= ${A.all} cm²`, W.GREEN_D, 60);
      s +=
        w(u1, 1, 664, `${B.s} × ${B.s} = ${B.A}`) +
        w(u2, 1, 750, `π × ${B.r}² = ${B.B}`) +
        w(u3, 1, 836, `${B.A} − ${B.B}`) +
        w(u3 + 1, 1, 906, `= ${B.all} m²`, W.GREEN_D, 60);
      s +=
        w(v1, 2, 656, `${C.h} − ${C.b} = ${C.up}`) +
        w(v2, 2, 734, `${C.a} × ${C.up} = ${C.A}`) +
        w(v3, 2, 812, `${C.w} × ${C.b} = ${C.B}`) +
        w(v4, 2, 902, `= ${C.all} cm²`, W.GREEN_D, 60);
      s += HUD.banner(t, 0.4, 'Your turn', { x: 960, y: 480, size: 110, out: a0 - 0.3 });
      s += HUD.pauseCard(t, tPause, 5, 960, 765);
      return s;
    },
  });
})();
