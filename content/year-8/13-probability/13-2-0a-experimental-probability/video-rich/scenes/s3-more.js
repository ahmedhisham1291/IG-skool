// Scene 3, more throws: 10, 50, 100, 200. The graph of the probability so far jumps at the start,
// then gets calmer: a large number of throws gives a better estimate.
(() => {
  const W = Work;
  const { P, ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tIs = S.said('Is zero point'),
        tTen = S.said('Ten throws is'),
        tGo = S.said('So Yassir'),
        rows = [
          S.said('After fifty'),
          S.said('After one hundred'),
          S.said('After two hundred throws, forty-six'),
        ],
        f = [S.said('thirteen times'), S.said('twenty-four times'), S.said('forty-six times')],
        p = [
          S.said('zero point two six'),
          S.said('zero point two four'),
          S.said('zero point two three'),
        ],
        tG = S.said('Mohamed draws'),
        tX = S.said('Along the bottom'),
        tY = S.said('Up the side'),
        tL = S.said('Look at the line'),
        tHi = S.said('It starts'),
        tJ = S.said('It jumps'),
        tCalm = S.said('Then it gets'),
        tWhy = S.said('Why'),
        tStart = S.said('At the start'),
        tLate = S.said('After two hundred throws, one'),
        tBig = S.said('So a large'),
        tBest = S.said('Our best'),
        tVal = S.said('zero point two three', tBest),
        tHana = S.said('Not a half');
      let s = Board.board(t, { label: 'More throws' });
      const hl = (i) => t > rows[i] && t < (rows[i + 1] ?? tG);
      const body = D.bottle.map((b, i) => {
        const fill = i && hl(i - 1) ? '#FBF1D9' : i === 3 && t > tBest ? '#CDEBDD' : null;
        return {
          a: i ? rows[i - 1] : 0.2,
          cells: [
            { text: b.n, fill },
            { text: b.f, a: i ? f[i - 1] : null, fill },
            { text: b.p, a: i ? p[i - 1] : null, fill, ink: W.GREEN_D },
          ],
        };
      });
      s += Lab.table(t, {
        x: 90,
        y: 150,
        cols: [210, 240, 270],
        h: 106,
        head: 84,
        a: 0.1,
        rows: [{ cells: ['throws', 'standing', 'probability'] }, ...body],
      });
      // before the graph: the throws themselves
      s += ink(t, tTen, 1380, 200, '10 throws is not many.', {
        ...J(64, W.RED_D),
        anchor: 'middle',
        out: tGo,
      });
      if (t > tGo && t < tG) {
        const d = 1.15,
          i = Math.floor((t - tGo) / d);
        const ok = [1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0][i % 19];
        s += Kit.group(
          Kit.vis(t, tGo, tG - 0.3),
          `<path d="M 1130 860 H 1800" stroke="${W.LINE}" stroke-width="6"/>` +
            Lab.toss(t, tGo + i * d, 0.7, {
              x0: 1260,
              y0: 560,
              x1: 1530,
              floor: 860,
              h: 250,
              up: 260,
              stands: !!ok,
            }),
        );
        s += Board.kid(t, 'yassir', P('point', 'determined', 25), {
          x: 1130,
          y: 880,
          h: 400,
          a: tGo,
          out: tG - 0.3,
        });
      }
      // the graph, drawn while the voice describes it
      let up = 0;
      if (t > tL) up = 1;
      if (t > tHi) up = 1 + K.prog(t, tHi, tJ - tHi) * 3;
      if (t > tJ) up = 4 + K.prog(t, tJ, tCalm - tJ) * 46;
      if (t > tCalm) up = 50 + K.prog(t, tCalm, Math.max(1, tWhy - tCalm)) * 150;
      s += Lab.graph(t, {
        x: 960,
        y: 200,
        w: 850,
        h: 520,
        a: tG,
        xAt: tX,
        yAt: tY,
        upTo: up,
        best: tVal,
      });
      s += HUD.timedPill(t, 1210, 290, 'big jumps', tStart, { tone: 'red', size: 48, out: tBest });
      s += HUD.timedPill(t, 1670, 490, 'calm', tLate, { tone: 'green', size: 48, out: tBest });
      s += ink(t, tBig, 90, 780, 'More throws,', J(64, W.SKY_D));
      s += ink(t, tBig + 0.6, 90, 860, 'a better answer.', J(64, W.SKY_D));
      s += HUD.timedPill(t, 1390, 430, 'best estimate: 0.23', tVal, { tone: 'green', size: 62 });
      s += Board.kid(t, 'hana', P('stand', 'surprised', 20), {
        x: 740,
        y: 930,
        h: 250,
        a: tHana - 0.2,
      });
      s += ink(t, tIs, 90, 780, 'Is 0.4 the answer?', { ...J(62, W.BRASS_D), out: tGo });
      return s;
    },
  });
})();
