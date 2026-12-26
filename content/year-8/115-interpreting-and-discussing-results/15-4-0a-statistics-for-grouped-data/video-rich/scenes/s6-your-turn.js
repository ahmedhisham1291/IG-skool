// Scene 6, your turn, exam style [6]: 20 swimmers over 50 m, 30-40: 3, 40-50: 9, 50-60: 5, 60-70:
// 3 seconds. (a) modal class and median class both 40 to under 50; (b) range 70 - 30 = 40;
// (c) midpoints 35, 45, 55, 65, total 980, 980 / 20 = 49. A 5-second pause first. The exam sheet:
// the table on the left (its working columns grow with the answers), the parts on the right.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Tb;
  const G = D.swim;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tTable = S.said('The table shows'),
        tA = S.said('Part a'),
        tB = S.said('Part b'),
        tC = S.said('Part c'),
        tPause = S.said('work it out.') + 0.7,
        tGreat = S.said('The greatest frequency is nine'),
        tModal = S.said('so the modal class'),
        tRun = S.said('The running totals are'),
        r1 = S.said('three, then', tRun),
        r2 = S.said('twelve.', tRun),
        tMed = S.said('So the median is in'),
        tB2 = S.said('Seventy minus thirty'),
        tMid = S.said('The midpoints are'),
        ms = [
          S.said('thirty-five'),
          S.said('forty-five'),
          S.said('fifty-five'),
          S.said('sixty-five'),
        ],
        tMul = S.said('Multiply each by'),
        tTot = S.said('nine hundred and eighty'),
        tDiv = S.said('Divide by twenty'),
        tIs = S.said('The estimate of the mean is');
      let s = Board.board(t, { label: 'Exam practice' });
      s += ink(t, tTable, 88, 160, 'Times of 20 swimmers over 50 metres', J(52));
      s += Tb.table(t, {
        x: 88,
        y: 200,
        rows: 4,
        rh: 104,
        size: 54,
        headH: 112,
        cols: [
          {
            w: Tb.room(t, tPause - 0.6, 700, 320),
            head: ['Time, t', '(seconds)'],
            a: tTable + 0.6,
            cells: G.label,
          },
          {
            w: Tb.room(t, tPause - 0.6, 480, 200),
            head: ['Frequency'],
            a: tTable + 0.6,
            cells: G.freq,
          },
          {
            w: 170,
            head: ['Running', 'total'],
            a: tRun,
            col: W.BRASS_D,
            cells: G.running,
            at: (i) => [r1, r2, r2 + 0.5, r2 + 0.7][i],
          },
          {
            w: 170,
            head: ['Mid-', 'point'],
            a: tMid,
            col: W.BRASS_D,
            cells: G.mid,
            at: (i) => ms[i],
          },
          {
            w: 370,
            head: ['Midpoint ×', 'frequency'],
            a: tMul,
            col: W.SKY_D,
            cells: G.mid.map((m, i) => `${m} × ${G.freq[i]} = ${G.prod[i]}`),
            at: (i) => tMul + 0.3 + i * 0.35,
          },
        ],
        totalAt: tMul,
        total: [
          [0, 'Total', tMul + 0.3],
          [1, String(G.n), tDiv],
          [4, String(G.total), tTot, W.SKY_D],
        ],
        lit: [
          { row: G.modal, from: tGreat, to: tB2 - 0.6 },
          { row: 3, col: 0, from: tB2, to: tMid - 0.6 },
          { row: 0, col: 0, from: tB2, to: tMid - 0.6 },
          { col: 3, from: tMid, to: tMul },
          { col: 4, from: tMul, to: tIs },
        ],
      });
      const X = 1370;
      const q = (at, y, lab, marks, lines) => {
        s += ink(t, at, X, y, lab, J(42));
        s += ink(t, at + 0.6, 1840, y, marks, { anchor: 'end', size: 34, fill: W.INK2 });
        lines.forEach((l, j) => (s += ink(t, at, X, y + 46 + j * 42, l, { size: 33 })));
      };
      q(tA, 110, '(a)', '[2]', [
        'Write the modal class interval',
        'and the class interval where',
        'the median lies.',
      ]);
      s += ink(t, tModal, X, 294, `modal: ${G.label[G.modal]}  ✓`, J(44, W.GREEN_D));
      s += ink(t, tMed, X, 348, `median: ${G.label[G.medianIn[0]]}  ✓`, J(44, W.GREEN_D));
      q(tB, 430, '(b)', '[1]', ['Estimate the range.']);
      s += ink(t, tB2, X, 536, `${G.high} − ${G.low} = ${G.range} s  ✓`, J(52, W.GREEN_D));
      q(tC, 630, '(c)', '[3]', ['Estimate the mean.']);
      s += ink(t, tDiv, X, 740, `${G.total} ÷ ${G.n}`, J(52, W.GREEN_D));
      s += ink(t, tIs + 0.8, X, 820, `= ${G.mean} seconds  ✓`, J(60, W.GREEN_D));
      s += `<path d="M 1340 80 V 900" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, tA).toFixed(3)}"/>`;
      s += HUD.pauseCard(t, tPause, 5, 980, 520);
      return s;
    },
  });
})();
