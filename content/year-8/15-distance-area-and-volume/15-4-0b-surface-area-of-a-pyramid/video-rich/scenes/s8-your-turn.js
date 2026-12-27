// Scene 8, your turn, exam style [8]: (a) a square base, 476 cm2; (b) four faces the same, 62.4 m2;
// (c) backwards, the height of a face, 7 cm. A 5-second pause first.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Wrap;
  const { partA: A, partB: B, partC: C } = D;
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const a0 = S.said('Part a'),
        aB = S.said('A square-based pyramid has a base side of fourteen'),
        aH = S.said('The height of each', aB),
        aW = S.said('Sketch the net'),
        b0 = S.said('Part b'),
        bB = S.said('Each one has'),
        bH = S.said('and a height of five'),
        bW = S.said('Work out the surface', b0),
        c0 = S.said('Part c'),
        cB = S.said('A square-based pyramid has a base side of five'),
        cS = S.said('Its surface area'),
        cW = S.said('Work out the height'),
        tPause = S.said('work it out.') + 0.8,
        r0 = S.said('Part a', tPause),
        r1 = S.said('A is fourteen'),
        r2 = S.said('B is a half'),
        r3 = S.said('Four of them make two'),
        r4 = S.said('Altogether'),
        u0 = S.said('Part b', tPause),
        u1 = S.said('One face is'),
        u2 = S.said('Four of them make sixty-two'),
        v0 = S.said('Part c', tPause),
        v1 = S.said('The base is twenty-five'),
        v2 = S.said('Ninety-five take'),
        v3 = S.said('Seventy divided'),
        v4 = S.said('Half of five'),
        v5 = S.said('So the height');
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
          ink(t, at + 0.5, X[i] + CW - 28, 176, `[${[3, 2, 3][i]}]`, {
            anchor: 'end',
            size: 38,
            fill: W.INK2,
          });
      });
      const q = (at, i, text) => ink(t, at, X[i] + 28, 236, text, { size: 37 });
      const w = (at, i, y, text, col = W.INK, size = 50) =>
        ink(t, at, X[i] + 28, y, text, J(size, col));
      const lab = (at, F, p, dx, dy, text, col) => {
        const [x, y] = F.P(...p);
        return ink(t, at, x + dx, y + dy, text, { anchor: 'middle', ...J(40, col) });
      };
      const pyr = (at, F, p) =>
        t < at ? '' : Pyr.solid(F, p, { op: W.fadeIn(t, at, 0.4), col: Pyr.PAPER });
      const up = (at, F, p) =>
        Wrap.seg(t, at, F, [p.b / 2, 0, 0], [p.b / 2, p.up, p.b / 2], {
          col: W.INK,
          dash: '14 11',
          sw: 5,
        }) + Wrap.right(t, at, F, p.b / 2, 0, { size: 20, sw: 4 });
      const FA = Wrap.frame(X[0] + 128, 540, 18);
      s += pyr(aB, FA, A) + up(aH, FA, A) + q(aW, 0, 'Sketch the net. Surface area?');
      s +=
        lab(aB + 2, FA, [A.b / 2, 0], 0, 44, `${A.b} cm`) +
        lab(aH + 1.4, FA, [A.b * 0.25, A.up * 0.5, A.b / 4], -84, 0, `${A.f} cm`);
      // one face of the triangular-based pyramid, and the pyramid beside it
      const FB = Wrap.frame(X[1] + 40, 500, 34);
      s += q(bW, 1, '4 equal faces. Surface area?');
      if (t > b0)
        s +=
          Pyr.solid(FB, B, { op: W.fadeIn(t, b0 + 0.5, 0.4), col: Pyr.PAPER }) +
          (() => {
            const x = X[1] + 306,
              y = 500,
              u = 34;
            const k = W.fadeIn(t, bB, 0.4);
            return (
              `<g opacity="${k.toFixed(3)}">${Wrap.face(
                [
                  [x, y],
                  [x + B.b * u, y],
                  [x + (B.b * u) / 2, y - B.f * u],
                ],
                '#D9ECF8',
              )}</g>` +
              Pyr.dash(
                t,
                bH,
                [x + (B.b * u) / 2, y],
                [x + (B.b * u) / 2, y - B.f * u],
                W.INK,
                5,
                '14 11',
              ) +
              ink(t, bB + 0.8, x + (B.b * u) / 2, y + 44, `${B.b} m`, {
                anchor: 'middle',
                ...J(40),
              }) +
              ink(t, bH + 0.5, x + (B.b * u) / 2 + 56, y - 136, `${B.f} m`, {
                anchor: 'start',
                ...J(40),
              })
            );
          })();
      const FC = Wrap.frame(X[2] + 60, 540, 40);
      s += pyr(cB, FC, C) + q(cW, 2, 'Height of a sloping face?');
      s +=
        lab(cB + 2, FC, [C.b / 2, 0], 0, 44, `${C.b} cm`) +
        up(cW, FC, C) +
        lab(cW + 0.4, FC, [C.b * 0.25, C.up * 0.5, C.b / 4], -52, 0, '?', W.RED_D);
      s +=
        ink(t, cS, X[2] + 352, 330, 'surface area', J(36)) +
        ink(t, cS + 1, X[2] + 352, 380, `${C.total} cm²`, J(44));
      const k = W.fadeIn(t, r0, 0.4);
      s += `<path d="${X.map((x) => `M ${x + 28} 616 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${k.toFixed(3)}"/>`;
      s +=
        w(r1, 0, 684, `A = ${A.b} × ${A.b} = ${A.A} cm²`, W.INK, 46) +
        w(r2, 0, 750, `B = ½ × ${A.b} × ${A.f} = ${A.B} cm²`, W.INK, 42) +
        w(r3, 0, 816, `4 × ${A.B} = ${A.four} cm²`, W.INK, 46) +
        w(r4, 0, 894, `${A.A} + ${A.four} = ${A.total} cm²`, W.GREEN_D, 52);
      s +=
        w(u1, 1, 700, `½ × ${B.b} × ${B.f} = ${B.B} m²`, W.INK, 50) +
        w(u2, 1, 790, `4 × ${B.B}`, W.INK, 50) +
        w(u2 + 1.4, 1, 880, `= ${B.total} m²`, W.GREEN_D, 64);
      s +=
        w(v1, 2, 672, `${C.b} × ${C.b} = ${C.A}`, W.INK, 46) +
        w(v2, 2, 728, `${C.total} − ${C.A} = ${C.four}`, W.INK, 46) +
        w(v3, 2, 784, `${C.four} ÷ 4 = ${C.B}`, W.INK, 46) +
        w(v4, 2, 840, `${C.b / 2} × h = ${C.B}`, W.INK, 46) +
        w(v5, 2, 902, `h = ${C.f} cm`, W.GREEN_D, 58);
      s += HUD.pauseCard(t, tPause, 5, 960, 765);
      return s;
    },
  });
})();
