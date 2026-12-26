// Scene 7, your turn, exam style [7]: (a) 5 and 13, height 6, sloping 10: 54 cm2; (b) two identical
// trapezia make a parallelogram of 120 cm2, one is 60 cm2; (c) a parallelogram of 40 m2 and a
// trapezium of 45 m2: 5 m2 apart. A 5-second pause first. Three columns, answers underneath.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Hall;
  const { partA: A, partB: B, partC: C } = D;
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const a0 = S.said('Part a'),
        aP = S.said('parallel sides of five'),
        aH = S.said('The perpendicular height is six'),
        aS = S.said('The sloping side'),
        aW = S.said('Work out the area'),
        b0 = S.said('Part b'),
        bB = S.said('The parallelogram has'),
        bH = S.said('and a height of eight'),
        bW = S.said('Work out the area of one'),
        c0 = S.said('Part c'),
        cH = S.said('and a height of five'),
        cT = S.said('A trapezium has parallel sides of six'),
        cS = S.said('and the same height'),
        cW = S.said('What is the difference'),
        tPause = S.said('work it out.') + 0.8,
        a1 = S.said('Five plus thirteen'),
        a2 = S.said('Half of eighteen'),
        a3 = S.said('Nine times six'),
        a4 = S.said('We did not need'),
        b1 = S.said('Fifteen times'),
        b2 = S.said('That is two trapezia'),
        b3 = S.said('So one is'),
        c1 = S.said('The parallelogram is eight'),
        c2 = S.said('For the trapezium'),
        c3 = S.said('Half of that'),
        c4 = S.said('Nine times five'),
        c5 = S.said('The difference is');
      const b01 = S.said('Part b', a1),
        c01 = S.said('Part c', a1);
      let s = Board.board(t, { label: 'Exam practice' });
      const answers = t > a1 - 0.8;
      const on = [
        answers ? t < b01 - 0.2 : t < b0,
        answers ? t > b01 - 0.2 && t < c01 - 0.2 : t < c0,
        answers ? t > c01 - 0.2 : t < tPause,
      ];
      [a0, b0, c0].forEach((a, i) => {
        const k = W.fadeIn(t, a, 0.4);
        if (k <= 0) return;
        s += `<rect x="${X[i]}" y="112" width="${CW}" height="812" rx="24" fill="${on[i] ? '#FFFDF8' : '#F5F7FA'}" stroke="${on[i] ? W.BRASS : W.LINE}" stroke-width="${on[i] ? 4 : 2}" opacity="${k.toFixed(3)}"/>`;
        s += ink(t, a, X[i] + 28, 178, `(${'abc'[i]})`, J(48));
        s += ink(t, a + 0.5, X[i] + CW - 28, 178, `[${[2, 2, 3][i]}]`, {
          anchor: 'end',
          size: 38,
          fill: W.INK2,
        });
      });
      const q = (a, i, y, l) => ink(t, a, X[i] + 28, y, l, { size: 42 });
      const w = (a, i, y, l, col = W.INK, size = 54) => ink(t, a, X[i] + 28, y, l, J(size, col));
      const fig = (F, p, o) => {
        const k = W.fadeIn(t, o.at, 0.4);
        if (k <= 0) return '';
        const lab = (a, x, y, text, col = W.INK, anchor = 'middle') =>
          ink(t, a, x, y, text, { anchor, ...J(40, col) });
        let r = Hall.poly(F, Hall.trap(p.a, p.b, p.h, p.lean), {
          fill: o.fill || '#D9ECF8',
          stroke: W.INK,
          sw: 5,
          op: k,
        });
        if (p.lean > 0)
          r += Hall.seg(t, o.tH, F, [p.lean, 0], [p.lean, p.h], {
            col: W.INK,
            sw: 5,
            dash: '14 11',
          });
        r += Hall.right(t, o.tH, F, p.lean, 0, { col: W.INK, sw: 4, size: 24 });
        r += lab(o.tP, F.X(p.lean + p.a / 2), F.Y(p.h) - 16, o.top, W.SKY_D);
        r += lab(o.tP + 0.9, F.X(p.b / 2), F.Y(0) + 44, o.bottom, W.BRASS_D);
        return r + lab(o.tH, F.X(p.lean) + 16, F.Y(p.h / 2) + 16, o.height, o.hCol, 'start');
      };
      s += q(aW, 0, 238, 'Work out the area.');
      const FA = Hall.frame(X[0] + 80, 520, 31);
      s += fig(FA, A, {
        at: a0 + 0.6,
        tP: aP,
        tH: aH,
        top: `${A.a} cm`,
        bottom: `${A.b} cm`,
        height: `${A.h} cm`,
      });
      const sx = FA.X(9.5) + 26,
        sy = FA.Y(3) - 12;
      s += ink(t, aS, sx, sy, `${A.slope} cm`, J(40));
      if (t > a4)
        s += `<path d="M ${sx - 8} ${sy + 4} L ${sx + 104} ${sy - 28}" stroke="${W.RED_D}" stroke-width="8" stroke-linecap="round" opacity="${W.fadeIn(t, a4).toFixed(3)}"/>`;
      s += q(bW, 1, 238, 'Work out the area of one.');
      const FB = Hall.frame(X[1] + 60, 510, 25),
        shape = { a: 5, b: 10, h: 8, lean: 2.5 }; // drawn sides only: a + b = 15, the height is 8
      const kb = W.fadeIn(t, b0 + 0.8, 0.4);
      const o = { stroke: W.INK, sw: 5, op: kb };
      s += Hall.poly(FB, Hall.trap(shape.a, shape.b, shape.h), { ...o, fill: '#D9ECF8' });
      s += Hall.copy(FB, shape, 1, 1, { ...o, fill: '#FBE9BF' });
      s += Hall.seg(t, bH, FB, [2.5, 0], [2.5, 8], { col: W.INK, sw: 5, dash: '14 11' });
      s += Hall.right(t, bH, FB, 2.5, 0, { col: W.INK, sw: 4, size: 24 });
      s += ink(t, bH, FB.X(2.5) + 14, FB.Y(4) + 14, `${B.h} cm`, J(40));
      s += ink(t, bB, FB.X(7.5), FB.Y(0) + 46, `${B.base} cm`, {
        anchor: 'middle',
        ...J(40, W.BRASS_D),
      });
      s += q(cW, 2, 238, 'Difference in area?');
      const FC = Hall.frame(X[2] + 40, 336, 21),
        FD = Hall.frame(X[2] + 40, 524, 21),
        kc = W.fadeIn(t, c0 + 0.8, 0.4),
        kd = W.fadeIn(t, cT, 0.4);
      const pr = C.par,
        tz = C.trap;
      s += Hall.poly(
        FC,
        [
          [0, 0],
          [pr.base, 0],
          [pr.base + 2, pr.h - 1],
          [2, pr.h - 1],
        ].map(([x, y]) => [x, (y * pr.h) / (pr.h - 1)]),
        { stroke: W.INK, sw: 5, fill: '#CDE8D4', op: kc },
      );
      s += Hall.poly(FD, Hall.trap(tz.a, tz.b, tz.h), {
        stroke: W.INK,
        sw: 5,
        fill: '#D9ECF8',
        op: kd,
      });
      const cl = (at, x, y, text, col = W.INK, anchor = 'start') =>
        ink(t, at, x, y, text, { anchor, ...J(38, col) });
      s += cl(c0 + 1.6, FC.X(4), FC.Y(0) + 38, `${pr.base} m`, W.BRASS_D, 'middle');
      s +=
        Hall.seg(t, cH, FC, [2, 0], [2, pr.h], { col: W.INK, sw: 5, dash: '14 11' }) +
        Hall.right(t, cH, FC, 2, 0, { col: W.INK, sw: 4, size: 20 });
      s += cl(cH, FC.X(2) + 12, FC.Y(2.5) + 14, `${pr.h} m`);
      s +=
        cl(cT + 1.4, FD.X(6), FD.Y(tz.h) - 10, `${tz.a} m`, W.SKY_D, 'middle') +
        cl(cT + 2.4, FD.X(6), FD.Y(0) + 38, `${tz.b} m`, W.BRASS_D, 'middle');
      s +=
        Hall.seg(t, cS, FD, [tz.lean, 0], [tz.lean, tz.h], { col: W.INK, sw: 5, dash: '14 11' }) +
        Hall.right(t, cS, FD, tz.lean, 0, { col: W.INK, sw: 4, size: 20 });
      s += cl(cS, FD.X(tz.lean) + 12, FD.Y(2.5) + 14, `${tz.h} m`);
      s += `<path d="${X.map((x) => `M ${x + 28} 586 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, a1).toFixed(3)}"/>`;
      s += w(a1, 0, 654, `${A.a} + ${A.b} = ${A.sum} cm`);
      s += w(a2, 0, 732, `½ × ${A.sum} = ${A.sum / 2} cm`);
      s += w(a3, 0, 810, `A = ${A.sum / 2} × ${A.h}`, W.SKY_D);
      s += w(a3 + 1.2, 0, 894, `A = ${A.area} cm²`, W.GREEN_D, 70);
      s += w(b1, 1, 654, `${B.base} × ${B.h} = ${B.both} cm²`);
      s += w(b2, 1, 732, 'two trapezia', W.INK2, 50);
      s += w(b3, 1, 810, `½ × ${B.both}`, W.SKY_D);
      s += w(b3 + 0.7, 1, 894, `= ${B.one} cm²`, W.GREEN_D, 70);
      s += w(c1, 2, 650, `${pr.base} × ${pr.h} = ${pr.area} m²`);
      s += w(c2, 2, 722, `${tz.a} + ${tz.b} = ${tz.sum} m`);
      s += w(c3, 2, 772 + 10, `½ × ${tz.sum} = ${tz.sum / 2} m`, W.INK, 48);
      s += w(c4, 2, 842, `${tz.sum / 2} × ${tz.h} = ${tz.area} m²`);
      s += w(c5, 2, 908, `${tz.area} − ${pr.area} = ${C.diff} m²`, W.GREEN_D, 58);
      s += HUD.pauseCard(t, tPause, 5, 960, 760);
      return s;
    },
  });
})();
