// Scene 5, two spinners and a product: a tray of 3 rows and 4 columns. The four odd products are
// fewer, so count them first and take them away.
(() => {
  const W = Work;
  const { ink } = St;
  const { eq, spinner, group, vis, tile } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tHere = S.said('Here are two'),
        tA = S.said('One has the'),
        tB = S.said('The other has'),
        tSpin = S.said('We spin both'),
        tMul = S.said('and multiply'),
        tProd = S.said('The answer is called'),
        tHow = S.said('How many boxes'),
        t12 = S.said('Three times four'),
        tW = S.said('Write the product'),
        rows = [S.said('The first row'), S.said('The next row'), S.said('The last row')],
        first = [S.said('five,', rows[0]), S.said('ten,', rows[1]), S.said('fifteen,', rows[2])],
        ends = [S.end('eight', rows[0]), S.end('sixteen', rows[1]), S.end('twenty-four', rows[2])],
        tQ = S.said('What is the probability of an even'),
        tOdd = S.said('Count the odd'),
        t5 = S.said('Five,', tOdd),
        odd = {
          5: t5,
          7: S.said('seven,', t5),
          15: S.said('fifteen', t5),
          21: S.said('twenty-one', t5),
        },
        t4 = S.said('Four odd'),
        t8 = S.said('So twelve'),
        tF = S.said('Eight out'),
        tS = S.said('two thirds'),
        tEnd = S.said('The tray does not');
      let s = Board.board(t, { label: 'Sometimes we multiply' });
      // the spinners: large first, then small above the working
      const u = K.ease.io(K.prog(t, tHow - 0.2, 0.9));
      const spin = (x0, x1, labels, a, lbl, stop) =>
        group(
          vis(t, a),
          spinner(t, {
            x: K.lerp(x0, x1, u),
            y: K.lerp(430, 190, u),
            r: K.lerp(250, 118, u),
            labels,
            a: tSpin,
            stop,
            cols: lbl,
            rest: 200,
          }),
        );
      s += spin(560, 1240, D.times.rows, tHere, ['#93C3EA', '#F3DF83', '#93D1B0'], 1);
      s += spin(1360, 1560, D.times.cols, tHere, ['#F0A8A2', '#C7B6EA', '#F6BFD6', '#FBE3C0'], 1);
      s += ink(t, tA, 560, 770, '1 to 3', { ...J(60), anchor: 'middle', out: tMul });
      s += ink(t, tB, 1360, 770, '5 to 8', { ...J(60), anchor: 'middle', out: tMul });
      s += ink(t, tMul + 0.3, 960, 820, '2 × 6 = 12', {
        ...J(110),
        anchor: 'middle',
        out: tHow - 0.2,
      });
      s += HUD.timedPill(t, 1440, 785, 'the product', tProd + 0.9, {
        tone: 'brass',
        size: 56,
        out: tHow - 0.2,
      });
      s += Tray.draw(t, {
        x: 210,
        y: 180,
        cw: 190,
        ch: 180,
        cols: D.times.cols,
        rows: D.times.rows,
        down: true,
        a: tHow,
        colHead: (n, x, y) => tile(x, y + 10, 92, 92, n, { fill: '#FBE3C0', size: 60 }),
        rowHead: (n, x, y) => tile(x, y, 92, 92, n, { fill: '#DDEBFA', size: 60 }),
        cell: (c, r, i, j) => {
          const v = c * r,
            isOdd = v % 2 === 1;
          const step = (ends[j] - 0.3 - first[j]) / 3;
          const red = isOdd && t > odd[v],
            green = !isOdd && t > t8;
          return {
            text: v,
            a: first[j] + step * i,
            size: 78,
            fill: red ? '#F6D5D2' : green ? '#CDEBDD' : t > tW && t < rows[0] ? '#FDF6DF' : null,
            ring: red && t < t8 ? W.RED_D : green ? W.GREEN_D : null,
          };
        },
      });
      const X = 1080;
      s += ink(t, t12, X, 410, '3 × 4 = 12 boxes', { ...J(72), ans: S.said('is twelve', t12) });
      s += ink(t, tQ, X, 520, 'P(even product)', J(72, W.SKY_D));
      s += ink(t, t4, X, 620, '4 odd boxes', J(62, W.RED_D));
      s += ink(t, t8, X, 710, '12 − 4 = 8 even boxes', { ...J(62), ans: S.said('is eight', t8) });
      s += eq(t, tF, X, 840, ['=', ['8', '12']], { size: 90 });
      s += eq(t, tS, X + 260, 840, ['=', ['2', '3']], { size: 90, fill: W.GREEN_D });
      s += HUD.timedPill(t, 590, 885, '3 rows and 4 columns: that is fine', tEnd, {
        tone: 'brass',
        size: 46,
      });
      return s;
    },
  });
})();
