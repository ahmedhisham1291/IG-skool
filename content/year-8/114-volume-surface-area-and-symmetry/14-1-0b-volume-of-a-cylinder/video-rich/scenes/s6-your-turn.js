// Scene 6, your turn, exam style: (a) r = 8, h = 5: 1005.3 cm3; (b) 340 cm3, h = 7: r = 3.9 cm; (c) a
// vase of about 1330 cm3 with a 216 cm3 cube and 1100 cm3 of water: 1316 cm3, so it stays in.
(() => {
  const W = Work;
  const { ink } = St;
  const { partA: A, partB: B, partC: C } = D;
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a0 = S.said('Part a'),
        aR = S.said('A cylinder has a radius'),
        aH = S.said('and a height of five'),
        aQ = S.said('Work out its volume'),
        b0 = S.said('Part b'),
        bV = S.said('A cylinder has a volume'),
        bH = S.said('and a height of seven'),
        bQ = S.said('Work out its radius'),
        c0 = S.said('Part c'),
        cR = S.said('A round vase'),
        cH = S.said('and a height of fourteen'),
        cC = S.said('Noha puts'),
        cW = S.said('Then she pours'),
        cQ = S.said('Will the water'),
        cM = S.said('One cubic'),
        tPause = S.end('work it out.') + 0.1,
        r0 = S.said('Ready'),
        a1 = S.said('Part a', r0),
        aV = S.said('One thousand and five'),
        b1 = S.said('Part b', r0),
        bD = S.said('Three hundred and forty', b1),
        b46 = S.said('is fifteen'),
        bA = S.said('The square root'),
        c1 = S.said('Part c', r0),
        cV = S.said('The vase holds'),
        cV2 = S.said('About one thousand'),
        cCu = S.said('The cube is'),
        cWa = S.said('The water is'),
        cT = S.said('Together'),
        cL = S.said('That is less'),
        cS = S.said('It stays in');
      let s = Board.board(t, { label: 'Exam practice' });
      const ans = t > a1 - 0.3;
      const on = [
        ans ? t < b1 : t < b0,
        ans ? t >= b1 && t < c1 : t >= b0 && t < c0,
        ans ? t >= c1 : t >= c0 && t < tPause,
      ];
      [a0, b0, c0].forEach((a, i) => {
        s += Tin.grp(
          W.fadeIn(t, a, 0.4),
          `<rect x="${X[i]}" y="100" width="${CW}" height="826" rx="24" fill="${on[i] ? '#FFFDF8' : '#F5F7FA'}" stroke="${on[i] ? W.BRASS : W.LINE}" stroke-width="${on[i] ? 5 : 2}"/>` +
            HUD.T(X[i] + 28, 164, `(${'abc'[i]})`, { anchor: 'start', ...Tin.J(50) }) +
            HUD.T(X[i] + CW - 28, 164, `[${[2, 3, 4][i]}]`, {
              anchor: 'end',
              fam: 'Inter',
              weight: 500,
              size: 38,
              fill: W.INK2,
            }),
        );
      });
      const q = (a, i, y, l) => ink(t, a, X[i] + 28, y, l, { size: 40 });
      const w = (a, i, y, l, col = W.INK, size = 54) =>
        ink(t, a, X[i] + 28, y, l, Tin.J(size, col));
      const lab = (a, x, y, l, anchor = 'middle', col = W.INK) =>
        ink(t, a, x, y, l, { anchor, ...Tin.J(44, col) });
      const show = (a, svg) => Tin.grp(W.fadeIn(t, a, 0.4), svg);
      // (a)
      s += q(aQ, 0, 226, 'Volume, to 1 d.p.?');
      const ax = X[0] + 330,
        ar = A.r * 21,
        ay = 500,
        ah = A.h * 21;
      s += show(aR, Tin.cyl(ax, ay, ar, ah, 'blue'));
      s += Tin.radius(t, aR + 0.6, ax, ay - ah, ar, { sw: 6 });
      s += lab(aR + 1, ax + 40, ay - ah - 60, `${A.r} cm`);
      s += Tin.dim(t, aH, ax - ar - 30, ay, ax - ar - 30, ay - ah);
      s += lab(aH + 0.3, ax - ar - 48, ay - ah / 2 + 16, `${A.h} cm`, 'end');
      // (b)
      s += q(bQ, 1, 226, 'Radius, to 1 d.p.?');
      const bx = X[1] + 330,
        br = 3.93 * 29,
        by = 530,
        bh = B.h * 29;
      s += show(bV, Tin.cyl(bx, by, br, bh, 'blue'));
      s += lab(bV + 1.2, bx, by - 56, `${B.volume} cm³`);
      s += Tin.dim(t, bH, bx - br - 30, by, bx - br - 30, by - bh);
      s += lab(bH + 0.3, bx - br - 48, by - bh / 2 + 16, `${B.h} cm`, 'end');
      s += Tin.radius(t, bQ, bx, by - bh, br, { sw: 6 });
      s += lab(bQ + 0.4, bx + br + 14, by - bh + 14, '?', 'start', W.RED_D);
      // (c): the vase, the cube and the water, to scale
      const v = 22,
        cx = X[2] + 300,
        cy = 560,
        cr = C.r * v,
        ch = C.h * v,
        cb = C.side * v;
      const lvl = K.ease.io(K.prog(t, cS - 0.2, 1.4)) * ((C.total / C.vase) * ch);
      let vase = `<path d="M ${cx - cr} ${cy - ch} V ${cy} A ${cr} ${cr * Tin.TILT} 0 0 0 ${cx + cr} ${cy} V ${cy - ch}" fill="#E8F2FA" stroke="${Tin.OUT}" stroke-width="5"/><ellipse cx="${cx}" cy="${cy - ch}" rx="${cr}" ry="${cr * Tin.TILT}" fill="#F5FAFE" stroke="${Tin.OUT}" stroke-width="5"/>`;
      const drop = K.ease.in(K.prog(t, cC + 0.6, 0.6));
      const cubeY = cy + 12 - (1 - drop) * 200;
      if (t > cC + 0.6)
        vase += `<rect x="${cx - cb / 2 - 10}" y="${cubeY - cb}" width="${cb}" height="${cb}" fill="#E8B53C" stroke="${Tin.OUT}" stroke-width="4"/><path d="M ${cx - cb / 2 - 10} ${cubeY - cb} l 22 -16 h ${cb} v ${cb} l -22 16 v ${-cb} Z M ${cx + cb / 2 - 10} ${cubeY - cb} l 22 -16" fill="#F6D27A" stroke="${Tin.OUT}" stroke-width="4" stroke-linejoin="round"/>`;
      if (lvl > 1)
        vase += `<path d="M ${cx - cr} ${cy - lvl} V ${cy} A ${cr} ${cr * Tin.TILT} 0 0 0 ${cx + cr} ${cy} V ${cy - lvl} A ${cr} ${cr * Tin.TILT} 0 0 1 ${cx - cr} ${cy - lvl} Z" fill="#3498DB" fill-opacity="0.45"/><ellipse cx="${cx}" cy="${cy - lvl}" rx="${cr}" ry="${cr * Tin.TILT}" fill="#7CC4F2" fill-opacity="0.7" stroke="#1C6FB7" stroke-width="3"/>`;
      s += show(cR, vase);
      s += Tin.radius(t, cR + 1, cx, cy - ch, cr, { sw: 6 });
      s += lab(cR + 1.4, cx + cr + 14, cy - ch + 14, `${C.r} cm`, 'start');
      s += Tin.dim(t, cH, cx - cr - 26, cy, cx - cr - 26, cy - ch);
      s += lab(cH + 0.3, cx - cr - 40, cy - ch / 2 + 16, `${C.h} cm`, 'end');
      s += lab(cC + 1.4, cx + cr + 14, cy - 60, `cube: ${C.side} cm`, 'start', W.BRASS_D);
      s += lab(cW, cx + cr + 14, cy - 150, 'water:', 'start', W.SKY_D);
      s += lab(cW + 0.5, cx + cr + 14, cy - 104, `${C.litres} litres`, 'start', W.SKY_D);
      s += q(cQ, 2, 212, 'Over the top?');
      s += lab(cM, X[2] + 300, 640, '1 cm³ = 1 ml', 'middle', W.INK2);
      // answers under each question
      s += w(a1 + 0.5, 0, 690, `π × ${A.r}² × ${A.h}`, W.INK, 62);
      s += w(aV, 0, 800, `= ${A.volume} cm³`, W.GREEN_D, 72);
      s += w(bD, 1, 676, `r² = ${B.volume} ÷ π ÷ ${B.h}`, W.INK, 54);
      s += w(b46, 1, 762, `= ${B.r2}…`, W.BRASS_D, 60);
      s += w(bA, 1, 876, `r = ${B.r} cm`, W.GREEN_D, 78);
      s += w(cV, 2, 696, `vase: π × ${C.r}² × ${C.h}`, W.INK, 42);
      s += w(cV2, 2, 746, `≈ ${C.vase} cm³`, W.INK, 46);
      s += w(cCu, 2, 800, `cube: ${C.side}³ = ${C.cube} cm³`, W.BRASS_D, 42);
      s += w(cWa, 2, 850, `water: ${C.water} cm³`, W.SKY_D, 42);
      s += w(cT, 2, 906, `${C.total} cm³`, W.INK, 48);
      s += St.ink(t, cL, X[2] + 250, 906, `< ${C.vase}:`, Tin.J(48));
      s += St.ink(t, cS, X[2] + 432, 906, 'stays in', Tin.J(38, W.GREEN_D));
      s += HUD.pauseCard(t, tPause, 5, 960, 770);
      return s;
    },
  });
})();
