// Scene 6, the common mistake: Noha counts three kinds of result. Mahmoud's tree shows that "one of
// each" has two paths, so it is a half, not a third.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { eq, coin, group, vis } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tThrow = S.said('Noha throws'),
        tSays = S.said('She says there'),
        r = [S.said('Two heads,', tSays), S.said('two tails,', tSays), S.said('or one of each')],
        tThird = S.said('So each one is'),
        tM = S.said('Mahmoud does'),
        tTree = S.said('He shows'),
        tF = S.said('Follow the paths'),
        tHH = S.said('Two heads is'),
        tTT = S.said('Two tails is'),
        tBut = S.said('But one of each'),
        tHT = S.said('Heads, tails', tBut),
        tTH = S.said('tails, heads', tBut),
        tFour = S.said('So there are four'),
        tTwo = S.said('One of each is two', tFour),
        tHalf = S.said('A half'),
        tHook = S.said('Count the paths');
      let s = Board.board(t, { label: 'A common mistake' });
      const col = { HH: W.BRASS_D, TT: '#4A5D78', HT: W.GREEN_D, TH: W.GREEN_D };
      const on = { HH: tHH, TT: tTT, HT: tHT, TH: tTH };
      // what Noha says, then the same lines stay as the key of the tree
      const X = 1130;
      s += ink(t, tThrow, X, 170, 'Noha: 3 results', { ...J(60), out: tFour - 0.1 });
      [
        ['H', 'H', 'two heads', 'HH'],
        ['T', 'T', 'two tails', 'TT'],
        ['H', 'T', 'one of each', 'HT'],
      ].forEach(([a, b, txt, k], i) => {
        const y = 270 + i * 130;
        s += group(
          vis(t, r[i]),
          coin(X + 50, y, 46, a) +
            coin(X + 155, y, 46, b) +
            HUD.T(X + 230, y + 20, txt, {
              anchor: 'start',
              size: 52,
              fill: t > (k === 'HT' ? tBut : on[k]) ? col[k] : W.INK,
            }),
        );
        const wrong = vis(t, tThird, tF);
        s += group(wrong, Kit.maths(X + 570, y, [['1', '3']], { size: 62, fill: W.RED_D }));
        const n = k === 'HT' ? [tTH + 0.3, '2 paths'] : [on[k] + 0.3, '1 path'];
        s += ink(t, n[0], X + 555, y + 20, n[1], J(50, col[k]));
      });
      if (t > tTree)
        s += Tree.draw(t, {
          paths: D.two,
          x0: 130,
          xs: [410, 700],
          y: 230,
          gap: 180,
          r: 52,
          size: 62,
          fill: Club.COIN,
          at: (lv) => tTree + 0.2 + lv * 0.5,
          lit: (p) => (t > on[p.join('')] ? col[p.join('')] : null),
          out: { x: 830, w: 170, size: 62, text: (p) => p.join(''), at: () => tTree + 1.3 },
        });
      s += ink(t, tFour, X, 170, '4 outcomes, not 3', { ...J(60, W.GREEN_D) });
      s += ink(t, tTwo, X, 690, 'P(one of each)', J(62, W.SKY_D));
      s += eq(t, tTwo + 1, X, 810, ['=', ['2', '4']], { size: 92 });
      s += eq(t, tHalf, X + 230, 810, ['=', ['1', '2']], { size: 92, fill: W.GREEN_D });
      s += HUD.timedPill(t, 560, 890, 'Count the paths, not the kinds', tHook, {
        tone: 'brass',
        size: 50,
      });
      s += Board.kid(
        t,
        'noha',
        by(t, [
          [0, P('present', 'happy', 25)],
          [tSays, P('count', 'smug', 25)],
        ]),
        { x: 560, y: 920, h: 520, a: tThrow, out: tM - 0.1 },
      );
      s += Board.kid(t, 'mahmoud', P('present', 'explaining', -25), {
        x: 1720,
        y: 930,
        h: 290,
        a: tM,
        out: tHH,
      });
      return s;
    },
  });
})();
