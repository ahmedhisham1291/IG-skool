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

const FILLS = [SOFT.sky, SOFT.green, SOFT.brass, SOFT.grey];
const SPORTS = [
  ['football', 12],
  ['basketball', 8],
  ['swimming', 6],
  ['tennis', 4],
];
const TEMPS = [20, 21, 23, 24, 25, 26];
// Height (cm) and shoe size of twelve students; Hagar is the first.
const STUDENTS = [
  [152, 37],
  [141, 34],
  [145, 35],
  [148, 36],
  [150, 35],
  [155, 38],
  [158, 38],
  [160, 39],
  [163, 40],
  [166, 41],
  [147, 37],
  [168, 42],
];
const MARKS = [12, 15, 18, 21, 23, 27, 27, 29, 31, 34, 36, 38, 40, 44, 47];

// A zigzag on an axis that does not start at zero: vertical (on a y axis) or horizontal.
const zigzag = (s, x, y, across, o = {}) =>
  s.path(
    across
      ? `M ${x} ${y} L ${x + 8} ${y - 10} L ${x + 16} ${y + 10} L ${x + 24} ${y}`
      : `M ${x} ${y} L ${x - 10} ${y - 8} L ${x + 10} ${y - 16} L ${x} ${y - 24}`,
    { width: 3, allow: 'the break mark drawn on its axis', ...o },
  );
const tick = (s, x, y, t) =>
  s
    .path(`M ${x - 14} ${y} L ${x - 4} ${y + 11} L ${x + 16} ${y - 13}`, {
      color: 'success',
      width: 4,
    })
    .draw(t, 0.3);
