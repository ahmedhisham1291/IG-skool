// Scene 5, two common mistakes on the net. One: the hidden end left out, 1120; with it 1240. Two: 16 x
// 15 = 240 is a rectangle round the triangle; the triangle is 120. And the unit: cm2, not cm3.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Wrap;
  const { box: Bx, missed, noHalf } = D;
  const N = { x: 340, y: 640, u: 16.3 };
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const m1 = S.said('Mistake one'),
        tOne = S.said('Hussein counted'),
        tGot = S.said('so he got'),
        tFive = S.said('Always count'),
        tAdd = S.said('Add the other'),
        tTot = S.said('One thousand two hundred and forty'),
        m2 = S.said('Mistake two'),
        tWr = S.said('Rehab writes'),
        t240 = S.said('Two hundred and forty', tWr),
        tBut = S.said('But that is'),
        tHalf = S.said('A triangle needs'),
        t120 = S.said('One hundred and twenty', tHalf),
        tUnit = S.said('And check the unit'),
        tSq = S.said('Surface area is'),
        tCu = S.said('not cubic');
      const { b, h } = Bx;
      const F = Wrap.frame(110, 790, 27);
      let s = Wrap.table();
      const kA = 1 - W.fadeIn(t, m2 + 1.7, 0.3),
        kB = W.fadeIn(t, m2 + 2, 0.4);
      const back = t > tAdd;
      s += Wrap.box(F, Bx, N, 1, {
        hide: back ? [] : ['back'],
        on: (n) => (n === 'back' ? kA : 0),
      });
      const Q = Wrap.faces(F, Bx, N, 1);
      if (!back && t > tOne)
        s += Wrap.face(Q.back, '#FFFFFF', { fo: 0.12, stroke: '#FF8585', dash: '20 14', sw: 9 });
      const at = (n, a, text, tone, size = 48, dy = 0, out) => {
        const [x, y] = Wrap.mid(Q, n);
        return HUD.timedPill(t, x, y + dy, text, a, { size, tone, out });
      };
      s +=
        at('left', 0.3, `${Bx.side} cm²`, 'plain', 44) +
        at('right', 0.3, `${Bx.side} cm²`, 'plain', 44) +
        at('base', 0.3, `${Bx.base} cm²`, 'plain', 44);
      s += at('front', 0.3, `${Bx.end} cm²`, 'plain', 38, 0, m2);
      s +=
        at('back', tOne + 0.6, '?', 'red', 60, 0, tAdd - 0.1) +
        at('back', tAdd, `${Bx.end} cm²`, 'green', 38);
      if (kB > 0) {
        const r = W.fadeIn(t, tWr, 0.4) * (1 - 0.6 * W.fadeIn(t, tHalf, 0.4));
        const [x0, y0] = Q.front[0];
        s += `<rect x="${x0}" y="${y0}" width="${b * N.u}" height="${h * N.u}" fill="#FF8585" fill-opacity="0.4" stroke="#C23B3B" stroke-width="9" stroke-dasharray="20 14" opacity="${r.toFixed(3)}"/>`;
        s += Wrap.pill(t, m2 + 2, x0 + (b * N.u) / 2, y0, `${b} cm`, 'plain', 38);
        s += Wrap.pill(t, tWr + 0.4, x0 + b * N.u + 58, y0 + (h * N.u) / 2, `${h} cm`, 'plain', 38);
        s +=
          at('front', tBut, `${noHalf} cm²`, 'red', 42, 6, t120 - 0.1) +
          at('front', t120, `${Bx.end} cm²`, 'green', 40, 6);
      }
      s += Wrap.card(1, 1110, 30, 770, 890);
      const x = 1156;
      const L = (a, y, text, size, col = W.INK) => ink(t, a, x, y, text, J(size, col));
      if (kA > 0) {
        let c = L(m1, 130, 'Mistake 1: a hidden face', 58, W.INK2);
        c += L(tOne, 250, '✗  1 triangle', 74, W.RED_D);
        c += L(tGot, 350, `✗  ${missed} cm²`, 84, W.RED_D);
        c += L(tFive, 500, 'Always count to 5.', 68);
        c += L(tAdd, 640, `✓  ${missed} + ${Bx.end}`, 76, W.GREEN_D);
        c += L(tTot, 770, `= ${Bx.total} cm²`, 98, W.GREEN_D);
        s += `<g opacity="${kA.toFixed(3)}">${c}</g>`;
      }
      if (kB > 0) {
        let c = L(m2, 130, 'Mistake 2: no half', 58, W.INK2);
        c +=
          L(tWr, 240, `✗  ${b} × ${h}`, 66, W.RED_D) +
          ink(t, t240, x + 326, 240, `= ${noHalf} cm²`, J(66, W.RED_D));
        c += L(tBut, 330, 'That is a rectangle.', 60, W.RED_D);
        c += L(tHalf, 470, `✓  ½ × ${b} × ${h}`, 78, W.GREEN_D);
        c += L(t120, 570, `= ${Bx.end} cm²`, 86, W.GREEN_D);
        c += L(tUnit, 700, 'Check the unit', 58, W.INK2);
        c +=
          L(tSq + 1, 800, '✓  cm²', 84, W.GREEN_D) +
          ink(t, tCu, 1500, 800, '✗  cm³', J(84, W.RED_D));
        s += `<g opacity="${kB.toFixed(3)}">${c}</g>`;
      }
      s += Board.kid(t, 'hussein', P('oops', 'oops', -20), {
        x: 1015,
        y: 945,
        h: 210,
        a: m1,
        out: tFive,
      });
      s += Board.kid(t, 'rehab', P('oops', 'oops', -20), {
        x: 1015,
        y: 945,
        h: 210,
        a: m2 + 2,
        out: tHalf,
      });
      return s;
    },
  });
})();
