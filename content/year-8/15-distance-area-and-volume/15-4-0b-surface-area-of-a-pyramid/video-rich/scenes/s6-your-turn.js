// Scene 6, your turn, exam style [9]: (a) one face, 16 and 11: 88 cm2; (b) 9 and 10: 81 + 180 = 261 cm2;
// (c) side 7, surface area 189: height of a face 10 cm. A 5-second pause first. Board mode: three
// columns, each answer under its question.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Pyr;
  const { partA: A, partB: B, partC: C } = D;
  const up = (q) => ({ ...q, up: Math.sqrt(q.h ** 2 - (q.a / 2) ** 2) });
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a0 = S.said('Part a'),
        aB = S.said('a base side of sixteen'),
        aH = S.said('The height of each sloping face is eleven'),
        aW = S.said('Work out the area'),
        b0 = S.said('Part b'),
        bB = S.said('a base side of nine'),
        bH = S.said('The height of each sloping face is ten'),
        bW = S.said('Work out its surface'),
        c0 = S.said('Part c'),
        cB = S.said('a base side of seven'),
        cA = S.said('Its surface area is'),
        cW = S.said('Work out the height'),
        tPause = S.said('work it out.') + 0.8,
        a1 = S.said('A half, times sixteen'),
        b1 = S.said('The base is eighty-one'),
        b2 = S.said('One triangle is'),
        b2a = S.said('That is forty-five'),
        b3 = S.said('Four make'),
        b4 = S.said('The total is'),
        c1 = S.said('The base is forty-nine'),
        c2 = S.said('That leaves'),
        c3 = S.said('so thirty-five'),
        c4 = S.said('A half, times seven'),
        c5 = S.said('h is ten');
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
        s += ink(t, a + 0.5, X[i] + CW - 28, 178, `[${[2, 3, 4][i]}]`, {
          anchor: 'end',
          size: 38,
          fill: W.INK2,
        });
      });
      const q = (a, i, y, l) => ink(t, a, X[i] + 28, y, l, { size: 42 });
      const w = (a, i, y, l, col = W.INK, size = 54) => ink(t, a, X[i] + 28, y, l, J(size, col));
      const G = W.GREEN_D;
      const fig = (at, F, p, tB, tH, height, hCol, lit) => {
        const k = W.fadeIn(t, at, 0.4);
        if (k <= 0) return '';
        let g = Pyr.solid(F, p, Pyr.NONE, 0, {
          col: { base: '#A9CFEA', front: lit ? '#FFE08A' : '#D9ECF8', right: '#A9CFEA' },
        });
        const [bx, by] = F.P(p.a / 2, 0),
          [hx, hy] = F.P(p.a / 4, p.up / 2, p.a / 4);
        g += Pyr.slope(t, tH, F, p, { col: W.RED_D, sw: 5, dash: '12 9' });
        g += Pyr.slopeMark(t, tH + 0.3, F, p, p.a * 0.08);
        g += ink(t, tB, bx, by + 42, `${p.a} cm`, { anchor: 'middle', ...J(38) });
        g += ink(t, tH, hx - 14, hy - 8, height, { anchor: 'end', ...J(38, hCol) });
        return `<g opacity="${k.toFixed(3)}">${g}</g>`;
      };
      s += q(aW, 0, 238, 'Area of one triangle?');
      s += fig(
        a0 + 0.6,
        Pyr.frame(X[0] + 74, 530, 17),
        up(A),
        aB + 0.6,
        aH,
        `${A.h} cm`,
        W.INK,
        true,
      );
      s += q(bW, 1, 238, 'Surface area?');
      s += fig(b0 + 0.6, Pyr.frame(X[1] + 110, 530, 25), up(B), bB + 0.6, bH, `${B.h} cm`, W.INK);
      s += q(cW, 2, 238, 'Height of each face?');
      s += fig(
        c0 + 0.6,
        Pyr.frame(X[2] + 130, 530, 25),
        up({ ...C }),
        cB + 0.6,
        cW,
        'h = ?',
        W.RED_D,
      );
      s += ink(t, cA, X[2] + CW - 24, 330, 'surface area', { anchor: 'end', ...J(36, W.INK2) });
      s += ink(t, cA, X[2] + CW - 24, 376, `${C.total} cm²`, { anchor: 'end', ...J(44) });
      s += `<path d="${X.map((x) => `M ${x + 28} 594 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, a1).toFixed(3)}"/>`;
      s +=
        w(a1, 0, 710, `½ × ${A.a} × ${A.h}`, W.SKY_D, 64) +
        w(a1 + 2, 0, 850, `= ${A.tri} cm²`, G, 84);
      s += w(b1, 1, 658, `${B.a} × ${B.a} = ${B.base} cm²`);
      s +=
        w(b2, 1, 730, `½ × ${B.a} × ${B.h}`, W.INK, 50) +
        ink(t, b2a, X[1] + 300, 730, `= ${B.tri} cm²`, J(50));
      s += w(b3, 1, 802, `4 × ${B.tri} = ${B.four} cm²`, W.SKY_D);
      s += w(b4, 1, 894, `= ${B.total} cm²`, G, 74);
      s += w(c1, 2, 646, `${C.a} × ${C.a} = ${C.base} cm²`, W.INK, 48);
      s += w(c2, 2, 706, `${C.total} − ${C.base} = ${C.four} cm²`, W.INK, 48);
      s += w(c3, 2, 766, `${C.four} ÷ 4 = ${C.tri} cm²`, W.SKY_D, 48);
      s += w(c4, 2, 824, `½ × ${C.a} × h = ${C.tri}`, W.INK, 46);
      s += w(c5, 2, 896, `h = ${C.h} cm`, G, 64);
      s += HUD.pauseCard(t, tPause, 5, 960, 760);
      return s;
    },
  });
})();
