/* Scenes for "Representing data" (Year 8, lesson 16.9). One function per scene of script.md;
 * a step that goes with words takes its time from them (s.said), so it appears when the voice
 * says them. Every chart is drawn from its data: a bar's top sits at its value on its own axis,
 * and a pie sector's angle is value ÷ total × 360°. Rendered by tooling/lesson-video. */
/* global lessonVideo */

const SOFT = {
  sky: '#E8F1FA',
  green: '#E3F6EF',
  brass: '#F6EBD3',
  red: '#FBEAEA',
  grey: '#EEF0F4',
};

// A vertical axis from min (at y0) to max (at top), with a tick and a label every step.
// Returns Y(value), the canvas y of a value on this axis, and the tick labels.
function axis(s, o) {
  const k = (o.y0 - o.top) / (o.max - o.min);
  const Y = (v) => o.y0 - (v - o.min) * k;
  const p = { parent: o.parent };
  s.line(o.x0, o.y0, o.x1, o.y0, { ...p, width: 3 });
  s.line(o.x0, o.y0, o.x0, o.top - 24, { ...p, width: 3 });
  const labels = [];
  const ticks = o.ticks || [];
  if (!o.ticks) for (let v = o.min; v <= o.max + 1e-9; v += o.step) ticks.push(v);
  ticks.forEach((v, i) => {
    const y = o.at ? o.at(i) : Y(v);
    s.line(o.x0 - 12, y, o.x0, y, { ...p, width: 2, color: 'muted' });
    if (!o.bare)
      labels.push(
        s.text(String(v), {
          ...p,
          x: o.x0 - 22,
          y,
          anchor: 'right',
          size: 28,
          color: o.tickColor || 'muted',
        }),
      );
  });
  return { Y, labels };
}

// A bar from the axis base up to its value: its height is exactly its value on the axis.
function bar(s, A, base, x, w, v, o) {
  return s.rect(x, A.Y(v), w, A.Y(base) - A.Y(v), { layer: 'under', width: 3, ...o });
}

function polar(cx, cy, r, deg) {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
}

// A pie chart: each sector is value ÷ total × 360°, clockwise from the top. Returns the sectors
// and the centre of each sector's label.
function pie(s, cx, cy, r, values, fills, o = {}) {
  const total = values.reduce((a, b) => a + b, 0);
  let a = 0;
  return values.map((v, i) => {
    const ang = (v / total) * 360;
    const p1 = polar(cx, cy, r, a);
    const p2 = polar(cx, cy, r, a + ang);
    const d = `M ${cx} ${cy} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 ${ang > 180 ? 1 : 0} 1 ${p2[0]} ${p2[1]} Z`;
    const sector = s.path(d, { parent: o.parent, layer: 'under', fill: fills[i], width: 3 });
    const mid = a + ang / 2;
    a += ang;
    return { sector, ang, label: polar(cx, cy, ang >= 40 ? r * 0.62 : r + 70, mid) };
  });
}

function carton(s, x, base, w, h, o) {
  const roof = h * 0.18;
  return [
    s.rect(x, base - h + roof, w, h - roof, { layer: 'under', width: 3, ...o }),
    s.path(`M ${x} ${base - h + roof} L ${x + w / 2} ${base - h} L ${x + w} ${base - h + roof}`, {
      layer: 'under',
      width: 3,
      ...o,
    }),
  ];
}

