// Scene 7, your turn: (a) r = 6 cm, h = 9 cm: 565.5 cm2; (b) labels 28.27 cm by 10 cm cut from a
// sheet of 90 cm by 50 cm: 3 along and 5 up, 15 labels.
(() => {
  const W = Work;
  const { ink } = St;
  const { partA: A, label: B } = D;
  const X = [72, 772],
    CW = [676, 1076];
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const a0 = S.said('Part a'),
        aR = S.said('A closed cylinder'),
        aH = S.said('and a height of nine'),
        aQ = S.said('Work out its'),
        b0 = S.said('Part b'),
        bT = S.said('A tin is nine'),
        bH = S.said('and ten centimetres'),
        bL = S.said('Its label'),
        bS = S.said('Labels are cut'),
        bQ = S.said('What is the greatest'),
        tPause = S.end('work it out.') + 0.1,
        r0 = S.said('Ready'),
        a1 = S.said('Part a', r0),
        aC = S.said('One circle is'),
        aRe = S.said('The rectangle is'),
        aRv = S.said('three hundred and thirty-nine'),
        aS = S.said('Two circles and'),
        aV = S.said('make five'),
        b1 = S.said('Part b', r0),
        bO = S.said('One label is'),
        bOv = S.said('twenty-eight', b1),
        bHi = S.said('and ten centimetres', b1),
        bA = S.said('Along the'),
        bU = S.said('Up the'),
        bN = S.said('Three times five');
      let s = Board.board(t, { label: 'Exam practice' });
      const ans = t > a1 - 0.3;
      const on = [ans ? t < b1 : t < b0, ans ? t >= b1 : t >= b0 && t < tPause];
      [a0, b0].forEach((a, i) => {
        s += Tin.grp(
          W.fadeIn(t, a, 0.4),
          `<rect x="${X[i]}" y="100" width="${CW[i]}" height="826" rx="24" fill="${on[i] ? '#FFFDF8' : '#F5F7FA'}" stroke="${on[i] ? W.BRASS : W.LINE}" stroke-width="${on[i] ? 5 : 2}"/>` +
            HUD.T(X[i] + 28, 164, `(${'ab'[i]})`, { anchor: 'start', ...Tin.J(50) }) +
            HUD.T(X[i] + CW[i] - 28, 164, '[3]', {
              anchor: 'end',
              fam: 'Inter',
              weight: 500,
              size: 38,
              fill: W.INK2,
            }),
        );
      });
      const q = (a, i, y, l) => ink(t, a, X[i] + 120, y, l, { size: 42 });
      const w = (a, x, y, l, col = W.INK, size = 54) => ink(t, a, x, y, l, Tin.J(size, col));
      // (a)
      s += q(aQ, 0, 164, 'Surface area, to 1 d.p.?');
      const u = 24,
        ax = 430,
        ay = 520,
        ar = A.r * u,
        ah = A.h * u;
      s += Tin.grp(W.fadeIn(t, aR, 0.4), Tin.cyl(ax, ay, ar, ah, 'plain'));
      s += Tin.radius(t, aR + 1, ax, ay - ah, ar);
      s += Tin.mid(t, aR + 1.4, ax + 60, ay - ah - 54, `${A.r} cm`, 52);
      s += Tin.dim(t, aH, ax - ar - 32, ay, ax - ar - 32, ay - ah);
      s += Tin.mid(t, aH + 0.3, ax - ar - 110, ay - ah / 2 + 16, `${A.h} cm`, 50, W.SKY_D);
      s += w(aC, 100, 640, `circle: ${A.circle} cm²`, W.BRASS_D, 56);
      s +=
        w(aRe, 100, 716, `${A.around} × ${A.h}`, W.INK, 56) +
        w(aRv, 330, 716, `= ${A.side} cm²`, W.SKY_D, 56);
      s += w(aS, 100, 792, `2 × ${A.circle} + ${A.side}`, W.INK, 56);
      s += w(aV, 100, 890, `= ${A.total} cm²`, W.GREEN_D, 84);
      // (b): the tin with its label, and the sheet to scale
      s += q(bQ, 1, 164, 'The greatest number of labels?');
      const v = 13,
        tx = 890,
        ty = 470,
        tr = (B.d / 2) * 17,
        th = B.h * 17;
      s += Tin.grp(W.fadeIn(t, bT, 0.4), Tin.cyl(tx, ty, tr, th, t > bL ? 'blue' : 'tin'));
      s += Tin.dim(t, bT + 1, tx - tr, ty + 46, tx + tr, ty + 46, { col: W.RED_D });
      s += Tin.mid(t, bT + 1.3, tx, ty + 104, `${B.d} cm`, 48, W.RED_D);
      s += Tin.mid(t, bH, tx, ty - th / 2 + 26, `${B.h} cm`, 48, t > bL ? '#FFFFFF' : W.SKY_D);
      const X0 = 1050 + 40,
        Y0 = 270,
        SW = 7.9,
        kS = W.fadeIn(t, bS, 0.5);
      s += Tin.grp(
        kS,
        `<rect x="${X0}" y="${Y0}" width="${B.W * SW}" height="${B.H * SW}" fill="#FFFFFF" stroke="${Tin.OUT}" stroke-width="5"/>`,
      );
      s += Tin.mid(
        t,
        S.said('ninety centimetres'),
        X0 + (B.W * SW) / 2,
        Y0 - 24,
        `${B.W} cm`,
        50,
        W.INK,
      );
      s += Tin.mid(
        t,
        S.said('by fifty'),
        X0 - 6,
        Y0 + B.H * SW + 58,
        `${B.H} cm high`,
        46,
        W.INK,
      ).replace('middle', 'start');
      for (let j = 0; j < B.up; j++)
        for (let i = 0; i < B.across; i++) {
          const a = j === 0 ? bA + i * 0.45 : bU + (j - 1) * 0.35;
          s += Tin.grp(
            W.fadeIn(t, a, 0.3),
            `<rect x="${X0 + i * B.around * SW}" y="${Y0 + (B.up - 1 - j) * B.h * SW}" width="${B.around * SW}" height="${B.h * SW}" fill="${j === 0 ? '#7CC0EF' : Tin.PALE}" stroke="${Tin.OUT}" stroke-width="3"/>${HUD.T(X0 + (i + 0.5) * B.around * SW, Y0 + (B.up - 0.5 - j) * B.h * SW + 14, String(j * B.across + i + 1), Tin.J(42))}`,
          );
        }
      s +=
        w(bO, 800, 760, `label: π × ${B.d}`, W.INK, 54) +
        w(bOv, 1130, 760, `= ${B.around} cm`, W.RED_D, 54);
      s += w(bHi, 1430, 760, `by ${B.h} cm`, W.SKY_D, 54);
      s +=
        w(bA, 800, 836, `along: ${B.across}`, W.INK, 54) +
        w(bU, 1070, 836, `up: ${B.up}`, W.INK, 54);
      s += w(bN, 800, 910, `${B.across} × ${B.up} = ${B.n} labels`, W.GREEN_D, 76);
      s += HUD.pauseCard(t, tPause, 5, 960, 780);
      return s;
    },
  });
})();
