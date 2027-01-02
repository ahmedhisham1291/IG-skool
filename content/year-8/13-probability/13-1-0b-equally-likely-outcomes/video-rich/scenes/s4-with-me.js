// Scene 4, two more questions on the same tray: a total less than 5, and both dice the same (the
// other diagonal); "different" comes from one take away.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { eq } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tQ1 = S.said('What is the probability that the total'),
        tM = S.said('Less than five means'),
        a = [S.said('Two has'), S.said('Three has'), S.said('Four has')],
        tAdd = S.said('One plus two'),
        t36 = S.said('Six out of'),
        t6th = S.said('one sixth', t36),
        tQ2 = S.said('Now, what is'),
        t1 = S.said('One and one'),
        t2 = S.said('Two and two'),
        t3 = S.said('Three and three'),
        tAll = S.said('All the way'),
        tDiag = S.said('That is the other'),
        tSix = S.said('Six boxes'),
        tSo = S.said('So it is one sixth'),
        tDiff = S.said('And the probability that the numbers'),
        tOne = S.said('One take away'),
        t56 = S.said('five sixths'),
        tNo = S.said('No more');
      const same = [t1, t2, t3, tAll, tAll + 0.35, S.said('six and six')];
      const col = { 2: '#F6BFD6', 3: '#F3DF83', 4: '#CFE3F6' };
      let s = Board.board(t, { label: 'Two more questions' });
      s += Camp.tray(t, {
        a: -1,
        cell: (x, y) => {
          const sum = x + y;
          if (t < tQ2) {
            const on = sum < 5 && t > a[sum - 2];
            return { text: sum, size: 60, fill: on ? col[sum] : null, ring: on ? W.INK : null };
          }
          const on = x === y && t > same[x - 1];
          const diff = x !== y && t > tDiff;
          return {
            text: sum,
            size: 60,
            fill: on ? '#CDEBDD' : diff ? '#E8F1FA' : null,
            ring: on ? W.GREEN_D : null,
          };
        },
      });
      const X = 1060,
        out = tQ2 - 0.1;
      s += ink(t, tQ1, X, 180, 'P(total less than 5)', { ...J(72, W.SKY_D), out });
      s += ink(t, tM, X, 270, 'less than 5 means 2, 3 or 4', { size: 48, out });
      ['2:  1 box', '3:  2 boxes', '4:  3 boxes'].forEach((txt, i) => {
        const y = 390 + i * 90;
        s += Kit.group(
          Kit.vis(t, a[i], out),
          `<rect x="${X}" y="${y - 50}" width="56" height="56" rx="10" fill="${col[i + 2]}" stroke="${W.INK}" stroke-width="4"/>`,
        );
        s += ink(t, a[i], X + 84, y, txt, { ...J(66), out });
      });
      s += ink(t, tAdd, X, 690, '1 + 2 + 3 = 6 boxes', {
        ...J(70),
        ans: S.said('is six', tAdd),
        out,
      });
      s += eq(t, t36, X, 820, ['=', ['6', '36']], { size: 92, out });
      s += eq(t, t6th, X + 270, 820, ['=', ['1', '6']], { size: 92, fill: W.GREEN_D, out });
      s += ink(t, tQ2, X, 180, 'P(both the same)', J(72, W.SKY_D));
      s += ink(t, tDiag, X, 265, 'the other diagonal', { size: 48 });
      s += eq(t, tSix, X, 390, ['=', ['6', '36']], { size: 92 });
      s += eq(t, tSo, X + 270, 390, ['=', ['1', '6']], { size: 92, fill: W.GREEN_D });
      s += ink(t, tDiff, X, 590, 'P(different)', J(72, W.SKY_D));
      s += eq(t, tOne, X, 720, ['=  1  −', ['1', '6']], { size: 92 });
      s += eq(t, t56, X + 410, 720, ['=', ['5', '6']], { size: 92, fill: W.GREEN_D });
      s += Board.kid(t, 'talia', P('thumbsUp', 'proud', -20), {
        x: 1760,
        y: 925,
        h: 290,
        a: tNo - 0.3,
      });
      return s;
    },
  });
})();
