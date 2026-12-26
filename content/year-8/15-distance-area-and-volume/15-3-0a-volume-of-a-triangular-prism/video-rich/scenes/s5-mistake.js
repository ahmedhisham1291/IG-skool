// Scene 5, two common mistakes on the tent. One: 24 is the whole box round the tent; the tent is half
// of it. Two: the sloping 2.5 m used as the height gives 15; the height is 2 m.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Camp;
  const { tent: Tn, slope: Sl } = D;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const m1 = S.said('Mistake one'),
        tFor = S.said('He forgot'),
        tBox = S.said('Twenty-four cubic'),
        tHalf = S.said('The tent is only'),
        t12 = S.said('Twelve'),
        m2 = S.said('Mistake two'),
        tUse = S.said('A half, times'),
        t15 = S.said('She gets'),
        tBut = S.said('But the sloping'),
        tUp = S.said('The height goes'),
        tTwo = S.said('It is two'),
        tOk = S.said('A half, times', tTwo),
        tEnd = S.said('is twelve', tOk);
      const { b, h, l, slope, box, volume } = Tn;
      const F = Camp.frame(90, 800, 170);
      let s = Camp.land(t, 400);
      s += Camp.tent(F, Tn);
      const kA = 1 - W.fadeIn(t, m2 + 1.9, 0.3),
        kB = W.fadeIn(t, m2 + 2.2, 0.4);
      s += Camp.label(t, 0.4, F, [b / 2, 0], 0, 48, `${b} m`, 'plain', 54);
      s += Camp.label(t, 0.4, F, [b, 0, l / 2], 84, 56, `${l} m`, 'plain', 54);
      const x = 1130;
      const L = (a, y, text, size, col = W.INK) => ink(t, a, x, y, text, J(size, col));
      s += Camp.card(1);
      if (kA > 0) {
        let g = '';
        const kb = W.fadeIn(t, tBox, 0.5) * (1 - 0.6 * W.fadeIn(t, t12, 0.4));
        if (kb > 0)
          g += Camp.prism(F, Camp.rect(b, h), 0, l, {
            front: '#FF8585',
            side: '#FF8585',
            fo: 0.28,
            sw: 8,
            op: kb,
          });
        g += Camp.callout(
          t,
          tBox + 0.4,
          F,
          [b * 0.4, h, l * 0.4],
          330,
          230,
          `box: ${box} m³`,
          'red',
          60,
        );
        g += Camp.callout(
          t,
          t12,
          F,
          [b * 0.75, h * 0.5, l * 0.3],
          610,
          894,
          `tent: ${volume} m³`,
          'green',
          52,
        );
        g += L(m1, 130, 'Mistake 1', 64, W.INK2) + L(tFor, 210, 'no half', 64, W.INK2);
        g += L(m1 + 1, 350, `✗  ${b} × ${h} × ${l} = ${box} m³`, 72, W.RED_D);
        g += L(tBox, 450, 'That is the whole box.', 60, W.RED_D);
        g += L(tHalf, 620, 'The tent is half the box.', 60, W.GREEN_D);
        g += L(t12, 760, `✓  ½ × ${box} = ${volume} m³`, 82, W.GREEN_D);
        s += `<g opacity="${kA.toFixed(3)}">${g}</g>`;
      }
      if (kB > 0) {
        let g = Camp.seg(t, tUse - 0.8, F, [0, 0, 0], [b / 2, h, 0], { col: '#C23B3B', sw: 14 });
        g += Camp.label(t, tUse - 0.4, F, [b / 4, h / 2], -40, -56, `${slope} m`, 'red', 54);
        g += Camp.seg(t, tUp, F, [b / 2, 0, 0], [b / 2, h, 0], {
          col: Camp.OUT,
          dash: '22 16',
          sw: 10,
        });
        g += Camp.right(t, tUp + 0.8, F, b / 2, 0);
        g += Camp.label(t, tTwo, F, [b / 2, h * 0.36], 78, 0, `${h} m`, 'green', 56);
        g +=
          L(m2, 130, 'Mistake 2', 64, W.INK2) +
          L(m2 + 1, 210, 'using the sloping side', 60, W.INK2);
        g += L(tUse, 350, `✗  ½ × ${b} × ${slope} × ${l}`, 74, W.RED_D);
        g += L(t15, 450, `     = ${Sl} m³`, 74, W.RED_D);
        g += L(tUp, 590, 'Height: straight up,', 56, W.GREEN_D);
        g += L(tUp + 0.6, 660, 'at a right angle.', 56, W.GREEN_D);
        g += L(tOk, 780, `✓  ½ × ${b} × ${h} × ${l}`, 78, W.GREEN_D);
        g += L(tEnd, 880, `     = ${volume} m³`, 82, W.GREEN_D);
        s += `<g opacity="${kB.toFixed(3)}">${g}</g>`;
      }
      s += Board.kid(t, 'ahmed', P('oops', 'oops', -20), {
        x: 1022,
        y: 945,
        h: 190,
        a: m1,
        out: tBox,
      });
      s += Board.kid(t, 'talia', P('oops', 'oops', -20), {
        x: 1022,
        y: 945,
        h: 190,
        a: m2 + 2.2,
        out: tBut,
      });
      return s;
    },
  });
})();
