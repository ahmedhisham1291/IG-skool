// Scene 4, two more with the student, on the board: a glass pyramid, side 12, face height 8: 144 + 192 =
// 336; a triangular-based puzzle of four equal triangles, 4 x 27.6 = 110.4.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Pyr;
  const { glass: Gl, puzzle: Pz } = D;
  const Q = { ...Gl, up: Math.sqrt(Gl.h ** 2 - (Gl.a / 2) ** 2) };
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tA = S.said('with sides of twelve'),
        tH = S.said('The height of each'),
        t1 = S.said('First, the base'),
        t1a = S.said('Twelve times twelve'),
        t2 = S.said('Next, one'),
        t2a = S.said('A half, times'),
        t3 = S.said('Four of them make'),
        tAdd = S.said('Add them'),
        tSA = S.said('The surface area is'),
        n2 = S.said('Next one', S.said('The surface area is')),
        tP = S.said('This puzzle is'),
        tFour = S.said('It has only'),
        tB = S.said('The base of each'),
        tHh = S.said('and its height is six'),
        q1 = S.said('One triangle', tP),
        q1a = S.said('A half, times', tP),
        q1b = S.said('is twenty-seven'),
        q2 = S.said('Four of them make', tP);
      const sw = n2 + 1.7;
      let s = Board.board(t, { label: 'With me' });
      const kA = 1 - W.fadeIn(t, sw, 0.3),
        kB = W.fadeIn(t, sw + 0.3, 0.4);
      const X = 1050;
      const L = (at, y, text, size = 72, col = W.INK, x = X) =>
        ink(t, at, x, y, text, J(size, col));
      const line = `<path d="M 1000 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const pulse = (x, y) => W.fadeIn(t, x, 0.3) * (1 - W.fadeIn(t, y, 0.3));
      if (kA > 0) {
        const F = Pyr.frame(100, 790, 42);
        let a = line + L(0.4, 170, 'A glass pyramid', 58, W.INK2, 100);
        a += Pyr.solid(F, Q, Pyr.NONE, 0, {
          fo: 0.55,
          col: {
            base: '#7FB8DD',
            front: '#CFE9F8',
            right: '#A9D3EE',
            back: '#CFE9F8',
            left: '#CFE9F8',
          },
          on: (n) => (n === 'base' ? pulse(t1, t2) : n === 'front' ? pulse(t2, tAdd) : 0),
        });
        a += Pyr.label(t, tA + 0.5, F, [Gl.a / 2, 0], 0, 56, `${Gl.a} cm`, 'plain', 56);
        a += Pyr.label(t, tA + 0.8, F, [Gl.a, 0, Gl.a / 2], 76, 40, `${Gl.a} cm`, 'plain', 56);
        a += Pyr.slope(t, tH, F, Q, { col: '#C23B3B', sw: 9 });
        a += Pyr.slopeMark(t, tH + 0.5, F, Q, 0.8);
        a += Pyr.label(
          t,
          tH + 0.6,
          F,
          [Gl.a / 4, Q.up / 2, Gl.a / 4],
          -40,
          -44,
          `${Gl.h} cm`,
          'red',
          56,
        );
        a += L(t1, 140, 'The base', 52, W.BRASS_D);
        a += L(t1a, 232, `${Gl.a} × ${Gl.a} = ${Gl.base} cm²`, 76);
        a += L(t2, 350, 'The triangles', 52, W.SKY_D);
        a += L(t2a, 442, `½ × ${Gl.a} × ${Gl.h} = ${Gl.tri} cm²`, 76);
        a += L(t3, 548, `4 × ${Gl.tri} = ${Gl.four} cm²`, 76);
        a += L(tAdd, 690, `${Gl.base} + ${Gl.four}`, 76);
        a += L(tSA, 830, `= ${Gl.total} cm²`, 120, W.GREEN_D);
        s += `<g opacity="${kA.toFixed(3)}">${a}</g>`;
      }
      if (kB > 0) {
        // the net of the puzzle: one big triangle made of four equal ones
        const u = 48,
          x0 = 150,
          y0 = 870,
          h = (Pz.a * Math.sqrt(3)) / 2;
        const at = (x, y) => [x0 + x * u, y0 - y * u];
        const T = [
          [at(0, 0), at(8, 0), at(4, h)],
          [at(4, h), at(12, h), at(8, 0)],
          [at(8, 0), at(16, 0), at(12, h)],
          [at(4, h), at(12, h), at(8, 2 * h)],
        ];
        const C = ['#F3B562', '#7CC4F2', '#8FD1AE', '#E79BA4'];
        let a = line + L(sw + 0.3, 170, 'A puzzle: triangle base', 56, W.INK2, 100);
        T.forEach(
          (p, i) => (a += Pyr.face(p, C[i], { sw: 6, fo: W.fadeIn(t, tFour + i * 0.25, 0.4) })),
        );
        const c = (p) => [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
        const [hx, hy] = at(4, 0);
        const kh = W.fadeIn(t, tHh, 0.4);
        a += `<path d="M ${hx} ${hy - 26} V ${y0 - h * u}" stroke="#C23B3B" stroke-width="8" stroke-dasharray="16 11" opacity="${kh.toFixed(3)}"/>`;
        T.forEach((p, i) => {
          const [x, y] = c(p);
          a += Pyr.pill(t, tFour + 0.3 + i * 0.25, x, y, String(i + 1), 'plain', 50, q1b);
          a += Pyr.pill(
            t,
            i ? q2 + i * 0.2 : q1b,
            x,
            y + (i === 1 ? -16 : 16),
            `${Pz.tri} cm²`,
            'plain',
            42,
          );
        });
        a += Pyr.pill(t, tB + 0.8, hx, y0 + 14, `${Pz.a} cm`, 'sky', 48);
        a += Pyr.pill(t, tHh, hx - 118, y0 - h * u * 0.72, `${Pz.h} cm`, 'red', 46);
        a += L(tP + 0.6, 150, 'Base: a triangle', 64, W.INK2);
        a += L(tFour, 260, '4 faces, all equal', 72);
        a += L(q1, 400, 'One triangle', 52, W.SKY_D);
        a += L(q1a, 496, `½ × ${Pz.a} × ${Pz.h}`, 76) + L(q1b, 600, `= ${Pz.tri} cm²`, 84);
        a += L(q2, 740, `4 × ${Pz.tri}`, 76) + L(q2 + 1, 860, `= ${Pz.total} cm²`, 112, W.GREEN_D);
        s += `<g opacity="${kB.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