// The three cards of the poster (scenes 1 and 8).
function cards(s, names) {
  return names.map((t, i) => {
    const g = s.group();
    const x = 420 + i * 540;
    s.rect(x - 230, 340, 460, 260, { parent: g, color: 'line', width: 2, radius: 20 });
    s.text(t, { parent: g, x, y: 390, size: 36 });
    return { g, x };
  });
}
const smallPie = (s, x, y, parent) =>
  pie(s, x, y, 56, [3, 2, 2, 1], FILLS, { parent }).map((p) => p.sector);

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Representing data', { x: 960, y: 140, font: 'jost', size: 64 }).show(0);
    s.line(760, 196, 1160, 196, { color: 'brass', width: 3 }).draw(0.3, 0.6, 'out');
    const said = [
      "everyone's favourite sport",
      'height and shoe size',
      'the classroom temperature',
    ];
    const cs = cards(s, ['favourite sport', 'height and shoe size', 'temperature every hour']);
    cs.forEach((c, i) => c.g.show(s.said(said[i]), 0.4));
    const pies = s.said('a pie chart for all three');
    cs.forEach((c, i) => {
      const g = s.group();
      smallPie(s, c.x, 510, g);
      g.show(pies + i * 0.3, 0.3);
    });
    s.text('Bilal: pie charts for everything!', { x: 960, y: 700, size: 40 }).show(pies);
    s.text('Hagar: only one', { x: 960, y: 770, size: 40, color: 'skyDeep' }).show(
      s.said('only one of them'),
    );
    s.text('?', { x: 960, y: 900, font: 'jost', size: 120, color: 'brassDeep' }).show(
      s.said('which charts should they really use'),
      0.4,
    );
  },

  // Scene 2: Ask about the data
  (s) => {
    s.text('Ask about the data', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    const row = (t, x, y, at, o = {}) =>
      s.text(t, { x, y, anchor: 'left', size: 36, ...o }).show(s.said(at));
    row('discrete: counted (goals, people)', 220, 280, 'Is it discrete');
    row('continuous: measured (height, time)', 220, 350, 'or continuous');
    row('individual values, or grouped?', 220, 420, 'a list of individual values');
    row('names: a favourite sport', 220, 490, 'Data can also be names');
    row('What must the chart show?', 1020, 280, 'what the chart must show', {
      font: 'jost',
      color: 'brassDeep',
    });
    row('the size of each group', 1020, 350, 'the size of each group');
    row('the parts of a whole', 1020, 420, 'the parts of a whole');
    row('a change over time', 1020, 490, 'a change over time');
    row('a link between two sets of values', 1020, 560, 'a link between two sets');
  },

  // Scene 3: Bars and pies
  (s) => {
    s.text('Bars and pies', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    const main = s.group();
    const A = axis(s, {
      parent: main,
      x0: 200,
      x1: 790,
      y0: 700,
      top: 300,
      min: 0,
      max: 12,
      step: 2,
    });
    SPORTS.forEach(([name, v], i) => {
      const x = 240 + i * 140;
      bar(s, A, 0, x, 80, v, { parent: main, fill: FILLS[i] });
      s.text(name, { parent: main, x: x + 40, y: 735, size: 26, color: 'muted' });
    });
    main.show(s.said('use a bar chart'), 0.4);
    // A dual bar chart of two classes, and one compound bar of the first class.
    const dual = s.group();
    const D = axis(s, {
      parent: dual,
      x0: 880,
      x1: 1180,
      y0: 700,
      top: 460,
      min: 0,
      max: 12,
      step: 4,
    });
    const other = [9, 10, 7, 6];
    SPORTS.forEach(([, v], i) => {
      bar(s, D, 0, 900 + i * 70, 24, v, { parent: dual, fill: SOFT.sky });
      bar(s, D, 0, 924 + i * 70, 24, other[i], { parent: dual, fill: SOFT.brass });
    });
    s.text('dual', { parent: dual, x: 1030, y: 735, size: 26, color: 'muted' });
    dual.show(s.said('use a dual bar chart'), 0.4);
    const comp = s.group();
    let y = 700;
    SPORTS.forEach(([, v], i) => {
      s.rect(1220, y - v * 8, 60, v * 8, {
        parent: comp,
        fill: FILLS[i],
        width: 3,
        layer: 'under',
      });
      y -= v * 8;
    });
    s.text('compound', { parent: comp, x: 1250, y: 735, size: 26, color: 'muted' });
    comp.show(s.said('A compound bar chart'), 0.4);
    const pg = s.group();
    const sectors = pie(
      s,
      1560,
      420,
      150,
      SPORTS.map((x) => x[1]),
      FILLS,
      { parent: pg },
    );
    pg.show(s.said('A pie chart shows'), 0.4);
    const ang = s.math(['\\tfrac{12}{30} \\times 360^\\circ', '= 144^\\circ'], {
      x: 1560,
      y: 660,
      size: 46,
    });
    ang.part(0).show(s.said('twelve thirtieths'));
    ang.part(1).show(s.said('one hundred and forty-four degrees'));
    // The brass arc marks the football sector, 0° to 144° clockwise from the top.
    const [p1, p2] = [polar(1560, 420, 172, 0), polar(1560, 420, 172, 144)];
    s.path(`M ${p1[0]} ${p1[1]} A 172 172 0 0 1 ${p2[0]} ${p2[1]}`, {
      color: 'brass',
      width: 6,
    }).draw(s.said('one hundred and forty-four degrees'), 0.6);
    s.text('Bilal: 1 point', { x: 1560, y: 740, size: 36, color: 'success' }).show(
      s.said('one point for Bilal'),
    );
  },

  // Scene 4: Time series graphs
  (s) => {
    s.text('Time series graph', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    const A = axis(s, { x0: 320, x1: 1400, y0: 720, top: 300, min: 18, max: 28, step: 2 });
    zigzag(s, 320, 712, false);
    const X = (i) => 420 + i * 190;
    TEMPS.forEach((_, i) => s.text(`${8 + i}:00`, { x: X(i), y: 760, size: 28, color: 'muted' }));
    s.text('temperature (°C)', { x: 330, y: 250, anchor: 'left', size: 30 }).show(0);
    s.text('time', { x: 1340, y: 690, size: 30 }).show(0);
    const plot = s.said('Plot one point for each hour');
    const pts = TEMPS.map((v, i) => [X(i), A.Y(v)]);
    pts.forEach(([x, y], i) => s.dot(x, y, { r: 9, color: 'skyDeep' }).show(plot + i * 0.3, 0.2));
    const join = s.said('join the points with straight lines');
    for (let i = 1; i < pts.length; i += 1)
      s.line(...pts[i - 1], ...pts[i], { color: 'skyDeep', width: 3 }).draw(join + i * 0.2, 0.25);
    const climb = s.said('climbs from twenty degrees');
    s.circle(...pts[0], 24, { color: 'brass', width: 3 }).draw(climb, 0.4);
    s.circle(...pts[5], 24, { color: 'brass', width: 3 }).draw(
      s.said('twenty-six degrees at one'),
      0.4,
    );
    const no = s.said('A pie chart of these temperatures');
    const pg = s.group();
    smallPie(s, 1640, 430, pg);
    pg.show(no, 0.3);
    const cross = { color: 'danger', width: 5, allow: 'a cross over the wrong chart' };
    s.line(1570, 360, 1710, 500, cross).draw(no + 0.5, 0.25);
    s.line(1710, 360, 1570, 500, cross).draw(no + 0.7, 0.25);
  },

  // Scene 5: Scatter graphs
  (s) => {
    s.text('Scatter graph', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    // Height 140 to 170 cm across, shoe size 33 to 43 up.
    const X = (h) => 400 + (h - 140) * (940 / 30);
    const A = axis(s, { x0: 360, x1: 1360, y0: 720, top: 280, min: 33, max: 43, step: 2 });
    zigzag(s, 360, 712, false);
    zigzag(s, 372, 720, true);
    [140, 145, 150, 155, 160, 165, 170].forEach((h) =>
      s.text(String(h), { x: X(h), y: 755, size: 26, color: 'muted' }),
    );
    s.text('height (cm)', { x: 860, y: 810, size: 30 }).show(0);
    s.text('shoe size', { x: 370, y: 230, anchor: 'left', size: 30 }).show(0);
    const each = s.said('each student becomes one point');
    STUDENTS.slice(1).forEach(([h, z], i) =>
      s.dot(X(h), A.Y(z), { r: 9, color: 'skyDeep' }).show(each + i * 0.15, 0.2),
    );
    const hag = s.said('Hagar is one hundred and fifty-two');
    const [hx, hy] = [X(152), A.Y(37)];
    const dash = { color: 'brassDeep', width: 3, dash: '10 8' };
    s.line(hx, 720, hx, hy, dash).show(hag, 0.3);
    s.line(360, hy, hx, hy, dash).show(hag + 0.6, 0.3);
    s.dot(hx, hy, { r: 11, color: 'brassDeep' }).show(s.said('her point goes across'), 0.3);
    s.text('Hagar', { x: hx - 60, y: hy - 40, size: 30, color: 'brassDeep' }).show(
      s.said('her point goes across'),
    );
    s.text('no lines between points', { x: 1640, y: 560, size: 32, color: 'muted' }).show(
      s.said('Do not join the points'),
    );
    const up = s.said('go up from left to right');
    s.arrow(`M ${X(143)} ${A.Y(33.2)} L ${X(169)} ${A.Y(41.4)}`, {
      color: 'success',
      width: 3,
      allow: 'an arrow along the cloud of points',
    }).draw(up, 0.6);
    s.text('positive correlation', { x: 1640, y: 400, size: 36, color: 'success' }).show(
      s.said('positive correlation'),
    );
    s.text('a tendency, not a rule', { x: 1640, y: 460, size: 30, color: 'muted' }).show(
      s.said('a tendency, not a rule'),
    );
  },

  // Scene 6: Stem-and-leaf and more
  (s) => {
    s.text('Stem-and-leaf diagram', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    const sl = s.group();
    s.text('Marks out of 50', {
      parent: sl,
      x: 220,
      y: 240,
      anchor: 'left',
      size: 32,
      color: 'muted',
    });
    s.line(330, 290, 330, 590, { parent: sl, width: 3 });
    [1, 2, 3, 4].forEach((st, r) => {
      const y = 320 + r * 80;
      s.text(String(st), { parent: sl, x: 290, y, font: 'jost', size: 44 });
      MARKS.filter((m) => Math.floor(m / 10) === st).forEach((m, k) =>
        s.text(String(m % 10), { parent: sl, x: 380 + k * 52, y, font: 'jost', size: 44 }),
      );
    });
    sl.show(s.said('the stem is the tens digit'), 0.4);
    const q = s.text('27? or 2.7?', { x: 420, y: 680, size: 40, color: 'danger' });
    const keyAt = s.said('A key is a must');
    q.show(keyAt, 0.3).hide(s.said('two, bar, seven means') - 0.3, 0.3);
    const key = s.text('Key: 2 | 7 means 27 marks', { x: 420, y: 680, size: 40 });
    key.show(s.said('two, bar, seven means'), 0.3);
    s.boxAround(key, { color: 'brass', pad: 18, radius: 16 }).show(s.said('two, bar, seven means'));
    s.text('without a key: 27 or 2.7?', { x: 420, y: 760, size: 30, color: 'danger' }).show(
      s.said('Without the key'),
    );
    const venn = s.said('use a Venn diagram');
    s.circle(1150, 430, 140, { width: 3 }).draw(venn, 0.6);
    s.circle(1330, 430, 140, { width: 3, color: 'skyDeep' }).draw(venn + 0.3, 0.6);
    s.text('Venn diagram', { x: 1240, y: 610, size: 30, color: 'muted' }).show(venn + 0.6);
    const info = s.said('An infographic shows');
    s.text('8 in 10 walk to school', { x: 1180, y: 700, font: 'jost', size: 38 }).show(info);
    for (let k = 0; k < 10; k += 1)
      s.dot(1000 + k * 36, 760, { r: 13, color: k < 8 ? 'ink' : 'line' }).show(
        info + 0.3 + k * 0.05,
        0.2,
      );
  },

  // Scene 7: Honest axes
  (s) => {
    s.text('Honest axes', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    const left = s.group();
    const A = axis(s, {
      parent: left,
      x0: 260,
      x1: 760,
      y0: 700,
      top: 300,
      min: 0,
      max: 100,
      step: 20,
    });
    [84, 92].forEach((v, i) => {
      bar(s, A, 0, 340 + i * 200, 120, v, { parent: left, fill: FILLS[i] });
      s.text(String(v), { parent: left, x: 400 + i * 200, y: 735, size: 28, color: 'muted' });
    });
    s.text('axis from 0', { parent: left, x: 510, y: 250, size: 32, color: 'success' });
    left.show(s.said('the axis must start at zero'), 0.4);
    const right = s.group();
    const B = axis(s, {
      parent: right,
      x0: 1000,
      x1: 1460,
      y0: 700,
      top: 300,
      min: 80,
      max: 94,
      step: 2,
    });
    [84, 92].forEach((v, i) => {
      bar(s, B, 80, 1080 + i * 180, 120, v, { parent: right, fill: FILLS[i] });
      s.text(String(v), { parent: right, x: 1140 + i * 180, y: 735, size: 28, color: 'muted' });
    });
    s.text('axis from 80', { parent: right, x: 1230, y: 250, size: 32, color: 'danger' });
    right.show(s.said('Start it at eighty'), 0.4);
    s.text('92 looks 3 times 84', {
      parent: right,
      x: 1230,
      y: 790,
      size: 32,
      color: 'danger',
    }).show(s.said('three times as tall'));
    const brk = s.said('as long as the break');
    right.hide(brk - 0.6, 0.3);
    const ok = s.group();
    s.line(1080, 700, 1080, 320, { parent: ok, width: 3 });
    s.line(1080, 700, 1440, 700, { parent: ok, width: 3 });
    zigzag(s, 1080, 690, false, { parent: ok });
    s.text('graph axes may start elsewhere:', {
      parent: ok,
      x: 1110,
      y: 400,
      anchor: 'left',
      size: 30,
    });
    s.text('mark the break', {
      parent: ok,
      x: 1110,
      y: 450,
      anchor: 'left',
      size: 30,
      color: 'success',
    });
    ok.show(brk, 0.4);
    const lab = s.said('title, labels and units');
    s.text('title ✓   labels ✓   units ✓', { x: 960, y: 880, size: 40, color: 'success' }).show(
      lab,
    );
  },

  // Scene 8: The poster, and your turn
  (s) => {
    const board = s.group();
    const cs = cards(s, ['favourite sport', 'height and shoe size', 'temperature every hour']);
    cs.forEach((c) => c.g.show(0, 0.4));
    const names = [
      ['bar chart or pie chart', 'a bar chart or a pie chart for sport'],
      ['scatter graph', 'a scatter graph for height'],
      ['time series graph', 'a time series graph for the temperature'],
    ];
    names.forEach(([t, at], i) =>
      s
        .text(t, { parent: board, x: cs[i].x, y: 500, size: 34, font: 'jost', color: 'brassDeep' })
        .show(s.said(at)),
    );
    board.show(0);
    const one = s.said('exactly one pie chart');
    s.text('one pie chart for Bilal', {
      parent: board,
      x: 960,
      y: 720,
      size: 38,
      color: 'success',
    }).show(one);
    const turn = s.said('Now your turn');
    [board, ...cs.map((c) => c.g)].forEach((g) => g.hide(turn - 0.4, 0.3));
    const card = s.group();
    s.box({ parent: card, x: 960, y: 330, w: 1280, h: 200, radius: 28, color: 'line', stroke: 2 });
    s.text('The price of a kilo of tomatoes every week for a year:', {
      parent: card,
      x: 960,
      y: 300,
      size: 36,
    });
    s.text('which chart would you use?', { parent: card, x: 960, y: 360, size: 36 });
    card.show(turn, 0.4);
    s.compassArc(1550, 270, 30, s.said('Pause the video'), 0.6);
    const at = s.said('a time series graph is the best choice');
    s.text('time series graph', { x: 960, y: 560, font: 'jost', size: 56, color: 'success' }).show(
      at,
    );
    tick(s, 1220, 560, at);
    s.text('it changes over time', { x: 960, y: 640, size: 34, color: 'muted' }).show(at);
  },
]);
