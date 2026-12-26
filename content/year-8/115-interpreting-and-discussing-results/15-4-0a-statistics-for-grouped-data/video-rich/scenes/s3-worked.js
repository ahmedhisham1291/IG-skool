// Scene 3, worked example (exam level): an estimate of the mean of Nadeen's 20 mornings. Midpoints
// 2, 6, 10, 14; midpoint x frequency 6, 48, 50, 56; total 160; 160 / 20 = 8 minutes. An estimate,
// because the midpoints stand in for the single values. The table grows column by column.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Tb;
  const B = D.bus;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tWork = S.said('Work out an estimate'),
        tNot = S.said('We do not know the single'),
        tMiddle = S.said('So we take every value'),
        tMid = S.said('That middle is the midpoint'),
        tAdd = S.said('Add the two ends'),
        tZero = S.said('Zero plus four'),
        tTwo = S.said('and half of that'),
        tNext = S.said('The next midpoints'),
        nx = [S.said('six,', tNext), S.said('ten and', tNext), S.said('fourteen.', tNext)],
        tMul = S.said('Now multiply each'),
        pr = [
          S.said('Two times three'),
          S.said('Six times eight'),
          S.said('Ten times five'),
          S.said('Fourteen times four'),
        ],
        tSum = S.said('Add them up'),
        tAll = S.said('That is an estimate of all'),
        tDiv = S.said('Now divide by'),
        tDiv2 = S.said('One hundred and sixty divided'),
        tIs = S.said('The estimate of the mean is'),
        tWhy = S.said('Why only an estimate'),
        tUsed = S.said('Because we used');
      let s = Board.board(t, { label: 'Exam practice' });
      s += ink(t, tWork, 88, 160, 'Work out an estimate of the mean delay.', J(56));
      s += Tb.table(t, {
        x: 88,
        y: 200,
        rows: 4,
        rh: 88,
        size: 56,
        headH: 104,
        cols: [
          { w: Tb.room(t, tMid - 0.7, 660, 350), head: ['Delay, d', '(minutes)'], cells: B.label },
          { w: Tb.room(t, tMid - 0.7, 460, 220), head: ['Frequency'], cells: B.freq },
          {
            w: 220,
            head: ['Midpoint'],
            a: tMid,
            col: W.BRASS_D,
            cells: B.mid,
            at: (i) => (i ? nx[i - 1] : tTwo + 0.6),
          },
          {
            w: 400,
            head: ['Midpoint ×', 'frequency'],
            a: tMul,
            col: W.SKY_D,
            cells: B.mid.map((m, i) => `${m} × ${B.freq[i]} = ${B.prod[i]}`),
            at: (i) => pr[i],
          },
        ],
        totalAt: tSum - 0.2,
        total: [
          [0, 'Total', tSum],
          [1, String(B.n), tDiv],
          [3, String(B.total), tSum + 0.6, W.SKY_D],
        ],
        lit: [
          { row: 0, from: tZero, to: tNext },
          { col: 2, from: tNext, to: tMul },
          ...pr.map((a, i) => ({ row: i, from: a, to: pr[i + 1] ?? tSum })),
          { col: 3, from: tSum, to: tDiv },
        ],
      });
      // the midpoint, on the first class
      const [p, q] = B.classes[0];
      const X = 1330;
      s += ink(t, tNot, X, 250, 'Single values: not known.', { size: 40, fill: W.RED_D });
      s += ink(t, tMiddle, X, 306, 'Take the middle of the class.', { size: 36 });
      s += Tb.classLine(t, { x: X + 40, y: 440, w: 420, from: p, to: q, a: tMiddle, at: tMid });
      s += ink(t, tAdd, X, 590, '(start + end) ÷ 2', J(44, W.INK2));
      s += ink(t, tZero, X, 660, `${p} + ${q} = ${p + q}`, J(50));
      s += ink(t, tTwo, X, 724, `${p + q} ÷ 2 = ${B.mid[0]}`, J(50, W.BRASS_D));
      // the answer
      s += ink(t, tDiv, 88, 824, 'Estimate of the mean = total ÷ total frequency', {
        size: 42,
        fill: W.INK2,
      });
      s += ink(t, tDiv2, 88, 900, `${B.total} ÷ ${B.n} = ${B.mean} minutes`, J(68, W.GREEN_D));
      s += ink(t, tWhy, 1090, 824, 'Why an estimate?', J(44, W.BRASS_D));
      s += ink(t, tUsed, 1090, 876, 'The midpoints stand in for the single', { size: 36 });
      s += ink(t, tUsed + 1.2, 1090, 922, 'values, which we do not know.', { size: 36 });
      if (t > tIs) {
        const k = W.fadeIn(t, tIs, 0.4);
        s += `<rect x="66" y="836" width="700" height="88" rx="24" fill="none" stroke="${W.GREEN_D}" stroke-width="5" opacity="${k.toFixed(3)}"/>`;
      }
      if (t > tAll && t < tDiv)
        s += ink(t, tAll, 1330, 800, 'about 160 minutes in all', { size: 40, fill: W.SKY_D });
      s += Board.kid(t, 'hana', P('present', 'explaining', -25), {
        x: 1800,
        a: tDiv,
        out: tDiv2 + 2.5,
      });
      return s;
    },
  });
})();
