// Scene 8, your turn, exam style [8]: (a) 70 cm2 by 12 cm = 840 cm3; (b) 180 cm3, so 12 cm long;
// (c) 500 ÷ 64 is about 7.8: seven whole cubes. A 5-second pause before the answers.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Wrap;
  const { A, B1, B2, metal: M } = D;
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const a0 = S.said('Part a'),
        aL = S.said('A compound prism is twelve'),
        aR = S.said('The rectangle is ten centimetres'),
        aH = S.said('and four centimetres high'),
        aT = S.said('The triangle is six'),
        aW = S.said('Work out the volume'),
        b0 = S.said('Part b'),
        bH = S.said('a height of four'),
        bL = S.said('and a length of ten'),
        bN = S.said('Another triangular'),
        bB = S.said('Its base is six'),
        bQ = S.said('How long is it'),
        c0 = S.said('Part c'),
        cV = S.said('five hundred cubic'),
        cE = S.said('It is melted'),
        cQ = S.said('How many whole'),
        tPause = S.said('work it out.') + 0.8,
        r1 = S.said('The rectangle is ten times'),
        r2 = S.said('The triangle is a half'),
        r3 = S.said('Together'),
        r4 = S.said('Seventy times'),
        q0 = S.said('Part b', r1),
        q1 = S.said('The first triangle'),
        q2 = S.said('Eighteen times'),
        q3 = S.said('The second triangle'),
        q4 = S.said('One hundred and eighty divided'),
        z0 = S.said('Part c', r1),
        z1 = S.said('Four times four'),
        z2 = S.said('Five hundred divided'),
        z3 = S.said('So seven');
      let s = Board.board(t, { label: 'Exam practice' });
      const ans = t > r1 - 0.8;
      const on = [
        ans ? t < q0 - 0.2 : t < b0,
        ans ? t > q0 - 0.2 && t < z0 - 0.2 : t < c0,
        ans ? t > z0 - 0.2 : t < tPause,
      ];
      [a0, b0, c0].forEach((at, i) => {
        const k = W.fadeIn(t, at, 0.4);
        if (k <= 0) return;
        s += `<rect x="${X[i]}" y="112" width="${CW}" height="812" rx="24" fill="${on[i] ? '#FFFDF8' : '#F5F7FA'}" stroke="${on[i] ? W.BRASS : W.LINE}" stroke-width="${on[i] ? 4 : 2}" opacity="${k.toFixed(3)}"/>`;
        s +=
          ink(t, at, X[i] + 28, 176, `(${'abc'[i]})`, J(48)) +
          ink(t, at + 0.5, X[i] + CW - 28, 176, `[${[3, 3, 2][i]}]`, {
            anchor: 'end',
            size: 38,
            fill: W.INK2,
          });
      });
      const q = (at, i, y, text) => ink(t, at, X[i] + 28, y, text, { size: 37 });
      const w = (at, i, y, text, col = W.INK, size = 50) =>
        ink(t, at, X[i] + 28, y, text, J(size, col));
      const lab = (at, F, p, dx, dy, text, size = 38) => {
        const [x, y] = F.P(...p);
        return ink(t, at, x + dx, y + dy, text, { anchor: 'middle', ...J(size) });
      };
      const show = (at, g) => `<g opacity="${W.fadeIn(t, at, 0.4).toFixed(3)}">${g}</g>`;
      s += q(aW, 0, 234, 'Work out the volume.');
      const FA = Wrap.frame(X[0] + 104, 540, 22);
      s += show(a0 + 0.6, Carton.solid(FA, A));
      s +=
        lab(aL + 1, FA, [A.w, 0, A.l / 2], 62, 26, `${A.l} cm`) +
        lab(aR, FA, [A.w / 2, 0], 0, 40, `${A.w} cm`) +
        lab(aH, FA, [0, A.h / 2], -48, 12, `${A.h} cm`) +
        lab(aT + 0.6, FA, [0, A.h + A.r * 0.62], -8, 0, `${A.r} cm`);
      s += Wrap.seg(t, aT, FA, [A.w / 2, A.h, 0], [A.w / 2, A.h + A.r, 0], {
        col: W.INK,
        dash: '12 9',
        sw: 5,
      });
      s += q(bQ, 1, 234, 'The same volume. How long?');
      const FB = Wrap.frame(X[1] + 40, 385, 17),
        FC = Wrap.frame(X[1] + 40, 545, 17);
      s += show(b0 + 0.6, Wrap.prism(FB, Wrap.tri(B1.b, B1.h), 0, B1.l, { ...Carton.ROOF, sw: 4 }));
      s +=
        lab(b0 + 1.8, FB, [B1.b / 2, 0], 0, 36, `${B1.b} cm`, 34) +
        ink(t, bH, X[1] + 330, 330, `height ${B1.h} cm`, J(36)) +
        ink(t, bL, X[1] + 330, 378, `length ${B1.l} cm`, J(36));
      s += show(bN, Wrap.prism(FC, Wrap.tri(B2.b, B2.h), 0, B2.l, { ...Carton.BODY, sw: 4 }));
      s +=
        lab(bB, FC, [B2.b / 2, 0], 0, 36, `${B2.b} cm`, 34) +
        ink(t, bB + 1.2, X[1] + 330, 498, `height ${B2.h} cm`, J(36)) +
        ink(t, bQ, X[1] + 330, 546, 'length ? cm', J(36, W.RED_D));
      s += q(cQ, 2, 234, 'How many whole cubes?');
      const FM = Wrap.frame(X[2] + 40, 480, 20),
        FE = Wrap.frame(X[2] + 380, 480, 22);
      s +=
        show(
          c0 + 0.6,
          Wrap.prism(FM, Wrap.tri(10, 7), 0, 6, { front: '#C5CDD8', side: '#98A5B5', sw: 4 }),
        ) + ink(t, cV, X[2] + 44, 540, `${M.v} cm³`, J(44));
      s +=
        show(cE + 0.8, Carton.cube(FE, 0, M.e, { front: '#C5CDD8', side: '#98A5B5' })) +
        ink(t, cE + 1.4, X[2] + 384, 540, `${M.e} cm`, J(44));
      s += `<path d="${X.map((x) => `M ${x + 28} 612 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, r1).toFixed(3)}"/>`;
      s +=
        w(r1, 0, 676, `${A.w} × ${A.h} = ${A.rect} cm²`) +
        w(r2, 0, 744, `½ × ${A.w} × ${A.r} = ${A.tri} cm²`) +
        w(r3, 0, 812, `${A.rect} + ${A.tri} = ${A.front} cm²`) +
        w(r4, 0, 894, `${A.front} × ${A.l} = ${A.total} cm³`, W.GREEN_D, 58);
      s +=
        w(q1, 1, 676, `½ × ${B1.b} × ${B1.h} = ${B1.area} cm²`) +
        w(q2, 1, 744, `${B1.area} × ${B1.l} = ${B1.v} cm³`) +
        w(q3, 1, 812, `½ × ${B2.b} × ${B2.h} = ${B2.area} cm²`) +
        w(q4, 1, 894, `${B1.v} ÷ ${B2.area} = ${B2.l} cm`, W.GREEN_D, 58);
      s +=
        w(z1, 2, 676, `${M.e} × ${M.e} × ${M.e} = ${M.c} cm³`) +
        w(z2, 2, 744, `${M.v} ÷ ${M.c} ≈ ${M.about}`) +
        w(z3, 2, 812, 'round down', W.INK2, 46) +
        w(z3, 2, 894, `${M.n} whole cubes`, W.GREEN_D, 58);
      s += HUD.pauseCard(t, tPause, 5, 960, 765);
      return s;
    },
  });
})();
