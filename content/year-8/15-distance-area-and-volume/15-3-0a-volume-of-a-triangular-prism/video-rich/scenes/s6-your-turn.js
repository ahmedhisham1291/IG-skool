// Scene 6, your turn, exam style [7]: (a) right-angled triangle 6, 8, 10, length 5: 120 cm3; (b) a
// planter 50 across, 30 deep, 80 long: 60 litres; (c) a cuboid 10 by 6 by 7 cut into two prisms: 210
// cm3. A 5-second pause first. Board mode: three columns, each answer under its question.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Camp;
  const { partA: A, partB: B, partC: C } = D;
  const big = '60 000'; // five digits, spaced as in the lesson's card
  if (Number(big.replace(' ', '')) !== B.volume) throw new Error('s6: ' + B.volume);
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a0 = S.said('Part a'),
        aS = S.said('The sides of the triangle'),
        aL = S.said('The prism is five'),
        aW = S.said('Work out its volume'),
        b0 = S.said('Part b'),
        bA = S.said('It is fifty'),
        bD = S.said('thirty centimetres deep'),
        bL = S.said('and eighty'),
        bW = S.said('How many litres'),
        c0 = S.said('Part c'),
        cC = S.said('It is cut'),
        cW = S.said('Work out the volume of one'),
        tPause = S.said('work it out.') + 0.8,
        a1 = S.said('The right angle'),
        a2 = S.said('A half, times six'),
        a3 = S.said('Twenty-four times'),
        b1 = S.said('A half, times fifty'),
        b2 = S.said('Times eighty'),
        b3 = S.said('Divide by one'),
        b4 = S.said('Sixty litres'),
        c1 = S.said('Ten times six'),
        c2 = S.said('Half of that');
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
      const at = (a, F, p, dx, dy, text, anchor = 'middle', col = W.INK) => {
        const [x, y] = F.P(...p);
        return ink(t, a, x + dx, y + dy, text, { anchor, ...J(38, col) });
      };
      const show = (a, svg) => `<g opacity="${W.fadeIn(t, a, 0.4).toFixed(3)}">${svg}</g>`;
      s += q(aW, 0, 238, 'Work out the volume.');
      const FA = Camp.frame(X[0] + 112, 524, 34);
      s += show(
        a0 + 0.6,
        Camp.prism(FA, Camp.tri(A.b, A.h, 0), 0, A.l, { front: '#D9ECF8', side: '#A9CFEA', sw: 4 }),
      );
      s += at(aS + 1.6, FA, [0, A.h / 2], -12, 12, `${A.h} cm`, 'end');
      s += at(aS + 2.4, FA, [A.b / 2, 0], 0, 42, `${A.b} cm`);
      s += at(aS + 3.2, FA, [1.4, 1.7], 6, 0, `${A.slope} cm`, 'start');
      s += at(aL, FA, [A.b, 0, A.l / 2], 16, 32, `${A.l} cm`, 'start');
      s += Camp.right(t, aS, FA, 0, 0, { size: 24, sw: 4 });
      s += q(bW, 1, 238, 'How many litres?');
      const FB = Camp.frame(X[1] + 88, 540, 4.05);
      s += show(
        b0 + 0.6,
        Camp.prism(
          FB,
          [
            [B.b / 2, 0],
            [B.b, B.h],
            [0, B.h],
          ],
          0,
          B.l,
          { front: '#D9A87A', side: ['#B9814B', '#6B4A2E', '#B9814B'], sw: 4 },
        ),
      );
      s += at(bA, FB, [B.b / 2, B.h], 52, -16, `${B.b} cm`, 'middle', '#FFFFFF');
      s += Camp.seg(t, bD, FB, [B.b / 2, B.h, 0], [B.b / 2, 0, 0], {
        col: W.INK,
        sw: 5,
        dash: '12 9',
      });
      s += at(bD, FB, [0, 6], -14, 0, `${B.h} cm`);
      s += at(bL, FB, [B.b / 2, 0, B.l / 2], 30, 40, `${B.l} cm`, 'start');
      s += q(cW, 2, 238, 'Volume of one prism?');
      const FC = Camp.frame(X[2] + 50, 524, 30);
      const cut = W.fadeIn(t, cC, 0.5);
      s += show(
        c0 + 0.6,
        Camp.prism(FC, Camp.rect(C.b, C.h), 0, C.l, { front: '#F6E7C6', side: '#E3CB95', sw: 4 }) +
          (cut > 0
            ? `<g opacity="${cut.toFixed(3)}">${Camp.face(
                Camp.tri(C.b, C.h, 0).map((p) => FC.P(...p, 0)),
                '#BFE3F7',
                { sw: 4 },
              )}${Camp.seg(9, 0, FC, [0, C.h, 0], [C.b, 0, 0], { col: W.RED_D, sw: 7 })}${Camp.seg(9, 0, FC, [0, C.h, C.l], [C.b, 0, C.l], { col: W.RED_D, sw: 4, dash: '10 9' })}</g>`
            : ''),
      );
      s += at(c0 + 1.6, FC, [C.b / 2, 0], 0, 42, `${C.b} cm`);
      s += at(c0 + 2.4, FC, [0.3, 1.2], 6, 0, `${C.h} cm`, 'start');
      s += at(c0 + 3.2, FC, [C.b, 0, C.l / 2], 12, 34, `${C.l} cm`, 'start');
      s += `<path d="${X.map((x) => `M ${x + 28} 600 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, a1).toFixed(3)}"/>`;
      s += w(a1, 0, 668, `right angle: ${A.h} cm and ${A.b} cm`, W.INK2, 41);
      s += w(a2, 0, 772, `½ × ${A.h} × ${A.b} = ${A.area} cm²`);
      s += w(a3, 0, 880, `${A.area} × ${A.l} = ${A.volume} cm³`, W.GREEN_D, 62);
      s += w(b1, 1, 668, `½ × ${B.b} × ${B.h} = ${B.area} cm²`, W.INK, 48);
      s += w(b2, 1, 742, `${B.area} × ${B.l} = ${big} cm³`, W.INK, 48);
      s += w(b3, 1, 814, `${big} ÷ 1000`, W.SKY_D, 50);
      s += w(b4, 1, 894, `= ${B.litres} litres`, W.GREEN_D, 66);
      s += w(c1, 2, 690, `${C.b} × ${C.h} × ${C.l} = ${C.box} cm³`, W.INK, 50);
      s += w(c2, 2, 790, `½ × ${C.box}`, W.SKY_D);
      s += w(c2 + 1, 2, 890, `= ${C.half} cm³`, W.GREEN_D, 70);
      s += HUD.pauseCard(t, tPause, 5, 960, 760);
      return s;
    },
  });
})();
