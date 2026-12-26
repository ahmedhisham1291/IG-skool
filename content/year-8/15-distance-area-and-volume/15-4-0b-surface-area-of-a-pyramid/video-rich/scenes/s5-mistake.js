// Scene 5, two common mistakes. One: the 20 cm inside used as the height of a triangle, 2100; the height
// on the face is 25 cm, 2400. Two: four triangles only, 1500; the square base, 900, is missing.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Pyr;
  const { model: Md, wrong: Wr } = D;
  const N = { x: 330, y: 616, u: 10.6 };
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const m1 = S.said('Mistake one'),
        tH = S.said('A half, times'),
        tF = S.said('Four of them'),
        t21 = S.said('is two thousand one'),
        tIn = S.said('But the twenty'),
        tOwn = S.said('A triangle needs'),
        t25 = S.said('That is twenty-five'),
        tOk = S.said('So the answer'),
        m2 = S.said('Mistake two'),
        tY = S.said('Yassin adds'),
        t15 = S.said('and stops'),
        tFor = S.said('He forgot'),
        tSq = S.said('There is a square'),
        tAll = S.said('Four triangles and'),
        tFive = S.said('Always five');
      const { a, h, up } = Md;
      const sw = Math.max(m2 + 1.4, S.end('two thousand four hundred') + 2);
      const kA = 1 - W.fadeIn(t, sw, 0.3),
        kB = W.fadeIn(t, sw + 0.2, 0.4);
      let s = Pyr.table();
      const x = 1156;
      const L = (tm, y, text, size, col = W.INK) => ink(t, tm, x, y, text, J(size, col));
      if (kA > 0) {
        const F = Pyr.frame(90, 800, 18);
        let g = Pyr.solid(F, Md, Pyr.NONE, 0, { fo: 0.55 });
        g += Pyr.label(t, 0.4, F, [a / 2, 0], 0, 50, `${a} cm`, 'plain', 52);
        g += Pyr.inside(t, m1, F, Md, { col: '#C23B3B', sw: 11 });
        g += Pyr.label(
          t,
          m1 + 0.5,
          F,
          [a / 2, up * 0.4, a / 2],
          90,
          0,
          `${up} cm`,
          'red',
          52,
          tIn - 0.1,
        );
        g += Pyr.label(t, tIn, F, [a / 2, up * 0.4, a / 2], 150, 0, `${up} cm: inside`, 'red', 50);
        g +=
          Pyr.slope(t, tOwn, F, Md, { col: '#0E7A5B', sw: 12 }) +
          Pyr.slopeMark(t, tOwn + 0.6, F, Md, 2);
        g += Pyr.label(t, t25, F, [a / 4, up / 2, a / 4], -40, -50, `${h} cm`, 'green', 56);
        s += `<g opacity="${kA.toFixed(3)}">${g}</g>`;
      }
      if (kB > 0) {
        const on = t > tSq;
        let g = Pyr.solid(Pyr.frame(0, 0, 1), Md, N, 1, {
          hide: on ? [] : ['base'],
          on: (n) => (n === 'base' && on ? 1 - W.fadeIn(t, tAll, 0.4) : 0),
        });
        const G = Pyr.faces(Pyr.frame(0, 0, 1), Md, N, 1);
        if (!on)
          g += Pyr.face(G.base, '#FFFFFF', { fo: 0.12, stroke: '#FF8585', dash: '20 14', sw: 9 });
        for (const n of Pyr.SIDES) {
          const [px, py] = Pyr.mid(G, n);
          g += HUD.timedPill(t, px, py, `${Md.tri} cm²`, sw + 0.3, { size: 38 });
        }
        const [bx, by] = Pyr.mid(G, 'base');
        g += HUD.timedPill(t, bx, by, '?', tFor, { size: 76, tone: 'red', out: tSq - 0.1 });
        g += HUD.timedPill(t, bx, by, `${Md.base} cm²`, tSq + 0.4, { size: 54, tone: 'green' });
        s += `<g opacity="${kB.toFixed(3)}">${g}</g>`;
      }
      s += Pyr.card(1, 1110, 30, 770, 890);
      if (kA > 0) {
        let c = L(m1, 120, 'Mistake 1: the height inside', 54, W.INK2);
        c += L(tH, 220, `✗  ½ × ${a} × ${up} = ${Wr.tri} cm²`, 54, W.RED_D);
        c += L(tF, 306, `✗  4 × ${Wr.tri} + ${Md.base}`, 54, W.RED_D);
        c += L(t21, 392, `     = ${Wr.total} cm²`, 66, W.RED_D);
        c += L(tOwn, 520, 'Use the height on the face.', 54, W.GREEN_D);
        c += L(t25, 620, `✓  ½ × ${a} × ${h} = ${Md.tri} cm²`, 54, W.GREEN_D);
        c += L(tOk, 710, `✓  4 × ${Md.tri} + ${Md.base}`, 54, W.GREEN_D);
        c += L(tOk + 0.6, 840, `= ${Md.total} cm²`, 104, W.GREEN_D);
        s += `<g opacity="${kA.toFixed(3)}">${c}</g>`;
      }
      if (kB > 0) {
        let c = L(sw + 0.2, 120, 'Mistake 2: no base', 58, W.INK2);
        c += L(Math.max(tY, sw + 0.3), 236, `✗  4 × ${Md.tri}`, 72, W.RED_D);
        c += L(t15, 334, `✗  ${Md.four} cm²`, 78, W.RED_D);
        c += L(tSq, 470, `The base: ${Md.base} cm²`, 66, W.GREEN_D);
        c += L(tAll, 610, `✓  ${Md.four} + ${Md.base}`, 74, W.GREEN_D);
        c += L(tAll + 0.8, 730, `= ${Md.total} cm²`, 98, W.GREEN_D);
        c += L(tFive, 870, 'Always 5 faces', 72);
        s += `<g opacity="${kB.toFixed(3)}">${c}</g>`;
      }
      s += Board.kid(t, 'omar', P('oops', 'oops', -20), {
        x: 1030,
        y: 945,
        h: 200,
        a: m1,
        out: tIn,
      });
      s += Board.kid(t, 'yassin', P('oops', 'oops', -20), {
        x: 1030,
        y: 945,
        h: 200,
        a: sw + 0.3,
        out: tAll,
      });
      return s;
    },
  });
})();
