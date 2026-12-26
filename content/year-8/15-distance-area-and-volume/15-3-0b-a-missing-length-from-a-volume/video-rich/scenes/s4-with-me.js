// Scene 4, two more with the student, on the board: any prism, 84 / 12 = 7 cm; then a ramp, V = 45, 6
// m long, 3 m high: 45 / 6 = 7.5, 1.5 x b = 7.5, b = 5 m.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Beach;
  const { cross: Cr, plain: Pl, ramp: Rp } = D;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tV = S.said('A prism has'),
        tA = S.said('Its cross-section'),
        tHow = S.said('How long is it'),
        tRule = S.said('Volume divided by area'),
        tDiv = S.said('Eighty-four divided'),
        tAns = S.said('It is seven'),
        n2 = S.said('Next one'),
        rV = S.said('Its volume is forty-five'),
        rL = S.said('It is six'),
        rH = S.said('and the triangle is'),
        rB = S.said('How long is the base'),
        s1 = S.said('Step one'),
        s1b = S.said('Forty-five divided'),
        s2 = S.said('Step two'),
        sEq = S.said('A half, times b'),
        sHf = S.said('Half of three'),
        sDv = S.said('Seven point five divided'),
        sAn = S.said('The base is five');
      let s = Board.board(t, { label: 'With me' });
      const kA = 1 - W.fadeIn(t, n2 + 1.8, 0.3),
        kB = W.fadeIn(t, n2 + 2.1, 0.4);
      const X = 1040;
      const L = (at, y, text, size = 72, col = W.INK, x = X) =>
        ink(t, at, x, y, text, J(size, col));
      const line = `<path d="M 990 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const red = { col: '#C23B3B', sw: 9 };
      if (kA > 0) {
        const F = Beach.frame(120, 780, 92);
        const lean = (Cr.b - Cr.a) / 2;
        const T = [
          [0, 0],
          [Cr.b, 0],
          [Cr.b - lean, Cr.h],
          [lean, Cr.h],
        ];
        let a = line + L(0.4, 170, 'A prism', 58, W.INK2, 100);
        a += Beach.prism(F, T, 0, Pl.l, { front: '#BFE3F7', side: '#8CC3E6' });
        a += Beach.callout(
          t,
          tV + 1,
          F,
          [Cr.b * 0.5, Cr.h, Pl.l * 0.3],
          300,
          250,
          `V = ${Pl.volume} cm³`,
          'plain',
          56,
        );
        a += Beach.label(
          t,
          tA + 1,
          F,
          [Cr.b / 2, Cr.h * 0.45],
          0,
          0,
          `${Pl.area} cm²`,
          'brass',
          62,
        );
        a += Beach.seg(t, tHow, F, [Cr.b, 0, 0], [Cr.b, 0, Pl.l], red);
        const lp = [Cr.b, 0, Pl.l / 2];
        a += Beach.label(t, tHow + 0.2, F, lp, 90, 62, 'l = ?', 'red', 60, tAns);
        a += Beach.label(t, tAns, F, lp, 90, 62, `${Pl.l} cm`, 'green', 60);
        a += L(tRule, 290, 'l = V ÷ A', 100);
        a += L(tDiv, 460, `l = ${Pl.volume} ÷ ${Pl.area}`, 100, W.SKY_D);
        a += L(tAns, 650, `l = ${Pl.l} cm`, 130, W.GREEN_D);
        s += `<g opacity="${kA.toFixed(3)}">${a}</g>`;
      }
      if (kB > 0) {
        const F = Beach.frame(110, 780, 92, 0.5, 0.42);
        let a = line + L(n2, 170, 'A ramp', 58, W.INK2, 100);
        a += Beach.prism(F, Beach.tri(Rp.b, Rp.h, Rp.b), 0, Rp.l, {
          front: '#D5DCE5',
          side: '#A9B6C6',
        });

        a += Beach.callout(
          t,
          rV + 0.6,
          F,
          [3.2, 1.92, Rp.l * 0.5],
          390,
          320,
          `V = ${Rp.volume} m³`,
          'plain',
          60,
        );
        a += Beach.seg(t, rL, F, [Rp.b, 0, 0], [Rp.b, 0, Rp.l], { col: '#1C6FB7', sw: 9 });
        a += Beach.label(t, rL + 0.2, F, [Rp.b, 0, Rp.l / 2], 80, 62, `${Rp.l} m`, 'plain', 58);
        a += Beach.seg(t, rH, F, [Rp.b, 0, 0], [Rp.b, Rp.h, 0], { col: W.INK, sw: 9 });
        a += Beach.label(t, rH + 0.3, F, [Rp.b, Rp.h * 0.5], -80, 0, `${Rp.h} m`, 'plain', 58);
        a += Beach.seg(t, rB, F, [0, 0, 0], [Rp.b, 0, 0], red);
        a += Beach.label(t, rB + 0.2, F, [Rp.b / 2, 0], 0, 62, 'b = ?', 'red', 60, sAn);
        a += Beach.label(t, sAn, F, [Rp.b / 2, 0], 0, 62, `${Rp.b} m`, 'green', 60);
        a += L(s1, 140, 'Step 1: the area', 52, W.INK2);
        a += L(s1b, 246, `A = ${Rp.volume} ÷ ${Rp.l} = ${Rp.area} m²`, 74, W.BRASS_D);
        a += L(s2, 380, 'Step 2: the triangle', 52, W.INK2);
        a += L(sEq, 486, `½ × b × ${Rp.h} = ${Rp.area}`, 74);
        a += L(sHf, 594, `${Rp.h / 2} × b = ${Rp.area}`, 74);
        a += L(sDv, 702, `b = ${Rp.area} ÷ ${Rp.h / 2}`, 74, W.SKY_D);
        a += L(sAn, 850, `b = ${Rp.b} m`, 124, W.GREEN_D);
        s += `<g opacity="${kB.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
