// Scene 7, summary on the board: two trapezia make a parallelogram, one is half; the formula in three
// steps; then the payoff: Friday night, the red carpet fits, and Mahmoud plays a tree on it.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { J } = Hall;
  const { stage: Sg, roll: Rl } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tTwo = S.said('Two equal'),
        tHalf = S.said('One trapezium is'),
        t1 = S.said('So add'),
        t2 = S.said('multiply by the'),
        t3 = S.said('and halve'),
        t4 = S.said('Halve once'),
        t5 = S.said('And do not'),
        tFri = S.said('Friday night'),
        tFit = S.said('and the carpet fits'),
        tCur = S.said('The curtain opens'),
        tTree = S.said('Mahmoud plays'),
        tStill = S.said('He stands still'),
        tGood = S.said('On very good');
      const SW = tFri - 0.3;
      const { a, b, h, lean, area } = Sg;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        const F = Hall.frame(90, 420, 50);
        const kc = W.fadeIn(t, tTwo, 0.5) * (1 - 0.65 * W.fadeIn(t, tHalf, 0.4));
        const o = { stroke: W.INK, sw: 5 };
        s += `<g opacity="${kc.toFixed(3)}">${Hall.poly(
          F,
          [
            [b, 0],
            [a + b, 0],
            [a + b + lean, h],
            [lean + a, h],
          ],
          { ...o, fill: Hall.CUT },
        )}</g>`;
        s += Hall.poly(F, Hall.trap(a, b, h), { ...o, fill: '#BFE3F7' });
        s += ink(t, 0.6, F.X(b / 2), F.Y(h) - 14, 'a', { anchor: 'middle', ...J(56, W.SKY_D) });
        s += ink(t, 0.6, F.X(b / 2), F.Y(0) + 52, 'b', { anchor: 'middle', ...J(56, W.BRASS_D) });
        s += Hall.seg(t, 0.6, F, [lean, 0], [lean, h], { col: W.INK, sw: 6, dash: '16 12' });
        s += Hall.right(t, 0.6, F, lean, 0, { col: W.INK, sw: 5, size: 28 });
        s += ink(t, 0.6, F.X(lean) + 20, F.Y(h / 2) + 18, 'h', J(56));
        s += ink(t, tHalf, 1290, 200, 'One is half.', J(66, W.INK2));
        s += ink(t, t1, 1290, 330, 'A = ½(a + b)h', J(80, W.RED_D));
        const tile = (x, y, wd, at, end, l1, l2, col) => {
          const k = W.fadeIn(t, at, 0.4),
            on = t < end;
          return k <= 0
            ? ''
            : `<rect x="${x}" y="${y}" width="${wd}" height="196" rx="26" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS : W.LINE}" stroke-width="3" opacity="${k.toFixed(3)}"/>` +
                ink(t, at, x + 32, y + 86, l1, J(60, col)) +
                ink(t, at, x + 32, y + 158, l2, J(46, W.INK2));
        };
        s += tile(80, 506, 570, t1, t2, '1.  add', 'the parallel sides', W.INK);
        s += tile(675, 506, 570, t2, t3, '2.  × height', 'perpendicular', W.INK);
        s += tile(1270, 506, 570, t3, t4, '3.  halve', 'one trapezium', W.INK);
        s += tile(80, 722, 868, t4, t5, '✓  halve once', 'at any step you like', W.GREEN_D);
        s += tile(972, 722, 868, t5, SW, '✗  the sloping side', 'it is not the height', W.RED_D);
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      let g = Hall.floor(400) + Hall.curtains(402, K.ease.io(K.prog(t, tCur, 1.8)));
      const F = Hall.frame(180, 880, 120);
      g += Hall.poly(F, Hall.trap(a, b, h), { fill: Hall.CARPET, sw: 12 });
      if (t < tCur) g += HUD.T(960, 690, `${area} m²`, { size: 120, fill: '#FFFFFF' });
      const top = (at, text, tone, out) =>
        HUD.timedPill(t, 960, 130, text, at, { size: 64, tone, out });
      g += top(tFri + 0.6, `${Rl.need} rolls`, 'dark', tFit - 0.1);
      g += top(tFit, `${Rl.need} rolls: it fits!`, 'green', tCur - 0.2);
      if (t > tCur) {
        const kk = W.fadeIn(t, tCur + 0.8, 0.5);
        const kid = (id, x, y, list) =>
          Board.kid(t, id, by(t, list), { x, y, h: 330, a: tCur + 0.8 });
        g += kid('eslam', 520, 830, [
          [0, P('present', 'happy', 20)],
          [tStill, P('stand', 'listening', 30)],
          [tGood, P('stand', 'laughing', 25)],
        ]);
        g += kid('aya', 1400, 830, [
          [0, P('present', 'explaining', -20)],
          [tStill, P('stand', 'listening', -30)],
          [tGood, P('thumbsUp', 'happy', -20)],
        ]);
        // Mahmoud, the tree: a paper trunk in front, a crown of leaves behind his head
        const leaf = [
          [-120, -330, 78],
          [120, -330, 78],
          [-70, -410, 86],
          [70, -410, 86],
          [0, -450, 80],
          [0, -340, 100],
        ]
          .map(
            ([x, y, r]) =>
              `<circle cx="${960 + x}" cy="${830 + y}" r="${r}" fill="#3F8F5F" stroke="${Hall.OUT}" stroke-width="6"/>`,
          )
          .join('');
        g += `<g opacity="${kk.toFixed(3)}">${leaf}<circle cx="960" cy="440" r="120" fill="#3F8F5F"/></g>`;
        g += kid('mahmoud', 960, 830, [
          [0, P('stand', 'happy', 0)],
          [tTree, P('stand', 'proud', 0)],
          [tStill, P('stand', 'deadpan', 0)],
        ]);
        g += `<g opacity="${kk.toFixed(3)}"><path d="M 902 650 Q 912 730 896 806 H 1024 Q 1008 730 1018 650 Z" fill="#9A6A3E" stroke="${Hall.OUT}" stroke-width="6" stroke-linejoin="round"/><path d="M 936 672 v 50 M 966 700 v 64 M 990 668 v 40" stroke="#7A4F2B" stroke-width="6" stroke-linecap="round"/></g>`;
        g += Hall.label(t, tTree, 960, 890, 'Mahmoud: the tree', 'plain', 52);
      }
      return s + `<g opacity="${k.toFixed(3)}">${g}</g>`;
    },
  });
})();
