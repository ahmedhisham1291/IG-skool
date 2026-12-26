// Scene 6, two common mistakes on the stage. One: 20 x 4 = 80 without the half is two stages. Two:
// multiplying the parallel sides gives 182, more than the rectangle of 52 round the whole stage.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Hall;
  const { stage: Sg, big, pair, wrong: Wr } = D;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const m1 = 0.2,
        tAdds = S.said('Mahmoud adds'),
        t80 = S.said('He says eighty'),
        tForgot = S.said('He forgot'),
        tWhole = S.said('But look. Eighty'),
        tOne = S.said('One stage'),
        m2 = S.said('Eslam multiplies'),
        tMul = m2 + 0.4,
        tHalf = S.said('A half, times'),
        t182 = S.said('He gets one'),
        tBig = S.said('But even the'),
        tNot = S.said('So it cannot'),
        tAdd = S.said('Why do we'),
        tNever = S.said('Never multiply'),
        t20 = S.said('Because the two'),
        t40 = S.said('So add them');
      const { a, b, h, lean, sum, area } = Sg;
      let s = Hall.floor();
      const kA = 1 - W.fadeIn(t, m2 + 0.6, 0.3),
        kB = W.fadeIn(t, m2 + 0.9, 0.4);
      const L = (at, x, y, text, size, col = W.INK) => ink(t, at, x, y, text, J(size, col));
      if (kA > 0) {
        const F = Hall.frame(130, 850, 72);
        let g = Hall.poly(F, Hall.trap(a, b, h));
        const two = W.fadeIn(t, tWhole, 0.5) * (1 - 0.75 * W.fadeIn(t, tOne, 0.4));
        if (two > 0)
          g += `<g opacity="${two.toFixed(3)}">${Hall.poly(
            F,
            [
              [b, 0],
              [a + b, 0],
              [a + b + lean, h],
              [lean + a, h],
            ],
            { fill: Hall.CUT },
          )}</g>`;
        g += Hall.label(t, m1, F.X(b / 2), F.Y(h), `${a} m`, 'sky', 50);
        g += Hall.label(t, m1, F.X(b / 2), F.Y(0), `${b} m`, 'brass', 50);
        g += Hall.label(t, tWhole, 960, 706, `two stages: ${pair} m²`, 'red', 68, tOne);
        g += Hall.label(t, tOne, F.X(b / 2), 706, `one stage: ${area} m²`, 'green', 64);
        g += Hall.card(1, 400);
        g += L(m1, 110, 116, 'Mistake 1: forgetting the half', 58, W.INK2);
        g += L(tAdds, 110, 226, `✗  A = (${a} + ${b}) × ${h}`, 78, W.RED_D);
        g += L(t80, 850, 226, `= ${Wr.noHalf} m²`, 78, W.RED_D);
        g += L(tForgot, 1240, 226, 'Where is the ½?', 62, W.RED_D);
        g += L(tOne, 110, 356, `✓  A = ½ × ${sum} × ${h} = ${area} m²`, 86, W.GREEN_D);
        g += Board.kid(t, 'mahmoud', P('oops', 'oops', -20), {
          x: 1800,
          y: 945,
          h: 200,
          a: tForgot,
          out: tWhole,
        });
        s += `<g opacity="${kA.toFixed(3)}">${g}</g>`;
      }
      if (kB > 0) {
        // first the stage inside the big rectangle; then the two joined stages: the sides end to end
        const join = W.fadeIn(t, tAdd, 0.4);
        const F = Hall.frame(375, 850, 90),
          G = Hall.frame(200, 850, 68.6);
        let one = Hall.poly(F, Hall.trap(a, b, h));
        const kr = W.fadeIn(t, tBig, 0.5);
        one += `<rect x="${F.X(0)}" y="${F.Y(h)}" width="${b * F.u}" height="${h * F.u}" fill="#FF8585" fill-opacity="0.35" stroke="#FFB3B3" stroke-width="12" stroke-dasharray="26 16" opacity="${kr.toFixed(3)}"/>`;
        one += Hall.label(t, m2, F.X(b / 2), F.Y(h), `${a} m`, 'sky', 54);
        one += Hall.label(t, m2, F.X(b / 2), F.Y(0), `${b} m`, 'brass', 54);
        one += Hall.label(t, tBig, 960, 675, `big rectangle: ${big} m²`, 'plain', 68);
        let g = `<g opacity="${(1 - join).toFixed(3)}">${one}</g>`;
        if (join > 0) {
          let two = Hall.poly(G, Hall.trap(a, b, h)) + Hall.copy(G, Sg, 1, 1);
          two +=
            Hall.seg(t, t20, G, [0, 0], [b, 0], { col: '#C9A35B', sw: 16 }) +
            Hall.seg(t, t20 + 0.7, G, [b, 0], [a + b, 0], { col: '#7CC4F2', sw: 16 });
          two +=
            Hall.label(t, t20, G.X(b / 2), G.Y(0), `${b} m`, 'brass', 58) +
            Hall.label(t, t20 + 0.7, G.X(b + a / 2), G.Y(0), `${a} m`, 'sky', 58);
          g += `<g opacity="${join.toFixed(3)}">${two}</g>`;
        }
        g += Hall.card(1, 400);
        g += L(m2, 110, 116, 'Mistake 2: multiplying the parallel sides', 58, W.INK2);
        g += L(tHalf, 110, 220, `✗  A = ½ × ${a} × ${b} × ${h}`, 78, W.RED_D);
        g += L(t182, 925, 220, `= ${Wr.product} m²`, 78, W.RED_D);
        g += ink(t, tNot, 1370, 220, `${Wr.product} m² > ${big} m²: no!`, J(50, W.RED_D));
        g += L(tAdd, 110, 324, 'Why add?', 70, W.INK2);
        g += L(t20, 480, 324, `✓  ${b} + ${a} = ${sum} m`, 76, W.GREEN_D);
        g += L(tNever, 110, 404, 'Never a × b.', 56, W.RED_D);
        g += L(t40, 1080, 324, `½ × ${sum} × ${h} = ${area} m²`, 78, W.GREEN_D);
        g += Board.kid(t, 'eslam', P('oops', 'oops', -20), {
          x: 1760,
          y: 945,
          h: 210,
          a: tMul,
          out: tAdd,
        });
        s += `<g opacity="${kB.toFixed(3)}">${g}</g>`;
      }
      return s;
    },
  });
})();
