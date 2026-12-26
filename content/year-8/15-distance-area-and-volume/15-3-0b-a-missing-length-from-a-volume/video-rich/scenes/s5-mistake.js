// Scene 5, two common mistakes on the beach. One: 9000 / 300 uses the rectangle, 30 cm; the triangle
// is 150, so 60 cm. Two: 9000 x 150 = 1 350 000 cm, a wall of 13.5 km; working backwards needs division.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Beach;
  const { wall: Wl, wrong: Wr } = D;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const m1 = S.said('Mistake one'),
        tR = S.said('Mohamed multiplies'),
        t30 = S.said('He gets thirty'),
        tBut = S.said('But three hundred'),
        tHalf = S.said('The triangle is half'),
        t60 = S.said('So the wall'),
        m2 = S.said('Mistake two'),
        tMul = S.said('Yassir multiplies'),
        tBig = S.said('He gets one million'),
        tKm = S.said('That is a wall'),
        tNine = S.said('from nine litres'),
        tDiv = S.said('To work backwards');
      const { b, h, l, area, volume } = Wl;
      const F = Beach.frame(90, 800, 15.6);
      let s = Beach.land(t, 400);
      const kA = 1 - W.fadeIn(t, m2 + 1.8, 0.3),
        kB = W.fadeIn(t, m2 + 2.1, 0.4);
      const x = 1130;
      const L = (a, y, text, size, col = W.INK) => ink(t, a, x, y, text, J(size, col));
      let g = '';
      if (kA > 0) {
        const len = 30 + 30 * K.ease.io(K.prog(t, t60, 0.9));
        g = Beach.wall(F, b, h, t < t30 ? 3 : len);
        const kr = W.fadeIn(t, tBut, 0.5) * (1 - 0.6 * W.fadeIn(t, t60, 0.4));
        g += `<g opacity="${kr.toFixed(3)}">${Beach.face(
          Beach.rect(b, h).map((p) => F.P(...p, 0)),
          '#FF8585',
          { fo: 0.35, stroke: '#C23B3B', dash: '20 14', sw: 9 },
        )}</g>`;
        if (t > tHalf)
          g += Beach.face(
            Beach.tri(b, h).map((p) => F.P(...p, 0)),
            '#FFE08A',
            { fo: 0.9 * W.fadeIn(t, tHalf) },
          );
        g += Beach.label(t, tR, F, [b / 2, 0], 0, 50, `${b} cm`, 'plain', 54);
        g += Beach.label(t, tR + 0.4, F, [0, h / 2], 30, 0, `${h} cm`, 'plain', 50, tBut);
        g += Beach.label(
          t,
          tBut,
          F,
          [b / 2, h],
          40,
          -46,
          `rectangle: ${Wr.rect} cm²`,
          'red',
          46,
          t60,
        );
        g += Beach.label(t, tHalf + 0.4, F, [b / 2, h * 0.32], 0, 0, `${area} cm²`, 'green', 50);
        g += Beach.label(t, t30, F, [b, 0, 15], 90, 50, `${Wr.l} cm?`, 'red', 54, t60);
        g += Beach.label(t, t60 + 0.7, F, [b, 0, l / 2], 90, 56, `${l} cm`, 'green', 60);
      }
      s += `<g opacity="${kA.toFixed(3)}">${g}</g>`;
      if (kB > 0) {
        // the wall runs off to the horizon, getting smaller; then the real one
        const run = K.ease.io(K.prog(t, tBig, 2.4)),
          back = W.fadeIn(t, tDiv, 0.5);
        let q = '';
        const N = 26;
        for (let i = Math.round(N * run) - 1; i >= 0; i--) {
          const at = (j) => {
            const z = 1 / (1 + j * 0.34);
            return Beach.frame(980 - 890 * z, 405 + 395 * z, 15.6 * z);
          };
          const f0 = at(i),
            f1 = at(i + 1);
          q += Beach.face([f0.P(b, 0), f1.P(b, 0), f1.P(b / 2, h), f0.P(b / 2, h)], '#C4914C', {
            sw: 4,
          });
          q += Beach.face(
            Beach.tri(b, h).map((p) => f0.P(...p)),
            '#E3B76E',
            { sw: i ? 3 : 5 },
          );
        }
        s += `<g opacity="${(kB * (1 - back)).toFixed(3)}">${q}</g>`;
        if (back > 0) s += Beach.wall(F, b, h, l, { op: back });
        s += Beach.pill(t, tKm + 0.6, 480, 250, `${Wr.km} km long?!`, 'red', 66, tDiv);
        s += Beach.pill(t, tNine, 480, 130, `from ${Wl.litres} litres of sand`, 'plain', 54, tDiv);
        s += Beach.label(t, tDiv + 0.4, F, [b, 0, l / 2], 90, 56, `${l} cm`, 'green', 60);
      }
      s += Beach.card(1);
      if (kA > 0) {
        let c = L(m1, 130, 'Mistake 1: no half', 62, W.INK2);
        c += L(tR, 260, `✗  ${b} × ${h} = ${Wr.rect} cm²`, 72, W.RED_D);
        c += L(tR + 2, 360, `✗  ${volume} ÷ ${Wr.rect} = ${Wr.l} cm`, 62, W.RED_D);
        c += L(tHalf, 540, `✓  ½ × ${b} × ${h} = ${area} cm²`, 58, W.GREEN_D);
        c += L(t60, 690, `${volume} ÷ ${area} = ${l} cm`, 68, W.GREEN_D);
        s += `<g opacity="${kA.toFixed(3)}">${c}</g>`;
      }
      if (kB > 0) {
        let c = L(m2, 130, 'Mistake 2: multiplying', 62, W.INK2);
        c += L(tMul, 270, `✗  ${volume} × ${area}`, 78, W.RED_D);
        c += L(tBig, 380, `= ${spaced(Wr.times)} cm`, 78, W.RED_D);
        c += L(tKm + 0.6, 470, `= ${Wr.km} km`, 66, W.RED_D);
        c += L(tDiv, 640, 'Work backwards: divide', 60, W.GREEN_D);
        c += L(tDiv + 0.5, 770, `✓  ${volume} ÷ ${area} = ${l} cm`, 62, W.GREEN_D);
        s += `<g opacity="${kB.toFixed(3)}">${c}</g>`;
      }
      s += Board.kid(t, 'mohamed', P('oops', 'oops', -20), {
        x: 985,
        y: 945,
        h: 210,
        a: m1,
        out: tHalf,
      });
      s += Board.kid(t, 'yassir', P('oops', 'oops', -20), {
        x: 985,
        y: 945,
        h: 210,
        a: m2 + 2.1,
        out: tDiv,
      });
      return s;
    },
  });
})();
