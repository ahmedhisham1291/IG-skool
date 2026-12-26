// Scene 7, summary on the board: five faces, the height of the sloping face, four triangles plus the
// base; then the finished model, and Yassin carries it off, with a line of sand behind him.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { J } = Pyr;
  const { model: Md, bag: Bg } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tFive = S.said('A square-based'),
        tSq = S.said('One square'),
        tTr = S.said('and four triangles'),
        tH = S.said('For each triangle'),
        tNo = S.said('Do not use'),
        tSum = S.said('Four triangles, plus'),
        tFin = S.said('The model is'),
        tEight = S.said('Eight bags'),
        tCarry = S.said('Then Yassin'),
        tNine = S.said('Perhaps they');
      const SW = tFin - 0.1;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        const N = { x: 330, y: 610, u: 9.8 };
        const pulse = (x, y) => W.fadeIn(t, x, 0.3) * (1 - W.fadeIn(t, y, 0.3));
        s += Pyr.solid(Pyr.frame(0, 0, 1), Md, N, 1, {
          on: (n) =>
            n === 'base'
              ? pulse(tSq, tTr)
              : Math.max(pulse(tTr, tH), n === 'front' ? pulse(tH, tSum) : 0),
        });
        if (t > tH)
          s += `<path d="M ${N.x + 15 * N.u} ${N.y} v ${Md.h * N.u}" stroke="#C23B3B" stroke-width="9" opacity="${W.fadeIn(t, tH).toFixed(3)}"/><path d="M ${N.x + 15 * N.u + 24} ${N.y} v 24 h -24" fill="none" stroke="${Pyr.OUT}" stroke-width="5" opacity="${W.fadeIn(t, tH).toFixed(3)}"/>`;
        const x = 950;
        const L = (tm, y, text, size, col = W.INK) => ink(t, tm, x, y, text, J(size, col));
        s += L(tFive, 170, '5 faces', 110, W.RED_D);
        s +=
          L(tSq, 290, '1 square', 74, W.BRASS_D) +
          ink(t, tTr, 1300, 290, '+  4 triangles', J(74, W.SKY_D));
        s += L(tH, 430, '✓  height of the sloping face', 60, W.GREEN_D);
        s += L(tNo, 530, '✗  the height inside', 60, W.RED_D);
        s += L(tSum, 700, 'Surface area', 66, W.INK2);
        s += L(tSum + 0.4, 810, '= 4 triangles + base', 84, W.GREEN_D);
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      let g = Pyr.room(t, 300) + `<rect y="300" width="1920" height="780" fill="#B9C6D2"/>`;
      for (let i = 1; i < 6; i++)
        g += `<path d="M 0 ${300 + i * 118} H 1920" stroke="#A9B7C5" stroke-width="4"/>`;
      const go = K.ease.io(K.prog(t, tCarry + 0.3, tNine - tCarry - 0.2)),
        xy = 620 + 740 * go;
      // the line of sand on the floor behind him
      const r = W3.rng(9);
      let d = '';
      for (let i = 0; i < 260; i++) {
        const x = 640 + 740 * r(),
          y = 926 + 16 * r();
        if (x < xy - 10 && go > 0) d += `M ${x.toFixed(1)} ${y.toFixed(1)} h 7 `;
      }
      g += `<path d="${d}" stroke="#B9883F" stroke-width="7" stroke-linecap="round"/>`;
      const phase = (740 * go) / 26;
      const walking = go > 0 && go < 1;
      g += Board.kid(
        t,
        'yassin',
        walking
          ? { ...Cast.walk(phase), turn: 90, face: 'happy' }
          : P('present', t > tNine ? 'oops' : 'proud', 25),
        { x: xy, y: 942, h: 230, a: SW },
      );
      const u = 7;
      const F = Pyr.frame(xy + 60, 842 + (walking ? 4 * Math.sin(phase * 2) : 0), u);
      g += `<rect x="${(xy + 50).toFixed(1)}" y="${(842 + (walking ? 4 * Math.sin(phase * 2) : 0)).toFixed(1)}" width="${(Md.a * 1.62 * u + 20).toFixed(1)}" height="12" rx="6" fill="#8A5F3C" stroke="${Pyr.OUT}" stroke-width="4"/>`;
      g += Pyr.solid(F, Md, Pyr.NONE, 0, {
        col: { base: '#C9A35B', front: '#E9C986', right: '#CFA052' },
      });
      g += Board.kid(
        t,
        'omar',
        by(t, [
          [0, P('thumbsUp', 'happy', 20)],
          [tCarry, P('stand', 'listening', 30)],
          [tNine, P('shrug', 'laughing', 20)],
        ]),
        { x: 160, y: 942, h: 230, a: SW },
      );
      g += Board.kid(
        t,
        'layla',
        by(t, [
          [0, P('celebrate', 'happy', 10)],
          [tCarry, P('stand', 'surprised', 30)],
          [tNine, P('point', 'laughing', 40)],
        ]),
        { x: 390, y: 942, h: 230, a: SW },
      );
      const top = (tm, text, tone, out) =>
        HUD.timedPill(t, 985, 150, text, tm, { size: 66, tone, out });
      g += top(tEight, `${Bg.need} bags: perfect!`, 'green', tNine - 0.2);
      g += top(tNine, `${Bg.need + 1} bags?`, 'dark');
      return s + `<g opacity="${k.toFixed(3)}">${g}</g>`;
    },
  });
})();
