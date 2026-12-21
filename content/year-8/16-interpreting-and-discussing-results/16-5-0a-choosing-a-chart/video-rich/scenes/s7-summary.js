// Scene 7, summary: the three points (what kind of data; what question, with the main jobs; never
// join categories with a line), then the payoff: Friday's five slides, five different charts,
// exactly one pie chart.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const box = { w: 150, h: 110 };
  const THUMBS = [
    ['Pie chart', (x, y) => Ch.pie(x + 75, y + 55, 52, D.snacks.freq)],
    [
      'Time series',
      (x, y) =>
        Ch.line({ x, y: y + 105, w: 150, h: 95, max: 7 }, D.screen.hours, 1, { sw: 3, r: 3.5 }).svg,
    ],
    [
      'Scatter graph',
      (x, y) =>
        Ch.scatter(
          { x, y: y + 105, w: 150, h: 95, xmin: 1, xmax: 8.5, ymin: 5.5, ymax: 9.5 },
          D.scatter.pairs,
        ).svg,
    ],
    [
      'Dual bar chart',
      (x, y) =>
        Ch.dual(
          { x, y: y + 105, w: 150, h: 95, max: 15, labels: ['', '', '', ''] },
          D.clubs.a,
          D.clubs.b,
          () => 1,
          () => 1,
        ),
    ],
    [
      'Compound bar',
      (x, y) =>
        Ch.compound(
          { x, y: y + 105, w: 150, h: 95, max: 12, labels: ['', '', '', ''] },
          D.data.gb,
          () => 1,
        ),
    ],
  ];
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tFirst = S.said('First, what kind'),
        tSecond = S.said('Second, what question'),
        tBar = S.said('Bar charts compare'),
        tPieW = S.said('pie charts show'),
        tTime = S.said('time series graphs show'),
        tScat = S.said('scatter graphs link'),
        tThird = S.said('Third, never join'),
        tFri = S.said('Friday, eight fifteen'),
        tFive = S.said('Five slides'),
        tOne = S.said('exactly one pie chart'),
        tHead = S.said('The head of year'),
        tTeam = S.said('Omar says it was');
      const poses = {
        hussein: by(t, [
          [0, P('armsFolded', 'listening', 25)],
          [tFri, P('stand', 'determined', 25)],
          [tTeam, P('armsFolded', 'deadpan', 40)],
        ]),
        rehab: by(t, [
          [0, P('stand', 'listening', 10)],
          [tFri, P('handsOnHips', 'determined', 10)],
          [tTeam, P('armsFolded', 'deadpan', -30)],
        ]),
        omar: by(t, [
          [0, P('stand', 'listening', -20)],
          [tFri, P('stand', 'happy', -20)],
          [tTeam, P('handsOnHips', 'smug', -15)],
        ]),
      };
      let s = St.room(t, S, poses, {
        board: 'Assembly: Friday 8:15',
        from: [-0.5, 1.45, -5.2],
        to: [-0.6, 1.5, -5.8],
      });
      s += W.sheet(1040, 40, 820, 880, W.fadeIn(t, 0.2, 0.5));
      // the three points
      const kp = 1 - W.fadeIn(t, tFri - 0.2, 0.5);
      if (kp > 0) {
        let a = W.head(1080, 96, 'Summary', 'Choosing a chart', 1, { size: 40 });
        const pt = (n, at, y, l1, l2) => {
          let g = ink(t, at, 1080, y, n, { fam: 'Jost', weight: 600, size: 44, fill: W.BRASS_D });
          g += ink(t, at, 1136, y, l1, { fam: 'Jost', weight: 600, size: 34 });
          if (l2) g += ink(t, at + 0.6, 1136, y + 44, l2, { size: 26, fill: W.INK2 });
          return g;
        };
        a += pt(
          '1',
          tFirst,
          230,
          'What kind of data is it?',
          'categorical, discrete or continuous',
        );
        a += pt('2', tSecond, 370, 'What question should it answer?', '');
        const jobs = [
          [tBar, 'compare categories', 'bar chart'],
          [tPieW, 'parts of one whole', 'pie chart'],
          [tTime, 'change over time', 'time series graph'],
          [tScat, 'two measurements', 'scatter graph'],
        ];
        jobs.forEach(([at, job, name], i) => {
          const y = 420 + i * 46;
          a += ink(t, at, 1136, y, job, { size: 26, fill: W.INK2 });
          a += ink(t, at, 1420, y, '→  ' + name, { size: 26, weight: 600 });
        });
        a += pt('3', tThird, 690, 'Never join categories with a line.', '');
        s += `<g opacity="${kp.toFixed(3)}">${a}</g>`;
      }
      // Friday: the five slides
      const kf = W.fadeIn(t, tFri, 0.5);
      if (kf > 0) {
        let a = W.head(1080, 96, 'Friday 8:15', 'Year 8: the term in numbers', 1, { size: 38 });
        THUMBS.forEach(([name, draw], i) => {
          const k = W.fadeIn(t, tFive + 0.2 + i * 0.35, 0.4);
          if (k <= 0) return;
          const x = 1080 + (i % 3) * 255,
            y = 190 + Math.floor(i / 3) * 250;
          let g = `<rect x="${x}" y="${y}" width="235" height="220" rx="14" fill="#F5F7FA" stroke="${i === 0 && t > tOne ? W.BRASS : W.LINE}" stroke-width="${i === 0 && t > tOne ? 4 : 2}"/>`;
          g += HUD.T(x + 16, y + 34, `Slide ${i + 1}`, {
            anchor: 'start',
            fam: 'Inter',
            weight: 600,
            size: 20,
            fill: W.INK2,
          });
          const axis =
            i === 0
              ? ''
              : `<path d="M 0 0 V ${box.h - 5} H ${box.w + 4}" fill="none" stroke="${W.INK}" stroke-width="2"/>`;
          g += `<g transform="translate(${x + 42},${y + 50})">${axis}${draw(0, 0)}</g>`;
          g += HUD.T(x + 117, y + 200, name, { fam: 'Inter', weight: 600, size: 22, fill: W.INK });
          a += `<g opacity="${k.toFixed(3)}">${g}</g>`;
        });
        a += ink(t, tOne, 1080 + 2 * 255 + 10, 520, '5 charts,', { size: 30, weight: 600 });
        a += ink(t, tOne, 1080 + 2 * 255 + 10, 562, 'exactly 1 pie', {
          size: 30,
          weight: 600,
          fill: W.BRASS_D,
        });
        a += ink(t, tHead, 1080, 760, 'Head of year: “Who made these?”', {
          size: 28,
          fill: W.INK2,
        });
        a += ink(t, tTeam, 1080, 810, 'Omar: “A team effort.”', { size: 28, fill: W.INK });
        s += `<g opacity="${kf.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
