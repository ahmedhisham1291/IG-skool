// Scene 5, do it with me: Mega Grill. Same classes, so the same midpoints; heights 3, 8, 11, 18;
// then both polygons on one graph with a key: Turbo's peak at 25 minutes, Mega's at 45 minutes,
// so Mega's orders generally take longer and Turbo Grill is usually faster.
(() => {
  const W = Work;
  const B = Boxes;
  const { P, H, by, ink, g, table } = St;
  const M = D.mega,
    T = D.turbo;
  const G = Plot({
    x: 1050,
    y: 800,
    w: 770,
    h: 640,
    xs: [0, 50, 10],
    ys: [0, 20, 2],
    xTitle: 'Time (minutes)',
    yTitle: 'Frequency (orders)',
  });
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tSame = S.said('The classes are'),
        tAsk = S.said('So what are'),
        tM = ['fifteen', 'twenty-five', 'thirty-five', 'forty-five'].map((w) => S.said(w, tAsk)),
        c1 = S.said('The first class'),
        tHow = S.said('How high'),
        tUp = ['Three up', 'Then eight', 'Then eleven', 'Then eighteen'].map((p) => S.said(p)),
        tJoin = S.said('Join them'),
        tBoth = S.said('Now put both'),
        tKey = S.said('with a key'),
        tHid = S.said('This time'),
        tT = S.said("Turbo's highest"),
        tT25 = S.said('at twenty-five', tT),
        tMg = S.said("Mega's is further"),
        tM45 = S.said('at forty-five', tMg),
        tFur = S.said('Further right'),
        tGen = S.said("So Mega's"),
        tWin = S.said('Turbo Grill is'),
        tYou = S.said('Youssef was');
      let s = Board.board(t, { label: 'Do it with me: Mega Grill' });
      s += table(t, {
        x: 80,
        y: 110,
        rh: 78,
        hh: 72,
        size: 52,
        cols: [
          { w: 380, head: 'Time, t (minutes)', at: 0 },
          { w: 210, head: 'Frequency', at: 0 },
          { w: 230, head: 'Midpoint', at: tSame },
        ],
        rows: M.labels.map((l, i) => [l, M.freq[i], t < tM[i] ? '?' : M.mids[i]]),
        at: (r, c) => (c === 2 ? tAsk : 0),
        col: (r, c) => (c === 2 ? W.BRASS_D : W.INK),
        hl: (r, c) => {
          if (c === 0 && t > tSame && t < tAsk) return W.BRASS_L;
          const a = r ? tUp[r] : c1,
            b = r < 3 ? tUp[r + 1] : tJoin;
          return t > a && t < b ? W.BRASS_L : null;
        },
      });
      let a = G.axes();
      a += g(W.fadeIn(t, tBoth), B.string(G, T.points, K.prog(t, tBoth + 0.4, 1.6)));
      a += B.string(G, M.points, K.prog(t, tJoin + 0.2, 1.8), { col: W.BRASS_D });
      a += g(
        W.fadeIn(t, tHow) * (1 - W.fadeIn(t, tUp[1])),
        G.join(
          [
            [15, 0],
            [15, t < tUp[0] ? 20 : 3],
          ],
          1,
          W.BRASS_D,
          { w: 5, dash: '14 12' },
        ),
      );
      T.points.forEach(([m, v], i) => {
        a += G.dot(m, v, K.pop(t, tBoth + 0.4 + i * 0.5), W.SKY_D, 15);
      });
      M.points.forEach(([m, v], i) => (a += B.pin(G, m, v, K.pop(t, tUp[i]), { col: W.BRASS_D })));
      a += G.ring(...T.points[T.top], W.fadeIn(t, tT), W.SKY_D);
      a += G.ring(...M.points[M.top], W.fadeIn(t, tMg), W.BRASS_D);
      s += a;
      s += HUD.timedPill(t, G.X(15), G.Y(9), '?', tHow, {
        tone: 'brass',
        size: 56,
        out: tUp[0] - 0.1,
      });
      M.points.forEach(([m, v], i) => {
        s += HUD.timedPill(t, G.X(m) - 76, G.Y(v) - 30, String(v), tUp[i] + 0.2, {
          tone: 'brass',
          size: 42,
          out: tBoth,
        });
      });
      s += HUD.timedPill(t, G.X(25) - 170, G.Y(16) - 30, '25 minutes', tT25, {
        tone: 'sky',
        size: 44,
      });
      s += HUD.timedPill(t, G.X(45) - 160, G.Y(18), '45 minutes', tM45, {
        tone: 'brass',
        size: 44,
      });
      const L = (at, y, txt, o = {}) => ink(t, at, 300, y, txt, { j: 1, size: 52, ...o });
      s += L(tSame, 590, 'Same classes,', { out: c1 });
      s += L(tM[0], 660, 'so the same midpoints.', { out: c1, fill: W.BRASS_D });
      s += L(c1, 590, `First class: ${M.freq[0]} orders`, { out: tJoin });
      s += L(tHow, 660, 'How high is the point?', { out: tJoin });
      s += L(tUp[0], 730, `${M.freq[0]} up`, { out: tJoin, fill: W.BRASS_D });
      s += L(tJoin, 590, 'Straight lines.', { out: tBoth });
      s += B.key(300, 600, [
        [W.fadeIn(t, tKey), T.name, W.SKY_D],
        [W.fadeIn(t, tKey + 0.4), M.name, W.BRASS_D],
      ]);
      s += L(tHid, 775, 'Nothing is hidden!', { out: tFur, fill: W.GREEN_D });
      s += L(tFur, 760, 'Further right: a longer wait', { size: 46 });
      s += L(tGen, 820, 'Mega generally takes longer.', { size: 46, fill: W.BRASS_D });
      s += L(tWin, 890, 'Turbo is usually faster!', { size: 54, fill: W.SKY_D });
      s += Board.kid(t, 'hadeer', H('pencil', 'happy', 25), { x: 160, a: 0.3, out: tFur - 0.2 });
      s += Board.kid(
        t,
        'youssef',
        by(t, [
          [0, P('point', 'happy', 25)],
          [tYou, P('celebrate', 'excited', 25)],
        ]),
        { x: 160, a: tFur + 0.2 },
      );
      return s;
    },
  });
})();
