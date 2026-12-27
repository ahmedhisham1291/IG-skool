// Scene 4, with me: a wedge of cheese, a right-angled prism. Its three rectangles are all different:
// 80 + 60 + 100 + 96 x 2 = 432 cm2. A cube with edges of 8 cm has 384 cm2: the cheese has more.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Wrap;
  const { cheese: Ch, cube: Cu } = D;
  const COL = {
    base: '#F2C14E',
    left: '#F7D77E',
    right: '#EDB93C',
    front: '#FFE59A',
    back: '#FFE59A',
  };
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const t5 = S.said('It is five'),
        tRt = S.said('The ends are right-angled'),
        tSides = S.said('Their sides are'),
        s16 = S.said('sixteen', tSides),
        s20 = S.said('and twenty', tSides),
        tQ = S.said('What do we do'),
        tSk = S.said('Sketch the net'),
        tLet = S.said('and write the'),
        a0 = S.said('A is on'),
        a1 = S.said('Sixteen by five'),
        b0 = S.said('B stands up'),
        b1 = S.said('Twelve by five'),
        cQ = S.said('Can we say'),
        cN = S.said('Not this time'),
        c1 = S.said('Twenty by five'),
        d0 = S.said('Now D'),
        dR = S.said('The two that'),
        d1 = S.said('A half, times'),
        e0 = S.said('And E?'),
        e1 = S.said('The same as D'),
        s1 = S.said('Eighty, plus'),
        s2 = S.said('That is four hundred'),
        q0 = S.said('Which needs more'),
        q1 = S.said('Every edge'),
        q2 = S.said('One face is'),
        q3 = S.said('That is sixty-four'),
        q4 = S.said('How many faces'),
        q5 = S.said('Six, and'),
        q6 = S.said('Six times'),
        q7 = S.said('So the cheese');
      let s = Board.board(t, { label: 'With me' });
      const kA = 1 - W.fadeIn(t, q0 + 0.3, 0.3),
        kB = W.fadeIn(t, q0 + 0.6, 0.4);
      const { b, h, l, eL, eR } = Ch;
      const X0 = 1010;
      const L = (at, y, text, size = 62, col = W.INK, out, x = X0) =>
        ink(t, at, x, y, text, { ...J(size, col), out });
      if (kA > 0) {
        const F = Wrap.frame(500, 345, 17),
          N = { x: 300, y: 700, u: 17.5 };
        let g =
          `<path d="M 970 110 V 910" stroke="${W.LINE}" stroke-width="4"/>` +
          L(0.4, 150, 'A piece of cheese', 46, W.INK2, null, 100);
        g += Wrap.box(F, Ch, N, 0, { col: COL });
        const lab = (at, q, dx, dy, text) => Wrap.label(t, at, F, q, dx, dy, text, 'plain', 42);
        g +=
          lab(t5, [b, 0, l / 2], 62, 28, `${l} cm`) +
          Wrap.right(t, tRt, F, 0, 0, { size: 26, sw: 5 });
        g +=
          lab(tSides + 0.5, [0, h / 2], -66, 0, `${eL} cm`) +
          lab(s16, [b / 2, 0], 0, 34, `${b} cm`) +
          lab(s20, [b * 0.56, h * 0.44, l], 62, -40, `${eR} cm`);
        // the net, to scale
        const k = K.ease.io(K.prog(t, tSk, 1.4));
        const p = (x, z) => W.fadeIn(t, x, 0.3) * (1 - W.fadeIn(t, z, 0.3));
        const on = (n) =>
          ({
            base: p(a0, b0),
            left: p(b0, cQ),
            right: p(cQ, d0),
            front: p(d0, e0),
            back: p(e0, s1),
          })[n];
        if (k > 0) {
          g += `<g opacity="${Math.min(1, k * 2).toFixed(3)}">${Wrap.box(F, Ch, N, k, { col: COL, on })}</g>`;
          const P = Wrap.faces(F, Ch, N, 1);
          const put = (at, n, text) => Wrap.letter(t, at, P, n, text, { r: 34, hot: on(n) > 0.5 });
          g +=
            put(tLet, 'base', 'A') +
            put(tLet + 0.25, 'left', 'B') +
            put(tLet + 0.5, 'right', 'C') +
            put(tLet + 0.75, 'front', 'D') +
            put(tLet + 1, 'back', 'E');
          const X = (x) => N.x + x * N.u,
            Y = (y) => N.y - y * N.u;
          const pl = (at, x, y, text) => Wrap.pill(t, at, x, y, text, 'plain', 38);
          g +=
            pl(a1, X(b) - 60, Y(0) + 24, `${b} cm`) +
            pl(b1, X(-eL / 2), Y(0) + 26, `${eL} cm`) +
            pl(c1, X(b + eR / 2), Y(0) + 26, `${eR} cm`) +
            pl(a1, X(b + eR) - 45, Y(l / 2), `${l} cm`);
          if (t > dR)
            g += `<path d="M ${X(0)} ${Y(-h)} V ${Y(0)} H ${X(b)}" fill="none" stroke="#C23B3B" stroke-width="10" stroke-linejoin="round" opacity="${p(dR, e0).toFixed(3)}"/><path d="M ${X(0) + 26} ${Y(0)} v 26 h -26" fill="none" stroke="${Wrap.OUT}" stroke-width="5" opacity="${W.fadeIn(t, dR).toFixed(3)}"/>`;
          g += pl(dR + 0.5, X(0) - 62, Y(-h / 2), `${h} cm`);
        }
        const o = a0 - 0.2;
        g +=
          L(tQ, 190, 'What do we do first?', 60, W.INK2, o) +
          L(tSk, 300, '1.  Sketch the net', 66, W.INK, o) +
          L(tLet, 400, '2.  Write the letters', 66, W.INK, o);
        const row = (y, at, name, at1, calc, val, col) =>
          L(at, y, name) +
          L(at1, y, calc, 60, W.INK, null, X0 + 54) +
          L(at1 + 1.3, y, `= ${val} cm²`, 62, col, null, X0 + 440);
        g +=
          row(150, a0, 'A', a1, `= ${b} × ${l}`, Ch.A, W.BRASS_D) +
          row(240, b0, 'B', b1, `= ${eL} × ${l}`, Ch.B, W.BRASS_D);
        g +=
          L(cQ, 330, 'C') +
          L(cQ + 0.4, 330, 'same as B?', 56, W.INK2, cN - 0.05, X0 + 54) +
          L(cN, 330, '✗ not the same: longer', 54, W.RED_D, c1 - 0.1, X0 + 54);
        g += row(330, c1, '', c1, `= ${eR} × ${l}`, Ch.C, W.BRASS_D);
        g +=
          L(d0, 420, 'D') +
          L(d1, 420, `= ½ × ${b} × ${h}`, 58, W.INK, null, X0 + 54) +
          L(d1 + 2, 420, `= ${Ch.D} cm²`, 62, W.SKY_D, null, X0 + 440);
        g += L(dR, 495, 'the two sides at the right angle', 46, W.INK2, e0 - 0.1, X0 + 54);
        g +=
          L(e0, 510, 'E') +
          L(e1, 510, 'same as D', 56, W.INK2, null, X0 + 54) +
          L(e1 + 0.5, 510, `= ${Ch.E} cm²`, 62, W.SKY_D, null, X0 + 440);
        g += `<path d="M ${X0} 555 H 1830" stroke="${W.LINE}" stroke-width="4" opacity="${W.fadeIn(t, s1).toFixed(3)}"/>`;
        g +=
          L(s1, 630, 'Surface area', 54, W.INK2) +
          L(s1 + 0.4, 720, `= ${Ch.A} + ${Ch.B} + ${Ch.C} + ${Ch.D} × 2`, 62) +
          L(s2, 850, `= ${Ch.total} cm²`, 104, W.GREEN_D);
        s += `<g opacity="${kA.toFixed(3)}">${g}</g>`;
      }
      if (kB > 0) {
        // the cheese and the cube, to one scale
        const F = Wrap.frame(110, 600, 24),
          G = Wrap.frame(640, 600, 24);
        let g =
          `<path d="M 1000 110 V 910" stroke="${W.LINE}" stroke-width="4"/>` +
          Wrap.box(F, Ch, { x: 0, y: 0, u: 1 }, 0, { col: COL });
        g += Wrap.prism(G, Wrap.rect(Cu.edge, Cu.edge), 0, Cu.edge, {
          front: '#9BD1F5',
          side: ['', '#5BAEE3', '#C5E4FA', ''],
          sw: 5,
        });
        g +=
          Wrap.label(t, q1, G, [Cu.edge / 2, 0], 0, 34, `${Cu.edge} cm`, 'plain', 48) +
          Wrap.label(t, q1 + 0.4, G, [0, Cu.edge / 2], -6, 0, `${Cu.edge} cm`, 'plain', 48);
        g +=
          Wrap.pill(t, q0 + 0.8, 320, 730, `cheese: ${Ch.total} cm²`, 'brass', 58) +
          Wrap.pill(t, q6 + 2, 770, 730, `cube: ${Cu.total} cm²`, 'sky', 58);
        const x = 1050;
        g += L(q0 + 0.6, 170, 'Which needs more paper?', 62, W.INK2, null, x);
        g +=
          L(q2, 300, `1 face:  ${Cu.edge} × ${Cu.edge}`, 66, W.INK, null, x) +
          L(q3, 300, `= ${Cu.face} cm²`, 66, W.INK, null, x + 390);
        g +=
          L(q4, 410, 'How many faces?', 60, W.INK2, q5 - 0.05, x) +
          L(q5, 410, '6 faces, all the same', 66, W.INK, null, x);
        g += L(q6, 530, `6 × ${Cu.face} = ${Cu.total} cm²`, 76, W.SKY_D, null, x);
        g +=
          L(q7, 700, `${Ch.total} cm² > ${Cu.total} cm²`, 82, W.GREEN_D, null, x) +
          L(q7 + 0.8, 810, 'The cheese has the', 60, W.GREEN_D, null, x) +
          L(q7 + 0.8, 885, 'greater surface area.', 60, W.GREEN_D, null, x);
        s += `<g opacity="${kB.toFixed(3)}">${g}</g>`;
      }
      return s;
    },
  });
})();
