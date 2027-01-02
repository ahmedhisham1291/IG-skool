// Scene 7, exam practice: spinner A (1 to 4) and spinner B (1 to 5). Four parts, a 5-second pause,
// then the tray of 20 boxes gives every answer.
(() => {
  const W = Work;
  const { ink } = St;
  const { eq, spinner, group, vis, tile } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  const CA = ['#93C3EA', '#F3DF83', '#93D1B0', '#F0A8A2'],
    CB = ['#93C3EA', '#F3DF83', '#93D1B0', '#F0A8A2', '#C7B6EA'];
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tHere = S.said('Here are two'),
        tSA = S.said('Spinner A'),
        tSB = S.said('Spinner B'),
        qA = S.said('Part A'),
        qB = S.said('Part B'),
        qC = S.said('Part C'),
        qD = S.said('Part D'),
        tPause = S.said('work it out') + 0.9,
        tR = S.said('Ready'),
        aA = S.said('Part A', tR),
        aB = S.said('Part B', tR),
        aC = S.said('Part C', tR),
        aD = S.said('Part D', tR),
        t20 = S.said('is twenty', aA),
        pairs = ['One and one', 'two and two', 'three and three', 'four and four'].map((p) =>
          S.said(p, aB),
        ),
        tB4 = S.said('Four boxes out', aB),
        tB5 = S.said('one fifth', aB),
        rowAt = ['one,', 'two,', 'three,', 'four,'].map((n) => S.said(`If A shows ${n}`, aC)),
        boxAt = [0, S.said('B must', aC), S.said('B can', rowAt[2]), S.said('B can', rowAt[3])],
        tSum = S.said('One plus two', aC),
        tC6 = S.said('Six out of', aC),
        tC3 = S.said('three tenths', aC),
        tD4 = S.said('Four boxes are', aD),
        tD16 = S.said('and sixteen', aD),
        tD5 = S.said('So it is one fifth', aD);
      let s = Board.board(t, { label: 'Exam practice' });
      const go = tR + 0.3;
      const ring = (a, x, y, r, labels, cols, name) =>
        group(
          vis(t, a, go),
          spinner(t, { x, y, r, labels, cols, rest: name === 'A' ? 30 : 210 }) +
            HUD.T(x - r - 85, y + 26, name, { size: 84 }),
        );
      s += ring(tHere, 560, 300, 170, D.exam.rows, CA, 'A');
      s += ring(tHere, 560, 720, 170, D.exam.cols, CB, 'B');
      s += ink(t, tSA, 770, 318, '1 to 4', { ...J(56), out: go });
      s += ink(t, tSB, 770, 738, '1 to 5', { ...J(56), out: go });
      const head = (n, x, y, fill) => tile(x, y, 84, 84, n, { fill, size: 56 });
      s += Tray.draw(t, {
        x: 200,
        y: 160,
        cw: 150,
        ch: 152,
        cols: D.exam.cols,
        rows: D.exam.rows,
        a: go + 0.3,
        colName: 'spinner B',
        nameDy: 138,
        rowName: 'spinner A',
        colHead: (n, x, y) => head(n, x, y + 4, '#FBE3C0'),
        rowHead: (n, x, y) => head(n, x, y, '#DDEBFA'),
        cell: (b, a, i, j) => {
          const c = t > aC && t < aD;
          const same = a === b && ((t > pairs[a - 1] && t < aC) || t > tD4);
          const big = c && a + b > 6 && t > boxAt[a - 1];
          const row = c && t > rowAt[a - 1] && t < (rowAt[a] ?? tSum);
          const diff = a !== b && t > tD16;
          return {
            text: c ? a + b : `${a}, ${b}`,
            a: aA + 0.4 + (i + j * 5) * 0.06,
            size: c ? 68 : 52,
            fill: same ? '#CDEBDD' : big ? '#CFE3F6' : diff ? '#F6D5D2' : row ? '#FDF6DF' : null,
            ring: same ? W.GREEN_D : big ? W.SKY_D : null,
          };
        },
      });
      const X = 1020;
      const part = (y, a, l, txt) =>
        ink(t, a, X, y, l, J(52, W.BRASS_D)) + ink(t, a, X + 80, y, txt, { size: 42 });
      s += part(150, qA, '(a)', 'How many outcomes?');
      s += ink(t, aA + 0.5, X + 80, 235, '4 × 5 =', J(66));
      s += ink(t, t20, X + 330, 235, '20', J(72, W.GREEN_D));
      s += part(340, qB, '(b)', 'P(both show the same number)');
      s += eq(t, tB4, X + 80, 430, ['=', ['4', '20']], { size: 76 });
      s += eq(t, tB5, X + 310, 430, ['=', ['1', '5']], { size: 76, fill: W.GREEN_D });
      s += part(560, qC, '(c)', 'P(total is more than 6)');
      s += ink(t, boxAt[1], X + 80, 635, '1', { ...J(56, W.SKY_D), out: tC6 - 0.1 });
      s += ink(t, boxAt[2], X + 125, 635, '+ 2', { ...J(56, W.SKY_D), out: tC6 - 0.1 });
      s += ink(t, boxAt[3], X + 236, 635, '+ 3', { ...J(56, W.SKY_D), out: tC6 - 0.1 });
      s += ink(t, S.said('is six', tSum), X + 334, 635, '= 6 boxes', {
        ...J(56, W.SKY_D),
        out: tC6 - 0.1,
      });
      s += eq(t, tC6, X + 80, 650, ['=', ['6', '20']], { size: 76 });
      s += eq(t, tC3, X + 310, 650, ['=', ['3', '10']], { size: 76, fill: W.GREEN_D });
      s += part(775, qD, '(d)', 'Karim: “The same, or different.');
      s += ink(t, qD + 2.5, X + 80, 832, 'So P(the same) is a half.” Why not?', { size: 42 });
      s += ink(t, tD4, X + 80, 912, '4 the same,', J(50, W.GREEN_D));
      s += ink(t, tD16, X + 366, 912, '16 different:', J(50, W.RED_D));
      s += ink(t, tD5, X + 674, 912, '1/5  ✓', J(56, W.GREEN_D));
      // small, and between the two spinners: every number stays in sight during the pause
      s += `<g transform="translate(856 512) scale(0.64)">${HUD.pauseCard(t, tPause, 5, 0, 0)}</g>`;
      return s;
    },
  });
})();