const inSector = { allow: 'a label inside its own pie sector' };

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Representing data', { x: 960, y: 110, font: 'jost', size: 60 });
    const g = s.group();
    const A = axis(s, {
      parent: g,
      x0: 700,
      x1: 1240,
      y0: 690,
      top: 290,
      min: 80,
      max: 94,
      step: 2,
    });
    bar(s, A, 80, 790, 150, 84, { parent: g, fill: 'dangerSoft', color: 'danger' });
    bar(s, A, 80, 1010, 150, 92, { parent: g, fill: 'dangerSoft', color: 'danger' });
    s.text('Mango', { parent: g, x: 865, y: 735, size: 32 });
    s.text('Guava', { parent: g, x: 1085, y: 735, size: 32 });
    s.text('3 times as tall?', {
      parent: g,
      x: 1290,
      y: 400,
      anchor: 'left',
      size: 36,
      color: 'danger',
    }).show(s.said('looks three times as tall'));
    const axisWords = s.said('numbers on the axis');
    A.labels.forEach((l) => l.color(axisWords, 'brassDeep'));
    s.text('84', { parent: g, x: 865, y: A.Y(84) - 32, size: 34 }).show(s.said('eighty-four cups'));
    s.text('92', { parent: g, x: 1085, y: A.Y(92) - 32, size: 34 }).show(s.said('ninety-two'));
    const truth = s.text('True numbers, false picture', {
      x: 960,
      y: 830,
      size: 40,
      color: 'danger',
    });
    truth.show(s.said('The numbers are true'));
    const today = s.said('Today you learn');
    g.hide(today - 0.3, 0.4);
    truth.hide(today - 0.3, 0.4);
    s.text('Choose the right chart', { x: 960, y: 450, font: 'jost', size: 60 }).show(today + 0.2);
    s.text('Spot a chart that misleads', {
      x: 960,
      y: 570,
      font: 'jost',
      size: 60,
      color: 'danger',
    }).show(s.said('to spot a chart'));
  },

  // Scene 2: Kinds of data
  (s) => {
    s.text('What kind of data?', { x: 960, y: 110, font: 'jost', size: 60 });
    const cards = [
      ['Categorical', 'names or labels', 'favourite club', 'Categorical data are names'],
      ['Discrete', 'counted', 'goals in a match', 'Discrete data are counted'],
      ['Continuous', 'measured', '100 m time', 'Continuous data are measured'],
    ];
    cards.forEach(([head, sub, ex, words], i) => {
      const x = 560 + i * 400;
      const t = s.said(words);
      const g = s.group();
      s.rect(x - 180, 270, 360, 420, {
        parent: g,
        layer: 'under',
        radius: 20,
        width: 3,
        fill: 'surface',
      });
      s.text(head, { parent: g, x, y: 340, font: 'jost', size: 46 });
      s.text(sub, { parent: g, x, y: 410, size: 32, color: 'muted' });
      s.text(ex, { parent: g, x, y: 500, size: 34 });
      g.show(t, 0.4);
    });
    s.text('2.5 goals ✗', { x: 960, y: 600, size: 34, color: 'danger' }).show(
      s.said('two and a half goals'),
    );
    s.math('10 \\le t < 12', { x: 1360, y: 600, size: 44, color: 'skyDeep' }).show(
      s.said('we group the times'),
    );
    s.text('The kind of data decides the chart', {
      x: 960,
      y: 800,
      size: 40,
      color: 'brassDeep',
    }).show(s.said('The kind of data decides'));
  },

  // Scene 3: Let the question decide
  (s) => {
    s.text('Let the question decide', { x: 960, y: 110, font: 'jost', size: 60 });
    const rows = [
      ['Compare categories', 'Bar chart', 'To compare categories'],
      ['Parts of one whole', 'Pie chart', 'To show parts of one whole'],
      ['Change over time', 'Line graph', 'To show change over time'],
      ['Grouped measurements', 'Frequency diagram', 'For grouped measurements'],
      ['Every single value', 'Stem-and-leaf diagram', 'to keep every single value'],
    ];
    rows.forEach(([q, chart, words], i) => {
      const y = 260 + i * 115;
      const t = s.said(words);
      s.text(q, { x: 330, y, anchor: 'left', size: 34, color: 'muted' }).show(t);
      s.arrow(`M 760 ${y} H 900`, { color: 'brass' }).draw(t + 0.3, 0.4);
      s.text(chart, { x: 960, y, anchor: 'left', size: 38, font: 'jost' }).show(t + 0.6);
      const ix = 1480;
      const icon = s.group();
      if (i === 0)
        [30, 52, 40].forEach((h, j) =>
          s.rect(ix + j * 44, y + 30 - h, 32, h, {
            parent: icon,
            layer: 'under',
            fill: SOFT.sky,
            color: 'skyDeep',
            width: 3,
          }),
        );
      if (i === 1) {
        // a third of the circle, from 0° to 120°
        pie(s, ix + 60, y, 34, [1, 2], [SOFT.brass, SOFT.sky], { parent: icon });
      }
      if (i === 2)
        s.path(
          `M ${ix} ${y + 26} L ${ix + 40} ${y + 6} L ${ix + 80} ${y - 22} L ${ix + 120} ${y - 4}`,
          {
            parent: icon,
            color: 'skyDeep',
            width: 4,
          },
        );
      if (i === 3)
        [24, 46, 36, 16].forEach((h, j) =>
          s.rect(ix + j * 32, y + 30 - h, 32, h, {
            parent: icon,
            layer: 'under',
            fill: SOFT.sky,
            color: 'skyDeep',
            width: 3,
          }),
        );
      if (i === 4) s.text('2 | 3 5 8', { parent: icon, x: ix, y, anchor: 'left', size: 30 });
      icon.show(t + 0.6);
    });
    s.text('Same numbers, many charts: the question decides', {
      x: 960,
      y: 860,
      size: 36,
      color: 'brassDeep',
    }).show(s.said('so let the question decide'));
  },

  // Scene 4: Bar chart or pie chart
  (s) => {
    s.text('Bar chart or pie chart?', { x: 960, y: 110, font: 'jost', size: 60 });
    const names = ['Chess', 'Drama', 'Football', 'Robotics', 'Art'];
    const vals = [15, 25, 40, 10, 30];
    const fills = [SOFT.sky, SOFT.green, SOFT.brass, SOFT.red, SOFT.grey];
    const lines = ['skyDeep', 'success', 'brassDeep', 'danger', 'muted'];
    const A = axis(s, { x0: 260, x1: 920, y0: 660, top: 280, min: 0, max: 40, step: 10 });
    vals.forEach((v, i) => {
      const x = 290 + i * 124;
      bar(s, A, 0, x, 72, v, { fill: fills[i], color: lines[i] });
      s.text(names[i], { x: x + 36, y: 700, size: 26 });
    });
    s.text('40', { x: 290 + 2 * 124 + 36, y: A.Y(40) - 30, size: 32 }).show(s.said('has forty'));
    const pieAt = s.said('The pie chart shows');
    const sectors = pie(s, 1380, 470, 200, vals, fills);
    sectors.forEach((p, i) => {
      p.sector.show(pieAt + i * 0.15);
      const outside = p.ang < 40;
      s.text(names[i], {
        ...(outside ? {} : inSector),
        x: p.label[0],
        y: p.label[1] - (outside ? 0 : 18),
        size: 28,
      }).show(pieAt + 0.8);
      if (i !== 2)
        s.text(`${Math.round(p.ang)}°`, {
          ...(outside ? {} : inSector),
          x: p.label[0],
          y: p.label[1] + (outside ? 36 : 18),
          size: 28,
          color: 'muted',
        }).show(pieAt + 0.8);
    });
    s.math('\\text{angle} = \\frac{\\text{frequency}}{\\text{total}} \\times 360^\\circ', {
      x: 960,
      y: 830,
      size: 46,
    }).show(s.said('Each angle is the frequency'));
    const third = s.math(
      [
        '\\frac{40}{120}',
        '= \\frac{1}{3}',
        ',\\quad \\frac{1}{3} \\times 360^\\circ =',
        '120^\\circ',
      ],
      {
        x: 960,
        y: 960,
        size: 46,
      },
    );
    third.part(0).show(s.said('forty out of one hundred and twenty'));
    third.part(1).show(s.said('is one third'));
    third.part(2).show(s.said('One third of three hundred and sixty'));
    const said120 = s.said('is one hundred and twenty degrees');
    third.part(3).show(said120);
    s.text('120°', {
      ...inSector,
      x: sectors[2].label[0],
      y: sectors[2].label[1] + 18,
      size: 28,
      color: 'brassDeep',
    }).show(said120);
    sectors[2].sector.color(s.said('a third of everyone'), 'brassDeep', 0.3, 'stroke');
  },

  // Scene 5: Two sets of data
  (s) => {
    s.text('Comparing two classes', { x: 960, y: 110, font: 'jost', size: 60 });
    s.text('8A: 30 students, 8B: 40 students', { x: 960, y: 220, size: 34 }).show(
      s.said('Eight A has thirty'),
    );
    const a = [12, 10, 8];
    const b = [14, 16, 10];
    const modes = ['Walk', 'Bus', 'Car'];
    const dualAt = s.said('A dual bar chart');
    const g = s.group();
    const A = axis(s, { parent: g, x0: 280, x1: 880, y0: 640, top: 320, min: 0, max: 20, step: 5 });
    modes.forEach((m, i) => {
      const x = 320 + i * 190;
      bar(s, A, 0, x, 70, a[i], { parent: g, fill: 'surface', color: 'ink' });
      bar(s, A, 0, x + 70, 70, b[i], { parent: g, fill: SOFT.sky, color: 'skyDeep' });
      s.text(m, { parent: g, x: x + 70, y: 680, size: 28 });
    });
    s.rect(330, 724, 24, 24, { parent: g, layer: 'under', fill: 'surface', width: 3 });
    s.text('8A', { parent: g, x: 366, y: 736, anchor: 'left', size: 28 });
    s.rect(440, 724, 24, 24, {
      parent: g,
      layer: 'under',
      fill: SOFT.sky,
      color: 'skyDeep',
      width: 3,
    });
    s.text('8B', { parent: g, x: 476, y: 736, anchor: 'left', size: 28 });
    g.show(dualAt, 0.4);
    s.text('14', { x: 425, y: A.Y(14) - 28, size: 30 }).show(
      s.said('Fourteen students in eight B'),
    );
    s.text('12', { x: 355, y: A.Y(12) - 28, size: 30 }).show(s.said('only twelve'));
    const pa = s.math(['\\frac{12}{30}', '= 40\\%'], { x: 700, y: 850, size: 48 });
    pa.part(0).show(s.said('Twelve out of thirty'));
    pa.part(1).show(s.said('is forty percent'));
    const pb = s.math(['\\frac{14}{40}', '= 35\\%'], {
      x: 1220,
      y: 850,
      size: 48,
      color: 'skyDeep',
    });
    pb.part(0).show(s.said('Fourteen out of forty'));
    pb.part(1).show(s.said('is thirty-five percent'));
    const pc = s.said('A compound bar chart in percentages');
    const h = s.group();
    const P = axis(s, {
      parent: h,
      x0: 1120,
      x1: 1600,
      y0: 640,
      top: 320,
      min: 0,
      max: 100,
      step: 20,
    });
    const fills = [SOFT.sky, SOFT.brass, SOFT.green];
    const lines = ['skyDeep', 'brassDeep', 'success'];
    [a, b].forEach((cls, j) => {
      const total = cls.reduce((x, y) => x + y, 0);
      const x = 1180 + j * 200;
      let acc = 0;
      cls.forEach((v, i) => {
        const pct = (v / total) * 100;
        s.rect(x, P.Y(acc + pct), 140, P.Y(acc) - P.Y(acc + pct), {
          parent: h,
          layer: 'under',
          fill: fills[i],
          color: lines[i],
          width: 3,
        });
        s.text(`${Math.round(pct * 10) / 10}%`, {
          parent: h,
          x: x + 70,
          y: P.Y(acc + pct / 2),
          size: 28,
        });
        acc += pct;
      });
      s.text(j ? '8B' : '8A', { parent: h, x: x + 70, y: 680, size: 28 });
    });
    modes.forEach((m, i) => {
      s.rect(1130 + i * 130, 724, 24, 24, {
        parent: h,
        layer: 'under',
        fill: fills[i],
        color: lines[i],
        width: 3,
      });
      s.text(m, { parent: h, x: 1166 + i * 130, y: 736, anchor: 'left', size: 28 });
    });
    h.show(pc, 0.4);
  },

  // Scene 6: The axis trick
  (s) => {
    s.text('Where does the axis start?', { x: 960, y: 110, font: 'jost', size: 60 });
    const L = axis(s, { x0: 300, x1: 820, y0: 680, top: 300, min: 0, max: 100, step: 20 });
    bar(s, L, 0, 370, 140, 84, { fill: SOFT.sky, color: 'skyDeep' });
    bar(s, L, 0, 590, 140, 92, { fill: SOFT.sky, color: 'skyDeep' });
    s.text('Mango 84', { x: 440, y: 720, size: 28 });
    s.text('Guava 92', { x: 660, y: 720, size: 28 });
    s.text('from 0: nearly the same', { x: 560, y: 245, size: 30, color: 'success' }).show(
      s.said('nearly the same height'),
    );
    const from80 = s.said('Now start the axis at eighty');
    const g = s.group();
    const R = axis(s, {
      parent: g,
      x0: 1100,
      x1: 1620,
      y0: 680,
      top: 300,
      min: 80,
      max: 94,
      step: 2,
    });
    bar(s, R, 80, 1170, 140, 84, { parent: g, fill: 'dangerSoft', color: 'danger' });
    bar(s, R, 80, 1390, 140, 92, { parent: g, fill: 'dangerSoft', color: 'danger' });
    s.text('Mango 84', { parent: g, x: 1240, y: 720, size: 28 });
    s.text('Guava 92', { parent: g, x: 1460, y: 720, size: 28 });
    g.show(from80, 0.4);
    const twelve = s.said('twelve units');
    s.line(1550, R.Y(80), 1550, R.Y(92), { color: 'brass', width: 4 }).draw(twelve, 0.5);
    s.text('12', {
      x: 1580,
      y: (R.Y(80) + R.Y(92)) / 2,
      anchor: 'left',
      size: 32,
      color: 'brassDeep',
    }).show(twelve + 0.3);
    const four = s.said('only four');
    s.line(1335, R.Y(80), 1335, R.Y(84), { color: 'brass', width: 4 }).draw(four, 0.4);
    s.text('4', {
      x: 1352,
      y: (R.Y(80) + R.Y(84)) / 2,
      anchor: 'left',
      size: 32,
      color: 'brassDeep',
    }).show(four + 0.3);
    const line = s.math(['12 \\div 4', '= 3', '\\qquad 92 \\div 84', '\\approx 1.1'], {
      x: 960,
      y: 820,
      size: 48,
    });
    line.part(0).show(s.said('Twelve divided by four is three'));
    line.part(1).show(s.said('four is three'));
    line.part(2).show(s.said('ninety-two divided by eighty-four'));
    line.part(3).show(s.said('only about one point one'));
    s.text('Read the numbers on the axis, not the size of the bars', {
      x: 960,
      y: 920,
      size: 34,
      color: 'brassDeep',
    }).show(s.said('Always read the numbers'));
  },

  // Scene 7: More tricks
  (s) => {
    s.text('More tricks to spot', { x: 960, y: 110, font: 'jost', size: 60 });
    // An uneven scale: equal gaps, unequal steps
    const unevenAt = s.said('An uneven scale');
    const u = s.group();
    const ticks = [0, 10, 20, 50, 100];
    axis(s, {
      parent: u,
      x0: 380,
      x1: 620,
      y0: 640,
      top: 320,
      ticks,
      at: (i) => 640 - i * 80,
      tickColor: 'danger',
    });
    s.text('Uneven scale', { parent: u, x: 500, y: 260, size: 32, font: 'jost' });
    u.show(unevenAt, 0.4);
    [
      ['+10', 'steps of ten'],
      ['+30', 'then thirty'],
      ['+50', 'then fifty'],
    ].forEach(([t, words], i) =>
      s
        .text(t, { x: 410, y: 640 - (i + 1.5) * 80, anchor: 'left', size: 28, color: 'danger' })
        .show(s.said(words)),
    );
    s.text('+10', { x: 410, y: 600, anchor: 'left', size: 28, color: 'danger' }).show(
      s.said('steps of ten'),
    );
    // Pictures: twice as tall and twice as wide is four times the area
    const picAt = s.said('Pictures can mislead');
    carton(s, 790, 640, 60, 90, { fill: SOFT.sky, color: 'skyDeep' }).forEach((p) => p.show(picAt));
    s.text('×1', { x: 820, y: 680, size: 28 }).show(picAt);
    const bigAt = s.said('twice as tall and twice as wide');
    carton(s, 910, 640, 120, 180, { fill: SOFT.red, color: 'danger' }).forEach((p) =>
      p.show(bigAt),
    );
    s.text('×2 sales', { x: 970, y: 680, size: 28 }).show(bigAt);
    const four = s.said('Two times two is four');
    s.line(970, 460, 970, 640, { color: 'danger', width: 2, dash: '8 6' }).show(four);
    s.line(910, 550, 1030, 550, { color: 'danger', width: 2, dash: '8 6' }).show(four);
    const twoByTwo = s.math(['2 \\times 2', '= 4'], { x: 930, y: 760, size: 44, color: 'danger' });
    twoByTwo.part(0).show(four);
    twoByTwo.part(1).show(s.said('two is four'));
    // A chart with no title, labels or units
    const bare = s.said('And a chart with no title');
    const n = s.group();
    const B = axis(s, {
      parent: n,
      x0: 1250,
      x1: 1560,
      y0: 640,
      top: 340,
      min: 0,
      max: 4,
      step: 1,
      bare: true,
    });
    [3, 1, 4].forEach((v, i) =>
      bar(s, B, 0, 1280 + i * 90, 60, v, { parent: n, fill: SOFT.grey, color: 'muted' }),
    );
    s.text('No title, labels or units', { parent: n, x: 1405, y: 700, size: 30, color: 'danger' });
    n.show(bare, 0.4);
  },

  // Scene 8: Choose, then check
  (s) => {
    s.text('Choose, then check', { x: 960, y: 110, font: 'jost', size: 60 });
    const lines = [
      ['What kind of data is it', 'What kind of data is it?', 'ink'],
      ['What question must the chart', 'What question must it answer?', 'ink'],
      ['And who will read it', 'Who will read it?', 'ink'],
      ['A coach who wants', 'A coach: a back-to-back stem-and-leaf diagram', 'skyDeep'],
      ['Parents reading a newsletter', 'Parents: a simple chart with clear labels', 'skyDeep'],
      ['Start the axis at zero', 'Honest: axis from zero, even scale, labels', 'success'],
    ];
    lines.forEach(([cue, t, color], i) =>
      s.text(t, { x: 960, y: 250 + 82 * i, size: 40, color }).show(s.said(cue)),
    );
    const end = s.said('Choose with a reason');
    s.text('Choose with a reason', {
      x: 960,
      y: 800,
      size: 48,
      font: 'jost',
      color: 'brassDeep',
    }).show(end);
  },
]);
