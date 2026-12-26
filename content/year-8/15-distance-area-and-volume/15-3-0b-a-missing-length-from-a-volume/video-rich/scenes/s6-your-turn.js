// Scene 6, your turn, exam style [8]: (a) 132 / 11 = 12 cm2; (b) triangle 9 by 6, V = 270: length 10
// cm; (c) a trough 30 across, 60 long, 18 litres: 20 cm deep. A 5-second pause first. Board mode: three
// columns, each answer under its question.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Beach;
  const { cross: Cr, partA: A, partB: B, partC: C } = D;
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a0 = S.said('Part a'),
        aV = S.said('a volume of one'),
        aL = S.said('It is eleven'),
        aW = S.said('Work out the area'),
        b0 = S.said('Part b'),
        bV = S.said('a volume of two'),
        bB = S.said('Its triangle has'),
        bH = S.said('and a height of six'),
        bW = S.said('Work out its length'),
        c0 = S.said('Part c'),
        cB = S.said('It is thirty'),
        cL = S.said('and sixty centimetres long'),
        cV = S.said('It holds'),
        cW = S.said('How deep is it'),
        tPause = S.said('work it out.') + 0.8,
        a1 = S.said('One hundred and thirty-two divided'),
        b1 = S.said('A half, times nine'),
        b2 = S.said('Two hundred and seventy divided'),
        c1 = S.said('Eighteen litres is'),
        c2 = S.said('Divide by sixty'),
        c3 = S.said('Half of thirty'),
        c4 = S.said('Three hundred divided'),
        c5 = S.said('It is twenty');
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
        s += ink(t, a + 0.5, X[i] + CW - 28, 178, `[${[1, 3, 4][i]}]`, {
          anchor: 'end',
          size: 38,
          fill: W.INK2,
        });
      });
      const q = (a, i, y, l) => ink(t, a, X[i] + 28, y, l, { size: 42 });
      const w = (a, i, y, l, col = W.INK, size = 56) => ink(t, a, X[i] + 28, y, l, J(size, col));
      const at = (a, F, p, dx, dy, text, anchor = 'middle', col = W.INK) => {
        const [x, y] = F.P(...p);
        return ink(t, a, x + dx, y + dy, text, { anchor, ...J(38, col) });
      };
      const show = (a, svg) => `<g opacity="${W.fadeIn(t, a, 0.4).toFixed(3)}">${svg}</g>`;
      const G = W.GREEN_D;
      s += q(aW, 0, 238, 'Area of the cross-section?');
      const FA = Beach.frame(X[0] + 70, 536, 36);
      const lean = (Cr.b - Cr.a) / 2;
      s += show(
        a0 + 0.6,
        Beach.prism(
          FA,
          [
            [0, 0],
            [Cr.b, 0],
            [Cr.b - lean, Cr.h],
            [lean, Cr.h],
          ],
          0,
          A.l,
          { front: '#FFE08A', side: '#A9CFEA', sw: 4 },
        ),
      );
      s += at(aV, FA, [Cr.b * 0.75, Cr.h * 0.62, A.l / 2], 0, 0, `${A.volume} cm³`);
      s += at(aL, FA, [Cr.b, 0, A.l / 2], 22, 36, `${A.l} cm`, 'start');
      s += at(aW, FA, [Cr.b / 2, Cr.h * 0.4], 0, 0, '?', 'middle', W.RED_D);
      s += q(bW, 1, 238, 'Work out the length.');
      const FB = Beach.frame(X[1] + 60, 520, 30);
      s += show(
        b0 + 0.6,
        Beach.prism(FB, Beach.tri(B.b, B.h), 0, B.l, { front: '#D9ECF8', side: '#A9CFEA', sw: 4 }),
      );
      s += at(bV, FB, [B.b * 0.76, B.h * 0.5, B.l / 2], 6, 10, `${B.volume} cm³`);
      s += at(bB, FB, [B.b / 2, 0], 0, 42, `${B.b} cm`);
      s += Beach.seg(t, bH, FB, [B.b / 2, 0, 0], [B.b / 2, B.h, 0], {
        col: W.INK,
        sw: 5,
        dash: '12 9',
      });
      s += at(bH, FB, [1.6, B.h * 0.62], -14, 0, `${B.h} cm`);
      s += at(bW, FB, [B.b, 0, B.l / 2], 20, 36, 'l = ?', 'start', W.RED_D);
      s += q(cW, 2, 238, 'How deep is it?');
      const FC = Beach.frame(X[2] + 72, 540, 6.4);
      s += show(
        c0 + 0.6,
        Beach.prism(
          FC,
          [
            [C.b / 2, 0],
            [C.b, C.h],
            [0, C.h],
          ],
          0,
          C.l,
          { front: '#C3CEDA', side: ['#93A3B5', '#7CC4F2', '#93A3B5'], sw: 4 },
        ),
      );
      s += at(cB, FC, [C.b / 2, C.h], 50, -16, `${C.b} cm`);
      s += at(cL, FC, [C.b / 2, 0, C.l / 2], 30, 40, `${C.l} cm`, 'start');
      s += at(cV, FC, [C.b, C.h, C.l * 0.55], -76, -4, `${C.litres} litres`);
      s += Beach.seg(t, cW, FC, [C.b / 2, C.h, 0], [C.b / 2, 0, 0], {
        col: W.RED_D,
        sw: 5,
        dash: '12 9',
      });
      s += at(cW, FC, [0, 6], 0, 0, 'h = ?', 'middle', W.RED_D);
      s += `<path d="${X.map((x) => `M ${x + 28} 600 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, a1).toFixed(3)}"/>`;
      s += w(a1, 0, 690, 'A = V ÷ l');
      s +=
        w(a1 + 0.5, 0, 780, `= ${A.volume} ÷ ${A.l}`, W.SKY_D) +
        w(a1 + 2, 0, 880, `= ${A.area} cm²`, G, 72);
      s += w(b1, 1, 690, `½ × ${B.b} × ${B.h} = ${B.area}`);
      s +=
        w(b2, 1, 780, `l = ${B.volume} ÷ ${B.area}`, W.SKY_D) +
        w(b2 + 2, 1, 880, `l = ${B.l} cm`, G, 72);
      s += w(c1, 2, 662, `${C.litres} litres = ${spaced(C.volume)} cm³`, W.INK, 46);
      s += w(c2, 2, 732, `${spaced(C.volume)} ÷ ${C.l} = ${C.area}`, W.INK, 50);
      s += w(c3, 2, 808, `${C.b / 2} × h = ${C.area}`, W.SKY_D, 54);
      s += w(c4 + 1, 2, 892, `h = ${C.h} cm`, G, 70);
      if (t > c5)
        s += `<rect x="${X[2] + 14}" y="826" width="366" height="88" rx="24" fill="none" stroke="${G}" stroke-width="5"/>`;
      s += HUD.pauseCard(t, tPause, 5, 960, 760);
      return s;
    },
  });
})();
