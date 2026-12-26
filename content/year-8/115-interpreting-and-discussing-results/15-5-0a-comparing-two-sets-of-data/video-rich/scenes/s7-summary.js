// Scene 7, summary: start with the question, then the chart, in one table; then the payoff in the
// hall on Thursday: both charts of the walkers hang side by side (20 and 24 students; 40% and
// 30%), and both are right.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Cp;
  const { north: N, south: Z } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const rows = [
          [
            S.said('Numbers, one category'),
            'Numbers, one category at a time',
            'dual bar chart',
            W.SKY_D,
          ],
          [S.said('Proportions: a'), 'Proportions', 'percentage compound bar chart', W.BRASS_D],
          [S.said('Totals and their'), 'Totals and their parts', 'compound bar chart', W.GREEN_D],
        ],
        tRest = S.said('For the rest'),
        rest = [
          [S.said('Is it grouped'), 'Grouped', ['two frequency', 'polygons']],
          [S.said('is it every value'), 'Every value', ['back-to-back', 'stem-and-leaf']],
          [S.said('is it two measurements'), 'Two measurements', ['scatter', 'graph']],
          [S.said('or is it change'), 'Change over time', ['two time', 'series graphs']],
        ],
        tThu = S.said('Thursday'),
        tMore = S.said('One chart says'),
        tNext = S.said('The next one says'),
        tBoth = S.said('Both are right'),
        tReads = S.said('Omar reads'),
        tAsks = S.said('Then he asks'),
        tCar = S.said('Hussein comes by');
      let s = '';
      if (t < tThu + 0.5) {
        s = Board.board(t, { label: 'Summary' });
        s += ink(t, 0.3, 1060, 126, 'Start with the question. Then choose the chart.', {
          anchor: 'middle',
          ...J(58),
        });
        rows.forEach(([a, q, c, col], i) => {
          const y = 176 + i * 126;
          s += Cp.panel(72, y, 1776, 114, W.fadeIn(t, a, 0.4), t < (rows[i + 1]?.[0] ?? tRest));
          s += ink(t, a, 104, y + 74, q, { size: 46 });
          s += ink(t, a + 0.4, 1816, y + 76, c, { anchor: 'end', ...J(58, col) });
        });
        rest.forEach(([a, q, c], i) => {
          const x = 72 + i * 448;
          s += Cp.panel(x, 574, 432, 340, W.fadeIn(t, a, 0.4), t < (rest[i + 1]?.[0] ?? tThu));
          s += ink(t, a, x + 26, 644, q, J(44, W.SKY_D));
          c.forEach((l, j) => (s += ink(t, a + 0.3, x + 26, 744 + j * 66, l, J(54))));
        });
      }
      const k = Board.fi(t, tThu - 0.1, 0.5);
      if (k <= 0) return s;
      let a = Pl.hall();
      // two charts on the wall: the walkers as numbers and as proportions
      const chart = (x, title, vals, max, unit, at, to) => {
        const lit = t > at && t < to;
        let c = `<rect x="${x}" y="84" width="850" height="506" rx="8" fill="${lit ? '#FBF4E6' : '#F5F7FA'}" stroke="${lit ? W.BRASS : '#B8C5D4'}" stroke-width="${lit ? 6 : 3}"/>`;
        c += HUD.T(x + 425, 174, title, { size: 74, fill: W.INK });
        vals.forEach((v, i) => {
          const y = 292 + i * 172,
            w = (362 * v) / max;
          c += HUD.T(x + 212, y + 24, i ? 'South' : 'North', {
            anchor: 'end',
            size: 70,
            fill: i ? Cp.ST : Cp.NC,
          });
          c += `<rect x="${x + 236}" y="${y - 62}" width="${w.toFixed(1)}" height="128" fill="${i ? Cp.SC : Cp.NC}" stroke="${W.INK}" stroke-width="3"/>`;
          c += HUD.T(x + 256 + w, y + 32, `${v}${unit}`, {
            anchor: 'start',
            size: 92,
            fill: W.INK,
          });
        });
        return c;
      };
      a += chart(94, 'Walkers: numbers', [N.freq[0], Z.freq[0]], 24, '', tMore, tNext);
      a += chart(976, 'Walkers: proportions', [N.pct[0], Z.pct[0]], 40, '%', tNext, tBoth);
      a += ink(t, tBoth, 960, 698, '✓  Both are right', {
        anchor: 'middle',
        ...J(96, W.GREEN_D),
        out: tCar - 0.2,
      });
      a += ink(t, tCar + 0.2, 960, 698, 'Hussein: by car', { anchor: 'middle', ...J(96) });
      a += Pl.kids(t, [
        [tReads, tAsks, 'omar', P('think', 'thinking', -30)],
        [tAsks, tCar, 'omar', P('present', 'explaining', -35)],
        [tCar, S.dur ?? 1e3, 'hussein', P('shrug', 'oops', 0)],
      ]);
      return s + `<g opacity="${k.toFixed(3)}">${a}</g>`;
    },
  });
})();
