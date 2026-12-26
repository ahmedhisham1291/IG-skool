// Scene 7, your turn, exam style [5]: 30 dogs in classes of 5 kg. (a) midpoints 7.5, 12.5, 17.5,
// 22.5; (b) the polygon; (c) under 15 kg: 4 + 8 = 12, and 12/30 = 2/5.
(() => {
  const W = Work;
  const { P, H, by, ink, g, table, frac } = St;
  const Q = D.dogs,
    U = Q.below(15);
  const G = Plot({
    x: 1050,
    y: 800,
    w: 760,
    h: 600,
    xs: [0, 25, 5],
    ys: [0, 14, 2],
    xTitle: 'Mass (kg)',
    yTitle: 'Frequency (dogs)',
    title: 'Masses of 30 dogs',
  });
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tVet = S.said('A vet records'),
        tTab = tVet + 1.4,
        qa = S.said('Part a'),
        qb = S.said('Part b'),
        qc = S.said('Part c'),
        tSimple = S.said('Give it in'),
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready?'),
        aa = S.said('Part a.', tReady),
        tHalf = S.said('Half of that', aa),
        ab = S.said('Part b.', tReady),
        tPlot = ['four', 'eight', 'eleven', 'seven'].map((w) => S.said(w, ab)),
        tJoin = S.said('Join them', ab),
        ac = S.said('Part c.', tReady),
        tFirst = S.said('means the first two', ac),
        tSum = S.said('Four plus eight', ac),
        tFr = S.said('Twelve out of', ac),
        tFr2 = S.said('is two fifths', ac);
      const tM = [
        S.said('seven point five', aa),
        S.said('twelve point five', aa),
        S.said('seventeen point five', aa),
        S.said('twenty-two point five', aa),
      ];
      let s = Board.board(t, { label: 'Your turn: exam style' });
      s += table(t, {
        x: 90,
        y: 120,
        rh: 80,
        size: 52,
        cols: [
          { w: 350, head: 'Mass, m (kg)', at: tTab },
          { w: 220, head: 'Frequency', at: tTab },
          { w: 230, head: 'Midpoint', at: aa },
        ],
        rows: Q.labels.map((l, i) => [l, Q.freq[i], Q.mids[i]]),
        at: (r, c) => (c < 2 ? tTab + 0.2 : tM[r]),
        col: (r, c) => (c === 2 ? W.BRASS_D : W.INK),
        hl: (r) => (t > tFirst && r < 2 ? W.BRASS_L : null),
      });
      // the question, on the right, until the answers start
      const k = 1 - W.fadeIn(t, aa - 0.1, 0.4);
      if (k > 0) {
        const mark = (at, y, n) =>
          ink(t, at, 1820, y, `[${n}]`, { anchor: 'end', size: 44, fill: W.INK2 });
        const L = (at, y, txt, x = 1010) => ink(t, at, x, y, txt, { size: 46 });
        const tag = (at, y, l) => ink(t, at, 930, y, `(${l})`, { size: 46, fill: W.INK2 });
        let b = ink(t, tVet, 930, 190, 'A vet records the masses of 30 dogs.', { j: 1, size: 54 });
        b +=
          tag(qa, 310, 'a') +
          L(qa, 310, 'Write down the midpoint of') +
          L(qa, 368, 'each class.') +
          mark(qa, 368, 1);
        b += tag(qb, 480, 'b') + L(qb, 480, 'Draw the frequency polygon.') + mark(qb, 540, 2);
        b +=
          tag(qc, 650, 'c') +
          L(qc, 650, 'What fraction of the dogs have') +
          L(qc, 708, 'a mass of less than 15 kg?');
        b += L(tSimple, 766, 'Give it in its simplest form.') + mark(tSimple, 824, 2);
        b += g(W.fadeIn(t, tVet) * (1 - W.fadeIn(t, tPause - 0.1)), Draw.dog(490, 900, 1.15));
        b += HUD.pauseCard(t, tPause + 0.6, tReady - tPause - 1.2, 490, 740);
        s += g(k, b);
      }
      // the answers
      s += ink(t, aa, 90, 606, '(a)', { size: 44, fill: W.INK2 });
      s += ink(t, aa + 0.6, 180, 608, 'Add the ends, then halve', { j: 1, size: 56 });
      Q.classes.forEach(([p, q], i) => {
        const o = { j: 1, size: 68, out: ab - 0.2 };
        const y = 220 + i * 125;
        s += ink(
          t,
          i ? tM[i] - 0.5 : aa + 0.6,
          1010,
          y,
          i ? `(${p} + ${q}) ÷ 2` : `(${p} + ${q})`,
          o,
        );
        if (!i) s += ink(t, tHalf, 1010 + HUD.tw(`(${p} + ${q})`, 68), y, '\u00a0÷ 2', o);
        s += ink(t, tM[i], 1034 + HUD.tw('(20 + 25) ÷ 2', 68), y, `= ${Q.mids[i]} kg`, {
          ...o,
          fill: W.BRASS_D,
        });
      });
      s += ink(t, ab, 90, 696, '(b)', { size: 44, fill: W.INK2 });
      s += ink(t, ab + 0.6, 180, 698, 'Plot, then join in order', { j: 1, size: 56 });
      s += ink(t, ac, 90, 812, '(c)', { size: 44, fill: W.INK2 });
      s += ink(t, tSum, 180, 814, `${Q.freq[0]} + ${Q.freq[1]}`, { j: 1, size: 52 });
      s += ink(t, S.said('is twelve', tSum), 180 + HUD.tw('4 + 8 ', 52), 814, `= ${U.n} dogs`, {
        j: 1,
        size: 52,
      });
      s += frac(t, tFr, 640, 812, U.n, Q.total, { size: 64 });
      s += ink(t, tFr2, 700, 814, '=', { j: 1, size: 64 });
      s += frac(t, tFr2, 790, 812, U.simple[0], U.simple[1], { size: 64, fill: W.GREEN_D });
      s += ink(t, tFr2, 180, 900, 'of the dogs', { j: 1, size: 52, fill: W.GREEN_D });
      let a = G.band(5, 15, W.fadeIn(t, tFirst)) + G.axes(W.fadeIn(t, ab));
      a += Boxes.string(G, Q.points, K.prog(t, tJoin + 0.2, 1.8));
      Q.points.forEach(([m, v], i) => {
        a += Boxes.pin(G, m, v, K.pop(t, tPlot[i]));
        a += g(
          W.fadeIn(t, tPlot[i]),
          HUD.T(G.X(m), G.Y(v) - 30, String(v), { size: 50, fill: W.SKY_D }),
        );
      });
      s += a;
      s += Board.kid(
        t,
        'youssef',
        by(t, [
          [0, H('pencil', 'thinking', -25)],
          [ab, H('pencil', 'happy', -25)],
        ]),
        {
          x: 1780,
          a: aa + 0.3,
          out: ab - 0.2,
          h: 230,
        },
      );
      return s;
    },
  });
})();
