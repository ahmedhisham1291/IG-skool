// Scene 2, the idea: question one, the kind of data (categorical: names; discrete: counted;
// continuous: measured), then question two, the job of the chart, and the chart for each job:
// eight tiles built one by one, each with a small drawing of its chart.
(() => {
  const W = Work;
  const { P, H, by, ink } = St;
  const COL = Ch.COL;
  // Small drawings of the eight charts, in a box (x, y) 150 x 110.
  const mini = {
    bar: (x, y) => Ch.bars({ x, y: y + 100, w: 150, h: 90, max: 10 }, [6, 9, 4, 7]),
    dual: (x, y) =>
      Ch.dual(
        { x, y: y + 100, w: 150, h: 90, max: 10, labels: ['', '', ''] },
        [5, 8, 6],
        [7, 4, 9],
        () => 1,
        () => 1,
      ),
    compound: (x, y) =>
      Ch.compound(
        { x, y: y + 100, w: 150, h: 90, max: 12, labels: ['', '', ''] },
        [
          [4, 3, 2],
          [5, 2, 3],
          [6, 4, 1],
        ],
        () => 1,
      ),
    pie: (x, y) => Ch.pie(x + 75, y + 52, 48, [5, 3, 2, 2]),
    time: (x, y) =>
      Ch.line({ x, y: y + 100, w: 150, h: 90, max: 10 }, [3, 5, 4, 7, 6, 8], 1, { sw: 3, r: 4 })
        .svg,
    scatter: (x, y) =>
      Ch.scatter({ x, y: y + 100, w: 150, h: 90, xmin: 0, xmax: 10, ymin: 0, ymax: 10 }, [
        [1, 2],
        [2, 3],
        [3, 3.5],
        [4, 5],
        [5, 4.5],
        [6, 6.5],
        [7, 6],
        [8, 8],
        [9, 8.5],
      ]).svg,
    freq: (x, y) => Ch.touching({ x: x + 10, y: y + 100, w: 130, h: 90, max: 10 }, [3, 6, 9, 5, 2]),
    stem: (x, y) =>
      Ch.stemLeaf(
        x + 40,
        y + 34,
        [
          [2, [3, 5, 8]],
          [3, [0, 4]],
          [4, [1, 6, 7]],
        ],
        '',
        1,
        22,
      ),
  };
  const axis = (x, y) =>
    `<path d="M ${x} ${y + 4} V ${y + 100} H ${x + 154}" fill="none" stroke="${W.INK}" stroke-width="2"/>`;
  const TILES = [
    ['To compare categories', 'Bar chart', 'bar', 'To compare categories'],
    ['Two sets, side by side', 'Dual bar chart', 'dual', 'two sets of data side by side'],
    ['Each part and the total', 'Compound bar chart', 'compound', 'each part and the total'],
    ['Parts of one whole', 'Pie chart', 'pie', 'For the parts of one'],
    ['Change over time', 'Time series graph', 'time', 'For change over time'],
    ['Two measurements of the same things', 'Scatter graph', 'scatter', 'For two measurements'],
    ['Grouped data, equal classes', 'Frequency diagram', 'freq', 'For grouped data'],
    ['Every value, with a key', 'Stem-and-leaf diagram', 'stem', 'And to keep every'],
  ];
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tQ1 = S.said('Question one'),
        tCat = S.said('Categorical data'),
        tDis = S.said('Discrete data'),
        tNever = S.said('never two and a half'),
        tCon = S.said('Continuous data'),
        tAny = S.said('Any value'),
        tQ2 = S.said('Question two'),
        tMenu = S.said('That is the whole menu'),
        tBack = S.said('Now back');
      const tileAt = TILES.map((x) => S.said(x[3]));
      const poses = {
        hussein: by(t, [
          [0, P('armsFolded', 'listening', 25)],
          [tDis, P('count', 'explaining', 25)],
          [tCon, P('armsFolded', 'listening', 25)],
        ]),
        rehab: by(t, [
          [0, H('phone', 'listening', 10, { headTilt: 6 })],
          [tCat, P('point', 'explaining', 50)],
          [tDis, P('stand', 'listening', 10)],
          [tQ2, H('phone', 'thinking', 10, { headTilt: 6 })],
        ]),
        omar: by(t, [
          [0, P('think', 'thinking', -20)],
          [tCon, P('stand', 'listening', -20)],
          [tMenu, P('handsOnHips', 'determined', -25)],
          [tBack, P('shrug', 'deadpan', -25)],
        ]),
      };
      let s = St.room(t, S, poses, { from: [-0.5, 1.42, -4.8], to: [-0.4, 1.4, -4.6] });
      // question one: three kinds of data
      const k1 = W.fadeIn(t, 0.3, 0.5) * (1 - W.fadeIn(t, tQ2, 0.5));
      if (k1 > 0) {
        let a = W.sheet(1060, 60, 800, 760, 1);
        a += W.head(1100, 114, 'Question 1', 'What kind of data is it?', 1, { size: 42 });
        const rows = [
          [tCat, 'Categorical', 'names', 'favourite snack: falafel, pizza, salad', COL[0]],
          [tDis, 'Discrete', 'counted', 'goals: 2 or 3, never 2.5', COL[1]],
          [tCon, 'Continuous', 'measured', 'queue time: any value, like 3.27 min', COL[2]],
        ];
        rows.forEach(([at, name, how, ex, col], i) => {
          const y = 270 + i * 180;
          const k = W.fadeIn(t, at, 0.5);
          if (k <= 0) return;
          a += `<g opacity="${k.toFixed(3)}"><rect x="1100" y="${y - 50}" width="10" height="130" rx="5" fill="${col}"/>`;
          a += HUD.T(1136, y, name, { anchor: 'start', size: 44, fill: W.INK });
          a += HUD.T(1136 + HUD.tw(name, 44) + 24, y, `= ${how}`, {
            anchor: 'start',
            size: 36,
            fill: W.INK2,
            weight: 500,
          });
          a += HUD.T(1136, y + 56, ex, {
            anchor: 'start',
            fam: 'Inter',
            weight: 500,
            size: 28,
            fill: W.INK2,
          });
          a += '</g>';
        });
        if (t > tNever) a += ink(t, tNever, 1640, 500, '2.5 goals ✗', { size: 26, fill: W.RED_D });
        if (t > tAny)
          a += ink(t, tAny, 1100, 790, 'Any value in a range is possible.', {
            size: 26,
            fill: W.BRASS_D,
          });
        s += `<g opacity="${k1.toFixed(3)}">${a}</g>`;
      }
      // question two: the menu of eight charts
      const k2 = W.fadeIn(t, tQ2, 0.5);
      if (k2 > 0) {
        let m = W.sheet(980, 40, 900, 880, 1);
        m += W.head(1010, 92, 'Question 2', 'What should the chart show?', 1, { size: 38 });
        TILES.forEach(([job, name, kind], i) => {
          const k = W.fadeIn(t, tileAt[i], 0.5);
          if (k <= 0) return;
          const x = 1010 + (i % 2) * 435,
            y = 150 + Math.floor(i / 2) * 188;
          let g = `<rect x="${x}" y="${y}" width="415" height="172" rx="16" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="2"/>`;
          const needAxis = !['pie', 'stem'].includes(kind);
          g += `<g transform="translate(${x + 18},${y + 30}) scale(0.82)">${needAxis ? axis(0, 0) : ''}${mini[kind](0, 0)}</g>`;
          g += HUD.T(x + 160, y + 66, name, {
            anchor: 'start',
            size: name.length > 18 ? 23 : 28,
            fill: W.INK,
          });
          const words = job.split(' ');
          const l1 = [],
            l2 = [];
          words.forEach((w) =>
            ((l1.join(' ') + ' ' + w).length < 20 && !l2.length ? l1 : l2).push(w),
          );
          g += HUD.T(x + 160, y + 106, l1.join(' '), {
            anchor: 'start',
            fam: 'Inter',
            weight: 500,
            size: 22,
            fill: W.INK2,
          });
          if (l2.length)
            g += HUD.T(x + 160, y + 134, l2.join(' '), {
              anchor: 'start',
              fam: 'Inter',
              weight: 500,
              size: 22,
              fill: W.INK2,
            });
          m += `<g opacity="${k.toFixed(3)}" transform="translate(0,${((1 - k) * 12).toFixed(1)})">${g}</g>`;
        });
        s += `<g opacity="${k2.toFixed(3)}">${m}</g>`;
      }
      return s;
    },
  });
})();
