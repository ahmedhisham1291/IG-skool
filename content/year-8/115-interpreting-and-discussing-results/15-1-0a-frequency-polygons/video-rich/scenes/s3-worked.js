// Scene 3, worked example: Mega Grill's polygon straight from the table, in three steps: the
// midpoints (10 + 20 = 30, half is 15), the points, the straight lines (not joined back to the
// first). Then counted data: the class 10 to 19 has its midpoint at 14.5.
(() => {
  const W = Work;
  const { P, H, by, ink, g, table } = St;
  const M = D.mega,
    Q = D.messages;
  const G = Plot({
    x: 1050,
    y: 800,
    w: 770,
    h: 620,
    xs: [0, 50, 10],
    ys: [0, 20, 2],
    xTitle: 'Time (minutes)',
    yTitle: 'Frequency',
    title: 'Mega Grill delivery times',
  });
  const [a0, b0] = M.classes[0];
  // One class as a stretch of number line from a to b, with its middle marked.
  function stretch(t, tEnds, tMid, x, y, w, a, b, m) {
    const X = (v) => x + ((v - a) / (b - a)) * w;
    let s = g(
      W.fadeIn(t, tEnds),
      `<path d="M ${x} ${y} h ${w} M ${x} ${y - 26} v 52 M ${x + w} ${y - 26} v 52" stroke="${W.INK}" stroke-width="7" stroke-linecap="round"/>` +
        HUD.T(x, y + 100, String(a), { size: 72 }) +
        HUD.T(x + w, y + 100, String(b), { size: 72 }),
    );
    s += g(
      W.fadeIn(t, tMid),
      `<circle cx="${X(m)}" cy="${y}" r="20" fill="${W.BRASS_D}" stroke="#FFFFFF" stroke-width="4"/>` +
        HUD.T(X(m), y - 50, String(m), { size: 84, fill: W.BRASS_D }) +
        HUD.T(X(m), y + 70, 'midpoint', { fam: 'Inter', weight: 500, size: 40, fill: W.BRASS_D }),
    );
    return s;
  }
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tNo = S.said('This time, no bars'),
        t1 = S.said('Step one'),
        tAdd = S.said('Add the two ends'),
        tTen = S.said('Ten plus twenty'),
        tHalf = S.said('Half of thirty'),
        tSame = S.said('In the same way'),
        t2 = S.said('Step two'),
        tAcross = S.said('The data values go'),
        tUp = S.said('and the frequencies go'),
        tPt = [
          'Fifteen across',
          'Twenty-five across',
          'Thirty-five across',
          'Forty-five across',
        ].map((p) => S.said(p)),
        t3 = S.said('Step three'),
        tStop = S.said('Stop at the last'),
        tDont = S.said('Do not join it back'),
        tExtra = S.said('One quick extra'),
        tClass = S.said('For the class ten'),
        tSum = S.said('They add up'),
        tSoMid = S.said('so the midpoint is');
      const tM = [
        S.end('is fifteen', tHalf) - 0.4,
        S.said('twenty-five', tSame),
        S.said('thirty-five', tSame),
        S.said('forty-five', tSame),
      ];
      let s = Board.board(t, { label: t < tExtra ? 'Straight from the table' : 'Counted data' });
      const main = 1 - W.fadeIn(t, tExtra - 0.2, 0.4);
      if (main > 0) {
        let a = table(t, {
          x: 90,
          y: 120,
          rh: 80,
          size: 52,
          cols: [
            { w: 350, head: 'Time, t (min)', at: 0.2 },
            { w: 220, head: 'Frequency', at: 0.2 },
            { w: 230, head: 'Midpoint', at: t1 },
          ],
          rows: M.labels.map((l, i) => [l, M.freq[i], M.mids[i]]),
          at: (r, c) => (c < 2 ? 0.2 : tM[r]),
          col: (r, c) => (c === 2 ? W.BRASS_D : W.INK),
          hl: (r) =>
            (t > tTen && t < tSame && r === 0) || (t > tPt[r] && t < (tPt[r + 1] ?? t3))
              ? W.BRASS_L
              : null,
        });
        // the three steps, each written when the voice says it
        [
          [t1, 'Find the midpoints.', t2],
          [t2, 'Plot the points.', t3],
          [t3, 'Join them with straight lines.', tExtra],
        ].forEach(([at, txt, end], i) => {
          const on = t < end;
          a += g(
            W.fadeIn(t, at),
            `<circle cx="330" cy="${612 + i * 100}" r="34" fill="${on ? W.INK : '#8FA0B5'}"/>` +
              HUD.T(330, 627 + i * 100, String(i + 1), { size: 44, fill: '#FFFFFF' }) +
              HUD.T(384, 628 + i * 100, txt, {
                anchor: 'start',
                size: 46,
                fill: on ? W.INK : W.INK2,
              }),
          );
        });
        // step one, large: the class 10 to 20 and its middle
        const k1 = 1 - W.fadeIn(t, t2 - 0.2, 0.4);
        a += g(
          k1,
          ink(t, tNo, 1400, 220, 'No bars. Three steps.', {
            anchor: 'middle',
            j: 1,
            size: 64,
            out: t1,
          }) +
            ink(t, tAdd, 1400, 220, 'Add the two ends, then halve.', {
              anchor: 'middle',
              j: 1,
              size: 60,
            }) +
            stretch(t, tAdd + 0.6, tM[0], 1120, 440, 560, a0, b0, M.mids[0]) +
            ink(t, tTen, 1400, 690, `${a0} + ${b0} = ${a0 + b0}`, {
              anchor: 'middle',
              j: 1,
              size: 80,
            }) +
            ink(t, tHalf, 1400, 810, `${a0 + b0} ÷ 2 = ${M.mids[0]}`, {
              anchor: 'middle',
              j: 1,
              size: 80,
              fill: W.BRASS_D,
            }),
        );
        // step two and three: the graph
        a += G.axes(W.fadeIn(t, t2));
        a += HUD.timedPill(t, G.X(25), G.Y(1.1), 'data values go across  →', tAcross, {
          tone: 'brass',
          size: 38,
          out: tPt[0],
        });
        a += g(
          W.fadeIn(t, tUp) * (1 - W.fadeIn(t, tPt[0], 0.3)),
          `<g transform="translate(${G.X(4)} ${G.Y(10.5)}) rotate(-90)">${HUD.pill(0, 0, 'frequencies go up  →', 1, { ...HUD.tones.sky, size: 38 })}</g>`,
        );
        M.points.forEach(([m, v], i) => {
          const end = tPt[i + 1] ?? t3;
          const on = W.fadeIn(t, tPt[i]) * (1 - W.fadeIn(t, end, 0.3));
          a += g(
            on,
            G.join(
              [
                [m, 0],
                [m, v],
              ],
              K.prog(t, tPt[i] + 0.6, 0.6),
              W.BRASS_D,
              { dash: '14 12', w: 5 },
            ) + G.ring(m, v, W.fadeIn(t, tPt[i] + 1.2)),
          );
          a += HUD.timedPill(t, G.X(m) - 120, G.Y(v) - 34, `(${m}, ${v})`, tPt[i] + 1.2, {
            tone: 'brass',
            size: 40,
            out: t3 + 0.2 + i * 0.1,
          });
        });
        a += G.join(M.points, K.prog(t, S.said('join the points', t3), 2.4), W.BRASS_D);
        M.points.forEach(([m, v], i) => (a += G.dot(m, v, K.pop(t, tPt[i] + 1.1), W.BRASS_D)));
        a += G.ring(M.points[3][0], M.points[3][1], W.fadeIn(t, tStop) * (1 - W.fadeIn(t, tDont)));
        a += g(
          W.fadeIn(t, tDont),
          `<path d="M ${G.X(45)} ${G.Y(18)} Q ${G.X(44)} ${G.Y(3)} ${G.X(15)} ${G.Y(3)}" fill="none" stroke="${W.RED_D}" stroke-width="6" stroke-dasharray="18 14"/>` +
            HUD.T(G.X(40), G.Y(4.4), '✗', { fam: 'Inter', size: 80, fill: W.RED_D }),
        );
        s += g(main, a);
      }
      // counted data: ten to nineteen
      const kx = W.fadeIn(t, tExtra);
      if (kx > 0) {
        let a = ink(t, tExtra + 1, 960, 190, 'Messages sent in a day', {
          anchor: 'middle',
          j: 1,
          size: 68,
        });
        const X = (v) => 260 + ((v - Q.from) / (Q.to - Q.from)) * 1400;
        for (let v = Q.from; v <= Q.to; v++) {
          const end = v === Q.from || v === Q.to;
          a += g(
            W.fadeIn(t, tClass + (v - Q.from) * 0.08),
            `<rect x="${(X(v) - 58).toFixed(1)}" y="320" width="116" height="116" rx="18" fill="${end ? W.BRASS_L : '#F5F7FA'}" stroke="${end ? W.BRASS_D : W.LINE}" stroke-width="${end ? 6 : 3}"/>` +
              HUD.T(X(v), 400, String(v), { size: 62 }),
          );
        }
        a += ink(t, tClass, 960, 280, `Class ${Q.from}–${Q.to}: whole numbers only`, {
          anchor: 'middle',
          size: 44,
          fill: W.INK2,
        });
        a += ink(t, tSum, 960, 680, `${Q.from} + ${Q.to} = ${Q.sum}`, {
          anchor: 'middle',
          j: 1,
          size: 92,
        });
        a += ink(t, tSoMid, 960, 820, `Midpoint = ${Q.sum} ÷ 2 = ${Q.mid}`, {
          anchor: 'middle',
          j: 1,
          size: 92,
          fill: W.BRASS_D,
        });
        a += g(
          W.fadeIn(t, tSoMid + 0.6),
          `<path d="M ${X(Q.mid)} 452 V 500" stroke="${W.BRASS_D}" stroke-width="7"/>` +
            HUD.T(X(Q.mid), 566, String(Q.mid), { size: 72, fill: W.BRASS_D }),
        );
        s += g(kx, a);
      }
      s += Board.kid(
        t,
        'hadeer',
        by(t, [
          [0, P('count', 'determined', 25)],
          [t2, H('pencil', 'explaining', 25)],
          [tDont, P('point', 'determined', 25)],
        ]),
        { x: 160, a: tNo, out: tExtra - 0.3 },
      );
      return s;
    },
  });
})();
