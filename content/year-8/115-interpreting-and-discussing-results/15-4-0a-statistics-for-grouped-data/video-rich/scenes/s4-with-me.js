// Scene 4, with me: the new route, 25 mornings. Modal class 0 to under 5 (frequency 11); median:
// the 13th value, running totals 11, 19, so 5 to under 10 (not the modal class); midpoints 2.5,
// 7.5, 12.5, 17.5; total 172.5; 172.5 / 25 = 6.9 minutes. One table across the whole board.
(() => {
  const W = Work;
  const { P, H, ink } = St;
  const { J } = Tb;
  const R = D.route;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tRoute = S.said('The school tries'),
        rows = [
          S.said('Zero to under five: eleven'),
          S.said('Five to under ten: eight'),
          S.said('Ten to under fifteen'),
          S.said('Fifteen to under twenty'),
        ],
        num = [
          S.said('eleven.', rows[0]),
          S.said('eight.', rows[1]),
          S.said('four.', rows[2]),
          S.said('two.', rows[3]),
        ],
        tMode = S.said('The modal class?'),
        tEleven = S.said('The greatest frequency is'),
        tModeIs = S.said('so it is zero'),
        tMed = S.said('The median?'),
        t13 = S.said('the middle one is'),
        tRun = S.said('The running totals are'),
        r1 = S.said('eleven, then', tRun),
        r2 = S.said('nineteen.', tRun),
        tIn = S.said('So the thirteenth'),
        tInC = S.said('five to under ten', tIn),
        tMid = S.said('Now the midpoints'),
        tHalved = S.said('halved,'),
        ms = [
          S.said('two point five'),
          S.said('seven point five'),
          S.said('twelve point five'),
          S.said('seventeen point five'),
        ],
        tWhole = S.said('A midpoint does not'),
        tMul = S.said('Multiply each one'),
        tTot = S.said('The total is'),
        tDiv = S.said('Divide by twenty-five'),
        tIs = S.said('and the estimate of the mean');
      let s = Board.board(t, { label: 'Your go, with me: the new route, 25 mornings' });
      s += HUD.banner(t, 0.2, 'Your go, with me', { size: 64, y: 480, out: tRoute + 1.2 });
      if (t < tRoute + 1.2)
        return (
          s +
          Board.kid(t, 'nadeen', H('clipboard', 'happy', 0), {
            x: 960,
            h: 300,
            a: 0.3,
            out: tRoute + 1.2,
          })
        );
      s += Tb.table(t, {
        x: 88,
        y: 120,
        rows: 4,
        rh: 92,
        size: 58,
        headH: 112,
        cols: [
          {
            w: Tb.room(t, tRun - 0.7, 760, 420),
            head: ['Delay, d', '(minutes)'],
            a: tRoute + 1.3,
            cells: R.label,
            at: (i) => rows[i],
          },
          {
            w: Tb.room(t, tRun - 0.7, 480, 260),
            head: ['Frequency'],
            a: tRoute + 1.3,
            cells: R.freq,
            at: (i) => num[i],
          },
          {
            w: 260,
            head: ['Running', 'total'],
            a: tRun,
            col: W.BRASS_D,
            cells: R.running,
            at: (i) => [r1, r2, tIn, tIn + 0.2][i],
          },
          { w: 260, head: ['Midpoint'], a: tMid, col: W.BRASS_D, cells: R.mid, at: (i) => ms[i] },
          {
            w: 544,
            head: ['Midpoint × frequency'],
            a: tMul,
            col: W.SKY_D,
            cells: R.mid.map((m, i) => `${m} × ${R.freq[i]} = ${R.prod[i]}`),
            at: (i) => tMul + 0.4 + i * 0.45,
          },
        ],
        totalAt: tMed + 0.4,
        total: [
          [0, 'Total', tMed + 0.6],
          [1, String(R.n), tMed + 0.6],
          [4, String(R.total), tTot + 0.4, W.SKY_D],
        ],
        lit: [
          { col: 1, from: tMode, to: tEleven },
          { row: R.modal, from: tEleven, to: tMed },
          { row: R.medianIn[0], from: tIn, to: tMid },
          { row: 0, from: tMid + 1, to: ms[1] },
          { col: 3, from: ms[1], to: tMul },
          { col: 4, from: tMul, to: tDiv },
        ],
      });
      // the three answers in a row
      const box = (x, w, a, end, name, sub, ans, at, col) => {
        const k = W.fadeIn(t, a, 0.4);
        if (k <= 0) return '';
        const on = t < end;
        return (
          `<g opacity="${k.toFixed(3)}"><rect x="${x}" y="716" width="${w}" height="206" rx="22" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS : W.LINE}" stroke-width="3"/>${HUD.T(x + 28, 772, name, { anchor: 'start', size: 44, fill: W.INK2 })}</g>` +
          ink(t, sub[1], x + 28, 822, sub[0], { size: 36 }) +
          ink(t, at, x + 28, 896, ans, J(62, col))
        );
      };
      s += box(
        88,
        520,
        tMode,
        tMed,
        'Modal class',
        [`greatest frequency: ${R.freq[R.modal]}`, tEleven],
        R.label[R.modal],
        tModeIs,
        W.SKY_D,
      );
      s += box(
        632,
        520,
        tMed,
        tMid,
        'Median class',
        [`${R.n} values: the ${R.places[0]}th`, t13],
        R.label[R.medianIn[0]],
        tInC,
        W.SKY_D,
      );
      s += box(
        1176,
        656,
        tDiv,
        S.dur,
        'Estimate of the mean',
        [`${R.total} ÷ ${R.n}`, tDiv + 0.2],
        `${R.mean} minutes`,
        tIs + 0.8,
        W.GREEN_D,
      );
      if (t > tHalved - 1.2 && t < tDiv - 0.2) {
        s += ink(t, tHalved - 1.2, 1200, 790, '(0 + 5) ÷ 2 = 2.5', {
          ...J(56, W.BRASS_D),
          out: tDiv - 0.6,
        });
        s += ink(t, tWhole, 1200, 860, 'It can be a decimal.', { size: 42, out: tDiv - 0.6 });
      }
      s += Board.kid(t, 'mohamed', P('count', 'determined', -20), {
        x: 1640,
        h: 300,
        y: 640,
        a: tMode,
        out: tMid - 0.4,
      });
      return s;
    },
  });
})();
