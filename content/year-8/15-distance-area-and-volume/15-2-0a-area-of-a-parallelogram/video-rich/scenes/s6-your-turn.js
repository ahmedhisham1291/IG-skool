// Scene 6, your turn, exam style [7]: (a) base 14, sloping 7, height 6: 84 cm2; (b) area 108, height
// 9: base 12 m; (c) P 15 x 6 = 90, Q 12 x 8 = 96: Q by 6 cm2. A 5-second pause first. Board mode: the
// exam sheet, three columns, each figure drawn to its own scale and each answer under its question.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Gd;
  const { partA: A, partB: B, partC: C } = D;
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a0 = S.said('Part a'),
        aB = S.said('a base of fourteen'),
        aS = S.said('sloping sides'),
        aH = S.said('and a perpendicular'),
        aW = S.said('Work out its area'),
        b0 = S.said('Part b'),
        bA = S.said('an area of one'),
        bH = S.said('Its perpendicular height'),
        bW = S.said('Work out the length'),
        c0 = S.said('Part c'),
        cQ = S.said('Parallelogram Q has'),
        cW = S.said('Which has'),
        tPause = S.said('work it out.') + 0.8,
        a1 = S.said('Fourteen times six'),
        a2 = S.said('The seven is'),
        b1 = S.said('One hundred and eight divided'),
        b2 = S.said('The base is twelve'),
        c1 = S.said('For P'),
        c2 = S.said('For Q'),
        c3 = S.said('So Q is');
      const b01 = S.said('Part b', a1),
        c01 = S.said('Part c', a1);
      let s = Board.board(t, { label: 'Exam practice' });
      const answers = t > a1 - 0.4;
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
      const w = (a, i, y, l, col = W.SKY_D, size = 60) => ink(t, a, X[i] + 28, y, l, J(size, col));
      // one figure: base text below, height text beside its dashed line, optional sloping side
      const fig = (x, y, u, p, at, o) => {
        const F = Gd.frame(x, y, u);
        const k = W.fadeIn(t, at, 0.4);
        if (k <= 0) return '';
        const lab = (a, lx, ly, text, col = W.INK, anchor = 'middle') =>
          ink(t, a, lx, ly, text, { anchor, ...J(o.size || 42, col) });
        let r = Gd.poly(F, Gd.shape(p.b, p.h, p.lean), {
          fill: o.fill || '#D9ECF8',
          stroke: W.INK,
          sw: 5,
          op: k,
        });
        r += Gd.seg(t, o.tH, F, [p.lean, 0], [p.lean, p.h], { col: W.INK, sw: 5, dash: '14 11' });
        r += Gd.right(t, o.tH, F, p.lean, 0, { col: W.INK, sw: 4, size: 24 });
        r += lab(o.tB, F.X(p.b / 2), y + 48, o.base, o.bCol);
        r += lab(o.tH, F.X(p.lean) + 16, F.Y(p.h / 2) + 16, o.height, W.INK, 'start');
        if (o.slope) r += lab(o.tS, F.X(p.lean / 2) - 16, F.Y(p.h / 2) + 4, o.slope, W.INK, 'end');
        if (o.mid) r += lab(o.tM, F.X(p.b * 0.9), F.Y(p.h / 2) + 16, o.mid, W.GREEN_D);
        return r;
      };
      s += q(aW, 0, 244, 'Work out the area.');
      s += fig(X[0] + 98, 520, 25, A, a0 + 0.6, {
        tB: aB,
        tS: aS,
        tH: aH,
        base: `${A.b} cm`,
        height: `${A.h} cm`,
        slope: `${A.slope} cm`,
      });
      s += q(bW, 1, 244, 'Work out the base.');
      s += fig(X[1] + 76, 520, 26, { ...B, lean: 4 }, b0 + 0.6, {
        tB: bW,
        tH: bH,
        tM: bA,
        base: 'base = ?',
        bCol: W.RED_D,
        height: `${B.h} m`,
        mid: `${B.area} m²`,
      });
      s += q(cW, 2, 236, 'Which area is bigger?');
      s += q(cW + 1, 2, 288, 'By how much?');
      s += fig(X[2] + 20, 520, 16, C.p, c0 + 0.6, {
        tB: c0 + 1.6,
        tH: c0 + 3.2,
        base: `${C.p.b} cm`,
        height: `${C.p.h} cm`,
        size: 38,
      });
      s += fig(X[2] + 322, 520, 16, C.q, cQ, {
        tB: cQ + 1.2,
        tH: cQ + 2.8,
        base: `${C.q.b} cm`,
        height: `${C.q.h} cm`,
        size: 38,
        fill: '#F6E7C6',
      });
      s += ink(t, c0 + 0.6, X[2] + 226, 505, 'P', J(42, W.SKY_D));
      s += ink(t, cQ, X[2] + 478, 505, 'Q', J(42, W.BRASS_D));
      s += `<path d="${X.map((x) => `M ${x + 28} 610 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, a1).toFixed(3)}"/>`;
      s += w(a1, 0, 690, 'A = b × h', W.INK);
      s +=
        w(a1 + 0.6, 0, 780, `= ${A.b} × ${A.h}`) +
        w(a1 + 2, 0, 870, `= ${A.area} cm²`, W.GREEN_D, 72);
      if (t > a2) {
        const x = X[0] + 98 + (A.lean / 2) * 25 - 16;
        s += `<path d="M ${x - 96} 448 L ${x + 4} 420" stroke="${W.RED_D}" stroke-width="8" stroke-linecap="round" opacity="${W.fadeIn(t, a2).toFixed(3)}"/>`;
      }
      s += w(b1 - 0.4, 1, 690, `${B.area} = b × ${B.h}`, W.INK);
      s +=
        w(b1 + 0.4, 1, 780, `b = ${B.area} ÷ ${B.h}`) +
        w(b2, 1, 870, `b = ${B.b} m`, W.GREEN_D, 72);
      s += w(c1, 2, 690, `P: ${C.p.b} × ${C.p.h} = ${C.p.area} cm²`, W.SKY_D, 52);
      s += w(c2, 2, 780, `Q: ${C.q.b} × ${C.q.h} = ${C.q.area} cm²`, W.BRASS_D, 52);
      s += w(c3, 2, 870, `Q, by ${C.more} cm²`, W.GREEN_D, 72);
      s += HUD.pauseCard(t, tPause, 5, 960, 740);
      return s;
    },
  });
})();
