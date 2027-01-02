// Scene 2, the idea: the outcomes of one dice, then a dice and a coin in a tray with one box for
// every outcome. Count the boxes, count the ones you want.
(() => {
  const W = Work;
  const { ink } = St;
  const { die, coin, eq, group, vis } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tSix = S.said('Six numbers'),
        tEach = S.said('and we call'),
        tEq = S.said('They are equally'),
        tP5 = S.said('What is the probability of a five'),
        tOne = S.said('One outcome out'),
        tSixth = S.said('So it is one sixth'),
        tCoin = S.said('Now add a coin'),
        tHow = S.said('How do we see'),
        tTray = S.said('Draw a tray'),
        tCols = S.said('The dice goes along'),
        tRows = S.said('The coin goes up'),
        tBox = S.said('Every box'),
        tName = S.said('In maths'),
        tH4 = S.said('This box is'),
        tMany = S.said('How many boxes'),
        tTwo = S.said('Two rows'),
        tAll = S.said('All twelve are'),
        tQ = S.said('What is the probability of a head'),
        tH5 = S.said('Head and five'),
        tH6 = S.said('Head and six'),
        t2 = S.said('Two boxes out'),
        tS2 = S.said('That is one sixth'),
        tM = S.said('So here is the method'),
        tM1 = S.said('Draw the grid'),
        tM2 = S.said('Count all the'),
        tM3 = S.said('Count the boxes you');
      let s = Board.board(t, { label: 'The idea' });
      if (t < tCoin + 0.4) {
        const k = vis(t, 0.3, tCoin - 0.1);
        let g = '';
        for (let n = 1; n <= 6; n++) {
          const a = n === 1 ? 0.3 : tSix + (n - 2) * 0.16;
          const first = n === 1 && t < tSix;
          g += group(
            first ? 1 : vis(t, a, null, 0.3),
            first
              ? die(960, 380, 240, (Math.floor(t * 1.2) % 6) + 1)
              : die(335 + (n - 1) * 250, 300, 190, n, {
                  ring: n === 5 && t > tP5 ? W.GREEN_D : null,
                }),
          );
        }
        s += group(k, g);
        s += ink(t, tEach, 960, 510, '6 outcomes', {
          ...J(84, W.SKY_D),
          anchor: 'middle',
          out: tCoin - 0.1,
        });
        s += ink(t, tEq, 960, 610, 'They are equally likely.', {
          ...J(68),
          anchor: 'middle',
          out: tCoin - 0.1,
        });
        s += ink(t, tP5, 620, 788, 'P(5)  =', { ...J(92, W.INK), out: tCoin - 0.1 });
        s += eq(t, tOne, 950, 756, [['1', '6']], { size: 104, fill: W.GREEN_D, out: tCoin - 0.1 });
        s += ink(t, tSixth, 1080, 788, 'one sixth', { ...J(76, W.GREEN_D), out: tCoin - 0.1 });
        return s;
      }
      s += group(
        vis(t, tCoin, tTray - 0.1),
        coin(760, 420, 130, 'H') + HUD.T(960, 455, '+', { size: 130 }) + die(1180, 420, 240, 4),
      );
      s += ink(t, tHow, 960, 740, 'How do we see every outcome?', {
        ...J(76, W.SKY_D),
        anchor: 'middle',
        out: tTray - 0.1,
      });
      const X = 1215;
      s += Tray.draw(t, {
        x: 210,
        y: 210,
        cw: 158,
        ch: 190,
        cols: D.coin.cols,
        rows: D.coin.rows,
        down: true,
        a: tTray,
        colsAt: tCols,
        rowsAt: tRows,
        colName: 'dice',
        nameDy: 158,
        rowName: 'coin',
        colHead: (n, x, y) => die(x, y + 6, 92, n),
        rowHead: (c, x, y) => coin(x, y, 50, c),
        cell: (d, c, i, j) => {
          const star = c === 'H' && d === 4;
          const want = (d === 5 && t > tH5) || (d === 6 && t > tH6);
          const on = c === 'H' && want && t > tQ;
          const n = i + j * 6;
          const flash = t > tBox && t < tName && Math.floor((t - tBox) / 0.16) === n;
          return {
            text: c + d,
            size: 64,
            a: star ? tH4 : tMany + n * 0.1,
            fill: on ? '#CDEBDD' : flash || (star && t > tH4 && t < tMany) ? '#F3DF83' : null,
            ring: on ? W.GREEN_D : star && t > tH4 && t < tMany ? W.BRASS_D : null,
          };
        },
      });
      s += ink(t, tBox, X, 250, '1 box', { ...J(84), out: tMany });
      s += ink(t, tBox + 0.5, X, 340, '= 1 outcome', { ...J(84, W.SKY_D), out: tMany });
      s += ink(t, tName, X, 480, 'A tray in maths:', { size: 46, fill: W.INK2, out: tMany });
      s += ink(t, S.said('a grid', tName), X, 580, 'a grid, or a table', {
        ...J(70, W.GREEN_D),
        out: tMany,
      });
      s += ink(t, tH4, X, 720, 'H4: a head and a 4', { ...J(62, W.BRASS_D), out: tMany });
      s += ink(t, tTwo, X, 230, '2 × 6 = 12 boxes', {
        ...J(76),
        ans: S.said('Twelve', tTwo),
        out: tM,
      });
      s += ink(t, tAll, X, 310, 'all equally likely', { size: 48, out: tM });
      s += ink(t, tQ, X, 440, 'P(head and more', { ...J(62, W.SKY_D), out: tM });
      s += ink(t, tQ, X, 515, 'than 4)', { ...J(62, W.SKY_D), out: tM });
      s += eq(t, t2, X, 660, ['=', ['2', '12']], { size: 100, out: tM });
      s += eq(t, tS2, X + 270, 660, ['=', ['1', '6']], { size: 100, fill: W.GREEN_D, out: tM });
      s += ink(t, tM, X, 250, 'The method', { ...J(76, W.BRASS_D) });
      [
        [tM1, '1', 'Draw the grid.'],
        [tM2, '2', 'Count all the boxes.'],
        [tM3, '3', 'Count the boxes', 'you want.'],
      ].forEach(([a, n, l1, l2], i) => {
        const y = 390 + i * 130;
        s += group(
          vis(t, a),
          `<circle cx="${X + 34}" cy="${y - 20}" r="38" fill="${W.INK}"/>${HUD.T(X + 34, y - 4, n, { size: 46, fill: '#FFFFFF' })}`,
        );
        s += ink(t, a, X + 92, y, l1, J(60));
        if (l2) s += ink(t, a, X + 92, y + 68, l2, J(60));
      });
      return s;
    },
  });
})();
