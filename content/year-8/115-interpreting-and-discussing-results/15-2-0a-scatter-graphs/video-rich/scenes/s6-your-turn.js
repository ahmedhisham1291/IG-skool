// Scene 6, your turn, exam style [5]: ten basketball players, hours of practice and free throws
// out of 30. (a) strong positive; (b) at 5 hours the line gives 15, checked with 2 for each hour;
// (c) 15 hours is outside the data.
(() => {
  const W = Work;
  const { P, H, by, ink, g } = St;
  const Q = D.hoops,
    N = D.steps;
  const G = Plot({
    x: 1050,
    y: 800,
    w: 760,
    h: 620,
    xs: [0, 10, 1],
    ys: [0, 30, 5],
    xTitle: 'Practice each week (hours)',
    yTitle: 'Free throws (out of 30)',
    title: 'Ten basketball players',
  });
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tGraph = S.said('The scatter graph shows'),
        tLine = S.said('The line of best'),
        tP1 = S.said('two, nine'),
        tP2 = S.said('eight, twenty-one'),
        qa = S.said('Part a'),
        qb = S.said('Part b'),
        qc = S.said('Part c'),
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready?'),
        aa = S.said('Part a.', tReady),
        tClose = S.said('and most are', aa),
        tStrong = S.said('It is a strong', aa),
        ab = S.said('Part b.', tReady),
        tUp = S.said('go up to the line', ab),
        tAcross = S.said('then across', ab),
        tEst = S.said('The estimate is', ab),
        tCheck = S.said('You can check', ab),
        tSix = S.said('From two to eight', ab),
        tRise = S.said('and the score', ab),
        tEach = S.said('That is two', ab),
        tThree = S.said('Five is three', ab),
        tSum = S.said('so nine plus', ab),
        ac = S.said('Part c.', tReady),
        tNotR = S.said('so the estimate is not', ac);
      let s = Board.board(t, { label: 'Your turn: exam style' });
      let a = G.band(Q.lo, Q.hi, W.fadeIn(t, ac)) + G.axes(W.fadeIn(t, tGraph));
      a += G.join(
        [
          [1, Q.at(1)],
          [9, Q.at(9)],
        ],
        K.prog(t, tLine, 1.2),
        W.RED_D,
      );
      a += G.all(t, Q.points, (i) => tGraph + 0.8 + i * 0.25, W.INK, 13);
      const mark = (x, at) =>
        g(
          W.fadeIn(t, at),
          `<circle cx="${G.X(x).toFixed(1)}" cy="${G.Y(Q.at(x)).toFixed(1)}" r="14" fill="${W.RED_D}"/>`,
        );
      a += mark(2, tP1) + mark(8, tP2);
      if (t > tUp)
        a += G.join(
          [
            [5, 0],
            [5, Q.at(5)],
          ],
          K.prog(t, tUp, 0.9),
          W.GREEN_D,
          { w: 8 },
        );
      if (t > tAcross)
        a += G.join(
          [
            [5, Q.at(5)],
            [0, Q.at(5)],
          ],
          K.prog(t, tAcross, 0.9),
          W.GREEN_D,
          { w: 8 },
        );
      s += a;
      s += HUD.timedPill(t, G.X(2) - 20, G.Y(9) + 74, `(2, ${Q.at(2)})`, tP1, {
        tone: 'red',
        size: 40,
        out: tUp - 0.2,
      });
      s += HUD.timedPill(t, G.X(8) - 60, G.Y(21) - 66, `(8, ${Q.at(8)})`, tP2, {
        tone: 'red',
        size: 40,
      });
      s += HUD.timedPill(t, G.X(5), G.Y(28), `data from ${Q.lo} to ${Q.hi} hours`, ac + 1.4, {
        tone: 'brass',
        size: 42,
      });
      s += HUD.timedPill(t, G.X(0) + 172, G.Y(Q.at(5)) - 54, `${Q.at(5)} free throws`, tEst + 0.3, {
        tone: 'green',
        size: 40,
      });
      // what the graph shows, until the questions
      const intro = (at, y, txt, size, fill) =>
        ink(t, at, 90, y, txt, { j: 1, size, fill, out: qa - 0.2 });
      s += intro(tGraph, 200, 'Each cross is one player.', 64);
      s += intro(S.said('the hours they'), 310, 'Across →  hours of practice', 60, W.BRASS_D);
      s += intro(S.said('and the free'), 410, 'Up ↑  free throws scored', 60, W.SKY_D);
      s += intro(tLine, 530, 'The line goes through', 60, W.RED_D);
      s += intro(tP1, 620, `(2, ${Q.at(2)})`, 60, W.RED_D);
      s += ink(t, tP2, 270, 620, `and (8, ${Q.at(8)}).`, {
        j: 1,
        size: 60,
        fill: W.RED_D,
        out: qa - 0.2,
      });
      // the questions
      const k = 1 - W.fadeIn(t, aa - 0.1, 0.4);
      if (k > 0) {
        const part = (at, l, y, lines, n) =>
          ink(t, at, 80, y, `(${l})`, { size: 44, fill: W.INK2 }) +
          lines.map((x, i) => ink(t, at, 156, y + i * 56, x, { size: 44 })).join('') +
          ink(t, at, 900, y + (lines.length - 1) * 56, `[${n}]`, {
            anchor: 'end',
            size: 42,
            fill: W.INK2,
          });
        let b = part(qa, 'a', 160, ['Describe the type and', 'strength of the correlation.'], 2);
        b += part(qb, 'b', 310, ['Estimate the score for', '5 hours of practice.'], 2);
        b += part(qc, 'c', 460, ['Why not use the line', 'for 15 hours?'], 1);
        b += HUD.pauseCard(t, tPause + 0.6, tReady - tPause - 1.2, 480, 750);
        s += g(k, b);
      }
      // the answers
      const J = (at, x, y, txt, size, fill) => ink(t, at, x, y, txt, { j: 1, size, fill });
      s += ink(t, aa, 80, 160, '(a)', { size: 44, fill: W.INK2 });
      s += J(aa + 0.4, 166, 162, 'Points go up,', 52) + J(tClose, 500, 162, 'most close.', 52);
      s += J(tStrong, 166, 236, 'Strong positive correlation', 58, W.GREEN_D);
      s += ink(t, ab, 80, 350, '(b)', { size: 44, fill: W.INK2 });
      s += J(tUp, 166, 352, 'Up from 5 hours, then across:', 52);
      s += J(tEst, 166, 426, `${Q.at(5)} free throws`, 58, W.GREEN_D);
      s += J(tCheck, 166, 510, 'Check:', 42, W.INK2);
      s +=
        J(tSix, 310, 510, `${N.hours} hours,`, 42, W.SKY_D) +
        J(tRise, 486, 510, `up ${N.rise} free throws`, 42, W.SKY_D);
      s += J(
        tEach,
        166,
        576,
        `${N.rise} ÷ ${N.hours} = ${N.each} free throws for each hour`,
        42,
        W.SKY_D,
      );
      s +=
        J(tThree, 166, 642, `${N.more} more hours:`, 42, W.SKY_D) +
        J(tSum, 454, 642, `${Q.at(2)} + ${N.more * N.each} = ${Q.at(5)} free throws`, 42, W.SKY_D);
      s += ink(t, ac, 80, 740, '(c)', { size: 44, fill: W.INK2 });
      s += J(ac + 0.5, 166, 742, '15 hours is outside the data', 48);
      s += J(ac + 0.5, 166, 804, `(${Q.lo} to ${Q.hi} hours),`, 48);
      s += J(tNotR, 166, 866, 'so it is not reliable.', 48, W.GREEN_D);
      s += Board.kid(t, 'aya', by(t, [[0, H('clipboard', 'explaining', 25)]]), {
        x: 170,
        a: tGraph,
        out: qa - 0.2,
      });
      s += Board.kid(t, 'noha', P('point', 'explaining', 25), { x: 170, a: tReady, out: tCheck });
      return s;
    },
  });
})();
