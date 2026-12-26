// Scene 6, your turn, exam style [7]: (a) one rectangle, 9 x 14 = 126 cm2; (b) two ends, base 14, height
// 5: 70 cm2; (c) 10-24-26 ends, 3 long: 240 + 180 = 420 cm2. A 5-second pause first. Board mode: three
// columns, each answer under its question.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Wrap;
  const { partA: A, partB: B, partC: C } = D;
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a0 = S.said('Part a'),
        aL = S.said('is fourteen centimetres long'),
        aS = S.said('One side of its'),
        aW = S.said('Work out the area'),
        b0 = S.said('Part b'),
        bB = S.said('a base of fourteen'),
        bH = S.said('and a height of five'),
        bW = S.said('Work out the total'),
        c0 = S.said('Part c'),
        cL = S.said('a prism is three'),
        cS = S.said('with sides of ten'),
        cW = S.said('Work out its surface'),
        tPause = S.said('work it out.') + 0.8,
        a1 = S.said('Nine times fourteen'),
        b1 = S.said('A half, times fourteen'),
        b2 = S.said('Two of them make'),
        c1 = S.said('A half, times ten'),
        c2 = S.said('Two make'),
        c3 = S.said('The rectangles are'),
        c4 = S.said('That is one hundred'),
        c5 = S.said('The total is');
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
        s += ink(t, a + 0.5, X[i] + CW - 28, 178, `[${[1, 2, 4][i]}]`, {
          anchor: 'end',
          size: 38,
          fill: W.INK2,
        });
      });
      const q = (a, i, y, l) => ink(t, a, X[i] + 28, y, l, { size: 42 });
      const w = (a, i, y, l, col = W.INK, size = 58) => ink(t, a, X[i] + 28, y, l, J(size, col));
      const at = (a, F, p, dx, dy, text, anchor = 'middle', col = W.INK) => {
        const [x, y] = F.P(...p);
        return ink(t, a, x + dx, y + dy, text, { anchor, ...J(38, col) });
      };
      const show = (a, svg) => `<g opacity="${W.fadeIn(t, a, 0.4).toFixed(3)}">${svg}</g>`;
      const G = W.GREEN_D;
      s += q(aW, 0, 238, 'Area of this rectangle?');
      const FA = Wrap.frame(X[0] + 60, 540, 23);
      // the triangle is only a sketch; the 9 cm side runs up the right of it
      const ta = 4.6,
        TA = [
          [0, 0],
          [9, 0],
          [ta, Math.sqrt(A.side ** 2 - (9 - ta) ** 2)],
        ];
      s += show(a0 + 0.6, Wrap.prism(FA, TA, 0, A.l, { front: '#D9ECF8', side: '#FFE08A', sw: 4 }));
      s += at(aL, FA, [9, 0, A.l / 2], 22, 36, `${A.l} cm`, 'start');
      s += at(aS + 1, FA, [6.8, TA[2][1] / 2], -12, 18, `${A.side} cm`, 'end');
      s += at(aW, FA, [6.8, TA[2][1] / 2, A.l / 2], 0, 10, '?', 'middle', W.RED_D);
      s += q(bW, 1, 238, 'Area of the two ends?');
      const FB = Wrap.frame(X[1] + 60, 520, 23);
      s += show(
        b0 + 0.6,
        Wrap.prism(FB, Wrap.tri(B.b, B.h), 0, 10, {
          hidden: true,
          front: '#FFE08A',
          side: '#D9ECF8',
          sw: 4,
        }),
      );
      s += at(bB, FB, [B.b / 2, 0], 0, 42, `${B.b} cm`);
      s += Wrap.seg(t, bH, FB, [B.b / 2, 0, 0], [B.b / 2, B.h, 0], {
        col: W.INK,
        sw: 5,
        dash: '12 9',
      });
      s += at(bH, FB, [B.b / 2, 0.8], 10, 0, `${B.h} cm`, 'start');
      s += q(cW, 2, 238, 'Surface area?');
      const FC = Wrap.frame(X[2] + 122, 510, 14.8);
      s += show(
        c0 + 0.6,
        Wrap.prism(FC, Wrap.tri(C.q, C.p, 0), 0, C.l, { front: '#D9ECF8', side: '#A9CFEA', sw: 4 }),
      );
      s += Wrap.right(t, cS, FC, 0, 0, { size: 22, sw: 4 });
      s += at(cS + 0.4, FC, [0, C.p / 2], -6, 12, `${C.p} cm`, 'end');
      s += at(cS + 1, FC, [C.q / 2, 0], 0, 42, `${C.q} cm`);
      s += at(cS + 1.8, FC, [C.q / 2, C.p / 2], -40, 40, `${C.e} cm`);
      s += at(cL, FC, [C.q, 0, C.l], 0, 40, `${C.l} cm`, 'middle');
      s += `<path d="${X.map((x) => `M ${x + 28} 594 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, a1).toFixed(3)}"/>`;
      s +=
        w(a1, 0, 710, `${A.side} × ${A.l}`, W.SKY_D, 68) +
        w(a1 + 1.4, 0, 850, `= ${A.area} cm²`, G, 80);
      s += w(b1, 1, 690, `½ × ${B.b} × ${B.h} = ${B.end} cm²`, W.INK, 52);
      s += w(b2, 1, 780, `2 × ${B.end}`, W.SKY_D) + w(b2 + 1, 1, 880, `= ${B.ends} cm²`, G, 74);
      s += w(c1, 2, 652, `½ × ${C.p} × ${C.q} = ${C.end} cm²`, W.INK, 48);
      s += w(c2, 2, 712, `2 × ${C.end} = ${C.ends} cm²`, W.INK, 48);
      s +=
        w(c3, 2, 776, `${C.rects.join(' + ')}`, W.SKY_D, 44) +
        ink(t, c4, X[2] + 308, 776, `= ${C.sum} cm²`, J(44, W.SKY_D));
      s += w(c5, 2, 836, `${C.ends} + ${C.sum}`, W.INK, 48);
      s += w(c5 + 1, 2, 906, `= ${C.total} cm²`, G, 66);
      s += HUD.pauseCard(t, tPause, 5, 960, 760);
      return s;
    },
  });
})();
