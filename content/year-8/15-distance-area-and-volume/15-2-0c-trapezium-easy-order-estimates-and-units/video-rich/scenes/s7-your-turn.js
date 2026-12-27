// Scene 7, your turn, exam style [7]: (a) 5 and 8, height 4: halve the 4, 26 cm2; (b) 3.8, 6.2 and 5.1:
// about 25, exactly 25.5 cm2; (c) 30 mm, 5 cm, 6 cm: 24 cm2. A 5-second pause first. Three columns.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Hall;
  const { partA: A, partB: B, partBAbout: Bo, partC: C } = D;
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const a0 = S.said('Part a'),
        aP = S.said('parallel sides of five'),
        aH = S.said('The height is four'),
        aW = S.said('Work out the area'),
        aC = S.said('Choose the easiest'),
        b0 = S.said('Part b'),
        bP = S.said('parallel sides of three'),
        bH = S.said('The height is five'),
        bE = S.said('First estimate'),
        bX = S.said('Then use a calculator'),
        c0 = S.said('Part c'),
        cP = S.said('parallel sides of thirty'),
        cH = S.said('The height is six'),
        cW = S.said('Work out the area, in'),
        tPause = S.said('work it out.') + 0.8,
        a1 = S.said('Five plus eight'),
        a2 = S.said('Halve the height'),
        a3 = S.said('Half of four'),
        a4 = S.said('Thirteen times'),
        b1 = S.said('Four plus six'),
        b2 = S.said('Ten times five'),
        b3 = S.said('Half of fifty'),
        b4 = S.said('Three point eight plus'),
        b5 = S.said('Half of ten'),
        b6 = S.said('Five times five'),
        c1 = S.said('Thirty millimetres is'),
        c2 = S.said('Three plus five'),
        c3 = S.said('Half of eight'),
        c4 = S.said('Four times six');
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
        s += ink(t, a + 0.5, X[i] + CW - 28, 178, `[${[2, 3, 2][i]}]`, {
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
        return (
          r + ink(t, o.tH, F.X(p.lean) + 13, F.Y(p.h / 2) + 16, o.height, J(34, o.hCol || W.INK))
        );
      };
      const mark = (p, u, x, at, tP, tH, top, bottom, height, fill) => {
        const F = Hall.frame(x - (p.b * u) / 2, 520, u);
        return fig(F, p, { at, tP, tH, top, bottom, height, fill });
      };
      const cx = (i) => X[i] + CW / 2;
      s += q(aW, 0, 238, 'Work out the area.') + q(aC, 0, 288, 'Halve the easy number.');
      s += mark(A, 42, cx(0), a0 + 0.6, aP, aH, `${A.a} cm`, `${A.b} cm`, `${A.h} cm`);
      s += q(bE, 1, 238, 'Estimate (1 s.f.).') + q(bX, 1, 288, 'Then the exact area.');
      s += mark(B, 32, cx(1), b0 + 0.6, bP, bH, `${B.a} cm`, `${B.b} cm`, `${B.h} cm`, '#FBE9BF');
      s += q(cW, 2, 238, 'Work out the area in cm².');
      s += mark(C, 31, cx(2), c0 + 0.6, cP, cH, '30 mm', `${C.b} cm`, `${C.h} cm`, '#CDE8D4');
      s += `<path d="${X.map((x) => `M ${x + 28} 586 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, a1).toFixed(3)}"/>`;
      s += w(a1, 0, 654, `${A.a} + ${A.b} = ${A.sum} cm`);
      s +=
        w(a2, 0, 732, `${A.h} is even`, W.INK2, 50) + w(a3, 0, 810, `½ × ${A.h} = ${A.halfH} cm`);
      s += w(a4, 0, 896, `${A.sum} × ${A.halfH} = ${A.area} cm²`, W.GREEN_D, 62);
      s +=
        w(b1, 1, 640, `${Bo.a} + ${Bo.b} = ${Bo.sum} cm`, W.INK, 46) +
        w(b2, 1, 696, `${Bo.sum} × ${Bo.h} = ${Bo.all} cm²`, W.INK, 46);
      s += w(b3, 1, 756, `estimate:  about ${Bo.area} cm²`, W.SKY_D, 46);
      s +=
        w(b4, 1, 818, `${B.a} + ${B.b} = ${B.sum} cm`, W.INK, 42) +
        ink(t, b5, X[1] + 405, 818, `½: ${B.half} cm`, J(38));
      s += w(b6, 1, 896, `${B.half} × ${B.h} = ${B.area} cm²`, W.GREEN_D, 60);
      s +=
        w(c1, 2, 654, `30 mm = ${C.a} cm`, W.SKY_D) +
        w(c2, 2, 732, `${C.a} + ${C.b} = ${C.sum} cm`);
      s +=
        w(c3, 2, 810, `½ × ${C.sum} = ${C.half} cm`) +
        w(c4, 2, 896, `${C.half} × ${C.h} = ${C.area} cm²`, W.GREEN_D, 62);
      s += HUD.pauseCard(t, tPause, 5, 960, 760);
      return s;
    },
  });
})();
