// Scene 6, your turn, exam style [7]: (a) 5 and 13, height 6, sloping 10: 54 cm2; (b) area 44, sides 4
// and 7: height 8 m; (c) a garden, 9 and 11, height 7: 70 m2 at 30 pounds, 2100 pounds. A 5-second
// pause first. Board mode: the exam sheet, three columns, each answer under its question.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Hall;
  const { partA: A, partB: B, partC: C } = D;
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a0 = S.said('Part a'),
        aP = S.said('parallel sides of five'),
        aH = S.said('Its perpendicular height is six'),
        aS = S.said('and its sloping'),
        aW = S.said('Work out its area'),
        b0 = S.said('Part b'),
        bA = S.said('an area of forty-four'),
        bP = S.said('Its parallel sides are four'),
        bW = S.said('Work out its perpendicular'),
        c0 = S.said('Part c'),
        cP = S.said('Its parallel sides are nine'),
        cH = S.said('and its height is seven'),
        cG = S.said('Grass costs'),
        cW = S.said('Work out the total'),
        tPause = S.said('work it out.') + 0.8,
        a1 = S.said('Five plus thirteen'),
        a2 = S.said('Half of eighteen'),
        a3 = S.said('Nine times six'),
        a4 = S.said('The ten is not'),
        b1 = S.said('Four plus seven'),
        b2 = S.said('Half of eleven'),
        b3 = S.said('Forty-four divided'),
        b4 = S.said('The height is eight'),
        c1 = S.said('Nine plus eleven'),
        c2 = S.said('Half of twenty'),
        c3 = S.said('Ten times seven'),
        c4 = S.said('Seventy times');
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
      s += q(bW, 1, 238, 'Work out the height.');
      const FB = Hall.frame(X[1] + 170, 520, 25);
      s += fig(
        FB,
        { ...B, lean: 1.5 },
        {
          at: b0 + 0.6,
          tP: bP,
          tH: bW,
          top: `${B.a} m`,
          bottom: `${B.b} m`,
          height: 'h = ?',
          hCol: W.RED_D,
        },
      );
      s += ink(t, bA, FB.X(6.6) + 8, FB.Y(3.4), `A = ${B.area} m²`, J(42, W.GREEN_D));
      s += q(cW, 2, 238, 'Work out the total cost.');
      s += fig(Hall.frame(X[2] + 40, 520, 28), C, {
        at: c0 + 0.6,
        tP: cP,
        tH: cH,
        top: `${C.a} m`,
        bottom: `${C.b} m`,
        height: `${C.h} m`,
        fill: '#CDE8D4',
      });
      s += ink(t, cG, X[2] + 368, 400, `${C.price} EGP`, J(48, W.BRASS_D));
      s += ink(t, cG + 0.6, X[2] + 368, 450, 'per m²', J(42, W.BRASS_D));
      s += `<path d="${X.map((x) => `M ${x + 28} 586 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, a1).toFixed(3)}"/>`;
      s += w(a1, 0, 654, `${A.a} + ${A.b} = ${A.sum}`);
      s += w(a2, 0, 732, `½ × ${A.sum} = ${A.sum / 2}`);
      s += w(a3, 0, 810, `A = ${A.sum / 2} × ${A.h}`, W.SKY_D);
      s += w(a3 + 1.2, 0, 894, `A = ${A.area} cm²`, W.GREEN_D, 70);
      s += w(b1, 1, 654, `${B.a} + ${B.b} = ${B.a + B.b}`);
      s += w(b2, 1, 732, `½ × ${B.a + B.b} = ${B.half}`);
      s += w(b3, 1, 810, `h = ${B.area} ÷ ${B.half}`, W.SKY_D);
      s += w(b4, 1, 894, `h = ${B.h} m`, W.GREEN_D, 70);
      s += w(c1, 2, 654, `${C.a} + ${C.b} = ${C.sum}`);
      s += w(c2, 2, 732, `½ × ${C.sum} = ${C.sum / 2}`);
      s += w(c3, 2, 810, `A = ${C.sum / 2} × ${C.h} = ${C.area} m²`, W.SKY_D);
      s += w(c4, 2, 894, `${C.area} × ${C.price} = ${C.cost} EGP`, W.GREEN_D, 50);
      s += HUD.pauseCard(t, tPause, 5, 960, 760);
      return s;
    },
  });
})();
