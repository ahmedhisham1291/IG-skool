// Scene 2, the idea: Turbo's table and what 10 <= t < 20 means; the frequency diagram they know as
// stacks of boxes (8, 16, 10, 6); Mega's boxes hide Turbo's, so a thinner thing is needed, a line;
// a pin in the middle of the top of each stack, a string pulled tight, and the boxes taken away.
(() => {
  const W = Work;
  const B = Boxes;
  const { P, H, by, ink, g, table } = St;
  const T = D.turbo;
  const G = Plot({
    x: 1010,
    y: 800,
    w: 800,
    h: 640,
    xs: [0, 50, 10],
    ys: [0, 20, 2],
    xTitle: 'Time (minutes)',
    yTitle: 'Frequency (orders)',
  });
  // the strip under the notation: 10 is in the class, 20 is not
  const N = (v) => 960 + (v / 30) * 800;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tGr = S.said('The orders are'),
        tCl = S.said('Each group is'),
        tLk = S.said('Look at the first'),
        tLet = S.said('The letter t'),
        tMe = S.said('It means from'),
        tBut = S.said('but not including'),
        tWe = S.said('We say'),
        tFr = S.said('The number of orders'),
        tKn = S.said('You already know'),
        tTh = S.said('Think of each'),
        tOne = S.said('one box for'),
        tn = ['eight boxes', 'Then sixteen', 'Then ten', 'Then six'].map((p) => S.said(p)),
        tTen = S.said('Ten to under twenty minutes'),
        tMg = S.said("Now put Mega's"),
        tOh = S.said('Oh no'),
        tSo = S.said('So we use'),
        tName = S.said('It is called a'),
        tIs = S.said('It is a line'),
        tKeep = S.said('It is a useful'),
        tWatch = S.said('Watch'),
        tPin = S.said('Put a pin'),
        tTie = S.said('Tie a string'),
        tPull = S.said('and pull it'),
        tAway = S.said('Now take the'),
        tStr = S.said('The string shows'),
        tUp = S.said('up', tStr),
        tDown = S.said('then down');
      let s = Board.board(t, { label: 'Start with Turbo Grill' });
      s += table(t, {
        x: 90,
        y: 120,
        rh: 88,
        size: 58,
        cols: [
          { w: 430, head: 'Time, t (minutes)', at: 0.2 },
          { w: 290, head: 'Frequency', at: tFr },
        ],
        rows: T.labels.map((l, i) => [l, T.freq[i]]),
        at: (r, c) => (c ? tn[r] : tGr + r * 0.25),
        hl: (r, c) =>
          (r === 0 && c === 0 && t > tCl && t < tFr) ||
          (t > (r ? tn[r] : tTen) && t < (tn[r + 1] ?? tMg))
            ? W.BRASS_L
            : null,
      });
      s += HUD.timedPill(t, 1360, 200, 'one group = one class', tCl, {
        tone: 'dark',
        size: 56,
        out: tLk,
      });
      // what the first class means
      const kN = W.fadeIn(t, tLk) * (1 - W.fadeIn(t, tKn - 0.2));
      if (kN > 0) {
        const y = 560;
        let a = HUD.T(1360, 270, T.labels[0], { size: 140, fill: W.INK });
        a += ink(t, tLet, 1360, 375, 't is the time, in minutes', {
          anchor: 'middle',
          size: 48,
          fill: W.INK2,
        });
        a += g(
          W.fadeIn(t, tMe),
          `<path d="M ${N(0)} ${y} H ${N(30)}" stroke="${W.INK}" stroke-width="5"/>` +
            [0, 10, 20, 30]
              .map(
                (v) =>
                  `<path d="M ${N(v)} ${y - 14} v 28" stroke="${W.INK}" stroke-width="5"/>` +
                  HUD.T(N(v), y + 70, String(v), { size: 50 }),
              )
              .join('') +
            `<path d="M ${N(10)} ${y} H ${N(K.lerp(10, 20, K.prog(t, tMe + 0.4, 1.4)))}" stroke="${W.SKY_D}" stroke-width="18"/><circle cx="${N(10)}" cy="${y}" r="20" fill="${W.SKY_D}"/>`,
        );
        a += g(
          W.fadeIn(t, tBut),
          `<circle cx="${N(20)}" cy="${y}" r="18" fill="#FFFFFF" stroke="${W.SKY_D}" stroke-width="8"/>` +
            HUD.T(N(20) + 20, y - 46, 'not 20', { size: 46, fill: W.RED_D }),
        );
        a += g(
          W.fadeIn(t, tMe + 0.4),
          HUD.T(N(10), y - 46, 'from 10', { size: 46, fill: W.SKY_D }),
        );
        a += HUD.timedPill(t, 1360, 740, '“ten to under twenty”', tWe + 0.3, {
          tone: 'sky',
          size: 58,
        });
        s += g(kN, a);
      }
      s += HUD.timedPill(t, 480, 640, 'Frequency: how many', tFr + 0.6, {
        tone: 'dark',
        size: 50,
        out: tTh,
      });
      // the frequency diagram, as boxes
      const boxes = 1 - W.fadeIn(t, tAway + 0.2, 0.9);
      let a = G.axes(W.fadeIn(t, tKn));
      a += g(
        boxes,
        B.stacks(G, T, (i) => (t < tn[i] ? 0 : B.landing(t, tn[i], T.freq[i])), B.TURBO),
      );
      a += g(
        1 - W.fadeIn(t, tSo, 0.6),
        B.stacks(G, D.mega, (i) => B.landing(t, tMg + 0.7 + i * 0.25, D.mega.freq[i], 0.9), B.MEGA),
      );
      // under the name: the line itself, straight from middle to middle, until it is built with pins
      a += g(1 - W.fadeIn(t, tWatch, 0.5), B.string(G, T.points, K.prog(t, tName + 0.2, 1.4)));
      // the string is straight from the first moment; it thickens for a beat as it is pulled tight
      const pull = Math.sin(Math.PI * K.prog(t, tPull, 0.7));
      a += B.string(G, T.points, K.prog(t, tTie + 0.2, tPull - tTie - 0.2), { w: 8 + 7 * pull });
      T.points.forEach(
        ([m, v], i) => (a += B.pin(G, m, v, K.pop(t, tPin + 0.5 + i * 0.4), { needle: boxes })),
      );
      s += a;
      s += HUD.timedPill(t, 480, 640, '1 box = 1 order', tOne, { tone: 'sky', size: 56, out: tMg });
      s += HUD.timedPill(t, 480, 640, 'Mega hides Turbo!', tOh, {
        tone: 'red',
        size: 58,
        out: tSo,
      });
      s += HUD.timedPill(t, 480, 640, 'thinner than a box: a line', tSo + 0.5, {
        size: 52,
        out: tName,
      });
      s += HUD.timedPill(t, 480, 620, 'Frequency polygon', tName + 0.3, { tone: 'dark', size: 68 });
      s += ink(t, tIs, 290, 730, 'A line graph that shows', { j: 1, size: 46 });
      s += ink(t, tIs + 1, 290, 790, 'how many values are in each class.', { j: 1, size: 40 });
      s += ink(t, tKeep, 290, 870, 'Useful to show the pattern,', { size: 38, fill: W.BRASS_D });
      s += ink(t, tKeep + 0.6, 290, 920, 'or trend, in the data', { size: 38, fill: W.BRASS_D });
      s += HUD.timedPill(t, G.X(16), G.Y(14), 'up', tUp, { tone: 'sky', size: 46 });
      s += HUD.timedPill(t, G.X(37), G.Y(13), 'down', tDown, { tone: 'sky', size: 46 });
      s += Board.kid(
        t,
        'hadeer',
        by(t, [
          [0, P('point', 'explaining', 25)],
          [tOh, P('stand', 'surprised', 25)],
          [tSo, P('think', 'thinking', 25)],
          [tName, P('point', 'happy', 25)],
          [tPin, H('pencil', 'determined', 25)],
          [tAway, P('point', 'happy', 25)],
        ]),
        { x: 130, a: tTh },
      );
      return s;
    },
  });
})();
