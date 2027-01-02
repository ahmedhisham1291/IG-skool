// Scene 2, the idea: a list in order. Each digit gets its turn in first place, so no code is
// missed and none is written twice. Six codes, all equally likely.
(() => {
  const W = Work;
  const { ink } = St;
  const { eq, group, vis, tile } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tTrick = S.said('The trick'),
        tStart = S.said('Start with one'),
        tLeft = S.said('What is left'),
        tRest = S.said('Seven and eight'),
        first = [tStart, S.said('Now put seven'), S.said('Now put eight')],
        c1 = S.said('one, seven, eight.', tRest),
        codeAt = [
          c1,
          S.said('one, eight, seven', c1),
          S.said('Seven, one, eight', first[1]),
          S.said('seven, eight, one', first[1]),
          S.said('Eight, one, seven', first[2]),
          S.said('eight, seven, one', first[2]),
        ],
        tNone = S.said('Nothing else'),
        tMiss = S.said('Is anything'),
        tTurn = S.said('Every digit'),
        tSix = S.said('So there are six'),
        tEq = S.said('all six are'),
        tP = S.said('So the probability'),
        t1 = S.said('one sixth'),
        tE = S.said('What is the probability that the code'),
        tEnd = S.said('It must end'),
        e1 = S.said('One, seven, eight', tEnd),
        e2 = S.said('seven, one, eight', tEnd),
        t2 = S.said('Two codes'),
        t3 = S.said('That is one third');
      let s = Board.board(t, { label: 'The idea' });
      s += ink(t, tTrick, 90, 175, 'Make a list, in order.', { ...J(68, W.SKY_D) });
      const digit = ['1', '7', '8'];
      digit.forEach((d, j) => {
        const y = 320 + j * 205;
        const now = t > first[j] && t < (first[j + 1] ?? tMiss);
        const turn = t > tTurn && t < tSix && Math.floor((t - tTurn) / 0.6) === j;
        s += group(
          vis(t, first[j]),
          tile(165, y, 120, 150, d, {
            size: 104,
            fill: '#FBF1D9',
            ring: now || turn ? W.BRASS_D : null,
          }) +
            `<path d="M 245 ${y} h 56 m -18 -16 l 18 16 l -18 16" stroke="${W.BRASS_D}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
        );
        [0, 1].forEach((m) => {
          const i = j * 2 + m,
            c = D.codes[i];
          const even = D.num(c) % 2 === 0;
          const on = even && t > (i === 0 ? e1 : e2);
          s += group(
            vis(t, codeAt[i]),
            Club.code(345 + m * 345, y, c, {
              s: 92,
              fill: on ? '#CDEBDD' : null,
              ring: on ? W.GREEN_D : null,
              k: (q) => vis(t, codeAt[i] + q * 0.3, null, 0.25),
            }),
          );
        });
      });
      const X = 1130;
      s += ink(t, tLeft, X, 300, '1 is used.', { ...J(64), out: first[1] });
      s += ink(t, tRest, X, 385, 'Left: 7 and 8', { ...J(64, W.SKY_D), out: first[1] });
      s += ink(t, tNone, X, 500, 'Nothing else starts with 1.', { size: 46, out: first[1] });
      s += ink(t, tMiss, X, 300, 'Is anything missing?', { ...J(60), out: tP });
      s += ink(t, S.said('No.', tMiss), X, 385, 'No!', { ...J(76, W.GREEN_D), out: tSix });
      s += ink(t, tSix, X, 400, '6 codes', { ...J(96, W.GREEN_D), out: tP });
      s += ink(t, tEq, X, 485, 'all equally likely', { size: 50, out: tP });
      s += ink(t, tP, X, 250, 'P(first try is right)', J(60, W.SKY_D));
      s += eq(t, t1, X, 365, ['=', ['1', '6']], { size: 92, fill: W.GREEN_D });
      s += ink(t, tE, X, 560, 'P(even code)', J(60, W.SKY_D));
      s += ink(t, tEnd, X, 635, 'It ends in 8.', { size: 46 });
      s += eq(t, t2, X, 760, ['=', ['2', '6']], { size: 92 });
      s += eq(t, t3, X + 230, 760, ['=', ['1', '3']], { size: 92, fill: W.GREEN_D });
      return s;
    },
  });
})();
