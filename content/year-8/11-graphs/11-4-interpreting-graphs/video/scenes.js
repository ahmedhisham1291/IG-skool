/* Scenes for "Interpreting graphs" (Year 8, lesson 11.4). One function per scene of script.md;
 * a step that goes with words takes its time from them (s.said), so it appears when the voice says
 * them. Every graph is drawn through its grid's own mapping from coordinates: each corner of a
 * line, each crossing point and each reading is placed from its numbers.
 * Rahma's ride (0, 0), (20, 4), (60, 4), (90, 0) in minutes after 14:00 and km; Bassel (10, 0) to
 * (25, 4), 16 km/h. Shop A C = 10h + 20, shop B C = 15h, crossing (4, 60). Tank w = 600 − 50t.
 * Train (0, 0), (20, 20), (50, 20), (60, 0) in s and m/s. Rendered by tooling/lesson-video. */
/* global lessonVideo */

const neg = (n) => String(n).replace('-', '−');
// A grid shown from 0 s: x0..x1 across in steps of xs (numbers every xl, written by xfmt), y0..y1
// up in steps of ys (numbers every yl), drawn in the box from (L, T), w by h pixels. Returns g(x, y).
const grid = (s, o) => {
  const { L, T, w, h, x0, x1, xs, y0, y1, ys } = o;
  const xl = o.xl ?? xs;
  const yl = o.yl ?? ys;
  const fmt = o.xfmt ?? neg;
  const g = (x, y) => [L + ((x - x0) / (x1 - x0)) * w, T + ((y1 - y) / (y1 - y0)) * h];
  const all = s.group();
  const faint = 'the faint grid runs behind the lines and labels drawn on it';
  for (let i = 0; x0 + i * xs <= x1 + 1e-9; i++) {
    const x = x0 + i * xs;
    const ink = i === 0;
    s.line(g(x, y0)[0], g(x, y0)[1], g(x, y1)[0], g(x, y1)[1], {
      parent: all,
      color: ink ? 'ink' : 'line',
      width: ink ? 3 : 2,
      layer: 'under',
      allow: ink ? null : faint,
    });
    if (Math.abs(Math.round((x - x0) / xl) * xl - (x - x0)) < 1e-9)
      s.text(fmt(x), {
        parent: all,
        x: g(x, y0)[0],
        y: g(x, y0)[1] + 34,
        size: 28,
        color: 'muted',
      });
  }
  for (let i = 0; y0 + i * ys <= y1 + 1e-9; i++) {
    const y = Math.round((y0 + i * ys) * 1000) / 1000;
    const ink = i === 0;
    s.line(g(x0, y)[0], g(x0, y)[1], g(x1, y)[0], g(x1, y)[1], {
      parent: all,
      color: ink ? 'ink' : 'line',
      width: ink ? 3 : 2,
      layer: 'under',
      allow: ink ? null : faint,
    });
    if (Math.abs(Math.round((y - y0) / yl) * yl - (y - y0)) < 1e-9)
      s.text(neg(y), {
        parent: all,
        x: L - 18,
        y: g(x0, y)[1],
        size: 28,
        color: 'muted',
        anchor: 'right',
      });
  }
  if (o.xname) o.xItem = s.text(o.xname, { x: L + w / 2, y: T + h + 76, size: 28 });
  if (o.yname) o.yItem = s.text(o.yname, { x: L, y: T - 40, size: 28, anchor: 'left' });
  all.show(0, 0.4);
  return g;
};
// A broken line through the points, each placed by g.
const pathOf = (g, pts) =>
  pts.map((p, i) => `${i ? 'L' : 'M'} ${g(...p)[0]} ${g(...p)[1]}`).join(' ');
const plot = (s, g, pts, o = {}) =>
  s.path(pathOf(g, pts), { color: 'skyDeep', width: 6, layer: 'under', ...o });
const pt = (s, g, x, y, o = {}) => s.dot(g(x, y)[0], g(x, y)[1], { r: 11, ...o });
const label = (s, t, x, y, o = {}) => s.text(t, { x, y, size: 36, anchor: 'left', ...o });
// A line struck through an item that is wrong.
const strike = (s, item, t) => {
  const b = s.bounds(item);
  return s
    .line(b.cx - b.w / 2 - 8, b.cy, b.cx + b.w / 2 + 8, b.cy, {
      color: 'danger',
      width: 5,
      allow: 'a strike-through over the claim it marks wrong',
    })
    .draw(t, 0.4);
};

// Rahma's ride, minutes after 14:00 and km from home.
const RIDE = [
  [0, 0],
  [20, 4],
  [60, 4],
  [90, 0],
];
const clock = (m) => `${14 + Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const rideGrid = (s) =>
  grid(s, {
    L: 220,
    T: 250,
    w: 720,
    h: 420,
    x0: 0,
    x1: 100,
    xs: 10,
    xl: 20,
    xfmt: clock,
    y0: 0,
    y1: 5,
    ys: 1,
  });
const costGrid = (s) =>
  grid(s, {
    L: 240,
    T: 250,
    w: 660,
    h: 420,
    x0: 0,
    x1: 6,
    xs: 1,
    y0: 0,
    y1: 100,
    ys: 10,
    yl: 20,
    xname: 'time (hours)',
    yname: 'cost (pounds)',
  });
const shopA = (h) => 10 * h + 20;
const shopB = (h) => 15 * h;

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Interpreting graphs', { x: 960, y: 130, font: 'jost', size: 56 }).show(0, 0.4);
    const card = (x, lines, at) => {
      const c = s.group();
      s.box({ parent: c, x, y: 400, w: 480, h: 230, radius: 20, color: 'line', stroke: 2 });
      lines.forEach((t, i) =>
        s.text(t, {
          parent: c,
          x,
          y: 330 + i * 70,
          size: i ? 34 : 40,
          font: i ? 'inter' : 'jost',
        }),
      );
      c.show(at, 0.4);
    };
    card(680, ['Shop A', '20 pounds to start', '+ 10 pounds an hour'], s.said('Shop A charges'));
    card(
      1240,
      ['Shop B', 'no starting charge', '15 pounds an hour'],
      s.said('Shop B has no starting charge'),
    );
    s.text('Bassel: “no starting charge is always cheaper!”', {
      x: 960,
      y: 620,
      size: 36,
      color: 'muted',
    }).show(s.said('Bassel is completely sure'));
    s.text('?', { x: 960, y: 720, font: 'jost', size: 84, color: 'brassDeep' }).pop(
      s.said('one graph will tell you'),
    );
  },

  // Scene 2: A graph with several parts.
  (s) => {
    const g = rideGrid(s);
    const start = s.said('a graph with several parts');
    plot(s, g, RIDE).draw(start, 1.6);
    s.text('time', { x: 580, y: 746, size: 28 }).show(s.said('Time goes across'));
    s.text('distance from home (km)', { x: 220, y: 210, size: 28, anchor: 'left' }).show(
      s.said('her distance from home goes up'),
    );
    const away = s.said('rides four kilometres in twenty minutes');
    plot(s, g, RIDE.slice(0, 2), { color: 'brassDeep', width: 8 }).draw(away, 0.8);
    label(s, 'up: moving away, 4 km in 20 min', 1000, 290).show(away);
    const flat = s.said('Then the line is flat');
    plot(s, g, RIDE.slice(1, 3), { color: 'brassDeep', width: 8 }).draw(flat, 0.8);
    label(s, 'flat: stopped', 1000, 400).show(flat);
    label(s, '40 min', 1250, 400, { color: 'muted' }).show(s.said('forty minutes'));
    const down = s.said('The last part goes down');
    plot(s, g, RIDE.slice(2), { color: 'brassDeep', width: 8 }).draw(down, 0.8);
    label(s, 'down: coming back', 1000, 510).show(down);
    label(s, 'home at 15:30', 1400, 510, { color: 'muted' }).show(s.said('fifteen thirty'));
    label(s, 'down ≠ downhill', 1000, 620, { color: 'danger' }).show(s.said('not riding downhill'));
  },

  // Scene 3: Speed is the gradient. 4 km in 20 min = 12 km/h; back 4 km in 30 min = 8 km/h;
  // Bassel 4 km in 15 min = 16 km/h, meeting Rahma where she is stopped, at (25, 4) = 14:25.
  (s) => {
    const g = rideGrid(s);
    s.text('time', { x: 580, y: 746, size: 28 }).show(0, 0.4);
    plot(s, g, RIDE).show(0, 0.4);
    s.text('distance from home (km)', { x: 220, y: 210, size: 28, anchor: 'left' }).show(0, 0.4);
    s.math('\\text{speed} = \\text{gradient} = \\text{distance} \\div \\text{time}', {
      x: 1000,
      y: 280,
      size: 36,
      anchor: 'left',
    }).show(s.said('the gradient is the speed'));
    const out = s.math(['4 \\text{ km in } \\tfrac{1}{3} \\text{ hour}', '= 12 \\text{ km/h}'], {
      x: 1000,
      y: 360,
      size: 36,
      anchor: 'left',
    });
    out.part(0).show(s.said('a third of an hour'));
    out.part(1).show(s.said('is twelve kilometres per hour'));
    const back = s.math(
      ['\\text{back: } 4 \\text{ km in } \\tfrac{1}{2} \\text{ hour}', '= 8 \\text{ km/h}'],
      {
        x: 1000,
        y: 440,
        size: 36,
        anchor: 'left',
      },
    );
    back.part(0).show(s.said('four kilometres in half an hour'));
    back.part(1).show(s.said('is eight kilometres per hour'));
    plot(
      s,
      g,
      [
        [10, 0],
        [25, 4],
      ],
      { color: 'brassDeep', width: 6 },
    ).draw(s.said('Bassel leaves ten minutes'), 1);
    label(s, 'Bassel: 16 km/h', 1000, 520, { color: 'brassDeep' }).show(
      s.said('sixteen kilometres per hour'),
    );
    const claim = label(s, 'higher = faster?', 1000, 600, { color: 'muted' });
    claim.show(s.said('Her line is higher'));
    strike(s, claim, s.said('Wrong again'));
    label(s, 'steeper = faster', 1340, 600, { color: 'success' }).show(
      s.said('faster means steeper'),
    );
    pt(s, g, 25, 4, { color: 'success' }).pop(s.said('Where the lines cross'));
    label(s, 'Bassel catches up at 14:25', 1000, 680, { color: 'success' }).show(
      s.said('fourteen twenty-five'),
    );
  },

  // Scene 4: The fixed charge and the rate, shop A: C = 10h + 20.
  (s) => {
    const g = costGrid(s);
    plot(
      s,
      g,
      [
        [0, shopA(0)],
        [6, shopA(6)],
      ],
      { color: 'brassDeep' },
    ).draw(s.said('the cost graph for shop A'), 1);
    const fixed = s.said('already twenty pounds');
    pt(s, g, 0, 20, { color: 'brassDeep' }).pop(fixed);
    label(s, 'fixed charge = 20 pounds', 1080, 300).show(fixed);
    label(s, '= y-intercept', 1080, 360, { color: 'muted' }).show(
      s.said('which is the y-intercept'),
    );
    const step = s.said('Each extra hour adds ten pounds');
    s.line(g(2, 40)[0], g(2, 40)[1], g(3, 40)[0], g(3, 40)[1], { color: 'ink', width: 3 }).draw(
      step,
      0.4,
    );
    s.line(g(3, 40)[0], g(3, 40)[1], g(3, 50)[0], g(3, 50)[1], { color: 'ink', width: 3 }).draw(
      step + 0.4,
      0.3,
    );
    s.text('+10', { x: g(3, 45)[0] + 46, y: g(3, 45)[1] + 4, size: 30 }).show(step + 0.6);
    label(s, 'gradient = 10 pounds per hour', 1080, 450).show(
      s.said('the gradient is ten pounds per hour'),
    );
    s.math('C = 10h + 20', { x: 1080, y: 540, size: 44, anchor: 'left' }).show(
      s.said('The rule is'),
    );
    s.math('y = mx + c', { x: 1480, y: 540, size: 36, anchor: 'left', color: 'muted' }).show(
      s.said('y equals m x plus c'),
    );
    const up = s.said('go up from three');
    s.dashed(g(3, 0)[0], g(3, 0)[1], g(3, 50)[0], g(3, 50)[1] + 12, up, 0.6, { color: 'skyDeep' });
    s.dashed(g(3, 50)[0] - 12, g(3, 50)[1], g(0, 50)[0], g(0, 50)[1], up + 0.7, 0.6, {
      color: 'skyDeep',
    });
    label(s, '3 hours: 50 pounds', 1080, 630, { color: 'success' }).show(
      s.said('which gives fifty pounds'),
    );
  },

  // Scene 5: Where two lines cross. 10h + 20 = 15h at h = 4, C = 60; at 5 hours 70 and 75.
  (s) => {
    const g = costGrid(s);
    plot(
      s,
      g,
      [
        [0, shopA(0)],
        [6, shopA(6)],
      ],
      { color: 'brassDeep' },
    ).show(0, 0.4);
    s.text('A', { x: g(6, 80)[0] + 30, y: g(6, 80)[1] + 14, size: 32, color: 'brassDeep' }).show(
      0,
      0.4,
    );
    const addB = s.said('Now add shop B');
    plot(s, g, [
      [0, 0],
      [6, shopB(6)],
    ]).draw(addB, 1);
    s.text('B', { x: g(6, 90)[0] + 30, y: g(6, 90)[1] - 10, size: 32, color: 'skyDeep' }).show(
      addB + 1,
    );
    const cross = s.said('The lines cross');
    pt(s, g, 4, 60, { color: 'success' }).pop(cross);
    s.dashed(g(4, 60)[0], g(4, 60)[1] + 14, g(4, 0)[0], g(4, 0)[1], cross + 0.3, 0.6, {
      color: 'success',
    });
    s.dashed(g(4, 60)[0] - 14, g(4, 60)[1], g(0, 60)[0], g(0, 60)[1], cross + 0.6, 0.6, {
      color: 'success',
    });
    label(s, 'same cost: 4 hours, 60 pounds', 1080, 300, { color: 'success' }).show(
      s.said('both shops cost the same'),
    );
    s.math('20 + 4 \\times 10 = 60', { x: 1080, y: 380, size: 36, anchor: 'left' }).show(
      s.said('Check it with the rules'),
    );
    s.math('4 \\times 15 = 60', { x: 1480, y: 380, size: 36, anchor: 'left' }).show(
      s.said('four fifteens are sixty'),
    );
    label(s, 'under 4 hours: B is cheaper', 1080, 470).show(s.said('B is cheaper'));
    label(s, 'over 4 hours: A is cheaper', 1080, 550).show(s.said('A is cheaper'));
    const five = s.said('seventy-five at B');
    pt(s, g, 5, 70, { color: 'brassDeep', r: 9 }).pop(five - 1);
    pt(s, g, 5, 75, { color: 'skyDeep', r: 9 }).pop(five);
    label(s, '5 hours: A 70, B 75', 1080, 630).show(five);
    label(s, 'Bassel: half right', 1080, 710, { color: 'muted' }).show(s.said('only half right'));
  },

  // Scene 6: A rate that goes down. w = 600 − 50t: 400 left after 4 hours, empty after 12.
  (s) => {
    const g = grid(s, {
      L: 240,
      T: 250,
      w: 720,
      h: 420,
      x0: 0,
      x1: 12,
      xs: 1,
      xl: 2,
      y0: 0,
      y1: 700,
      ys: 100,
      xname: 'time (hours)',
      yname: 'water in the tank (litres)',
    });
    const w = (t) => 600 - 50 * t;
    pt(s, g, 0, 600).pop(s.said('holds six hundred litres'));
    const four = s.said('four hundred litres in four hours');
    plot(s, g, [
      [0, 600],
      [4, w(4)],
    ]).draw(four, 0.8);
    pt(s, g, 4, 400).pop(four + 0.8);
    const fall = s.said('The line falls two hundred');
    s.line(g(0, 600)[0], g(0, 600)[1], g(4, 600)[0], g(4, 600)[1], { color: 'ink', width: 3 }).draw(
      fall,
      0.4,
    );
    s.line(g(4, 600)[0], g(4, 600)[1], g(4, 400)[0], g(4, 400)[1] - 12, {
      color: 'ink',
      width: 3,
    }).draw(fall + 0.4, 0.4);
    s.text('4 hours', { x: g(2, 600)[0], y: g(2, 600)[1] - 30, size: 28 }).show(fall + 0.4);
    s.text('−200', { x: g(4, 500)[0] + 20, y: g(4, 500)[1], size: 28, anchor: 'left' }).show(
      fall + 0.8,
    );
    s.math('\\text{gradient} = -200 \\div 4 = -50', {
      x: 1080,
      y: 300,
      size: 36,
      anchor: 'left',
    }).show(s.said('the gradient is negative fifty'));
    label(s, 'falls 50 litres per hour', 1080, 380).show(s.said('fifty litres every hour'));
    s.math('w = 600 - 50t', { x: 1080, y: 470, size: 44, anchor: 'left' }).show(
      s.said('The equation is'),
    );
    const div = s.said('Six hundred divided by fifty is twelve');
    plot(
      s,
      g,
      [
        [4, w(4)],
        [12, w(12)],
      ],
      { dash: '14 12' },
    ).draw(div, 1);
    s.math('600 \\div 50 = 12', { x: 1080, y: 560, size: 36, anchor: 'left' }).show(div);
    const empty = s.said('empty after twelve hours');
    pt(s, g, 12, 0, { color: 'success' }).pop(empty);
    label(s, 'empty after 12 hours', 1080, 640, { color: 'success' }).show(empty);
  },

  // Scene 7: Speed-time graphs. Speed up 0 to 20 m/s in 20 s, steady 30 s, slow to 0 in 10 s.
  (s) => {
    const o = {
      L: 220,
      T: 250,
      w: 660,
      h: 400,
      x0: 0,
      x1: 60,
      xs: 10,
      y0: 0,
      y1: 25,
      ys: 5,
      xname: 'time (seconds)',
      yname: 'speed (m/s)',
    };
    const g = grid(s, o);
    s.text('speed-time graph', { x: 960, y: 150, font: 'jost', size: 44 }).show(
      s.said('This speed-time graph shows'),
    );
    const rise = s.said('rises steadily');
    plot(s, g, [
      [0, 0],
      [20, 20],
    ]).draw(rise, 0.8);
    label(s, 'speeding up steadily', 1040, 290).show(rise);
    const flat = s.said('Then the line is flat');
    plot(s, g, [
      [20, 20],
      [50, 20],
    ]).draw(flat, 0.8);
    const claim = label(s, 'Bassel: “stopped!”', 1040, 370, { color: 'muted' });
    claim.show(s.said('the train has stopped'));
    strike(s, claim, s.said('quite a trick'));
    label(s, 'flat: steady speed, 20 m/s', 1040, 450, { color: 'success' }).show(
      s.said('flat here means a steady speed'),
    );
    const slow = s.said('slows down to a stop');
    plot(s, g, [
      [50, 20],
      [60, 0],
    ]).draw(slow, 0.6);
    label(s, 'slowing down to a stop', 1040, 530).show(slow);
    s.ringAround(o.yItem, { pad: 10 }).draw(s.said('read the labels'), 0.5);
    label(s, 'read the axis labels first', 1040, 630, { color: 'brassDeep', font: 'jost' }).show(
      s.said('read the labels'),
    );
  },

  // Scene 8: Summary and your turn. Shop C 30 + 5h = 15h at h = 3: 45 pounds each.
  (s) => {
    s.text('Summary', { x: 960, y: 150, font: 'jost', size: 52 }).show(0, 0.3);
    const list = s.group();
    [
      ['distance-time graph: gradient = speed', 'on a distance-time graph the gradient'],
      ['cost graph: y-intercept = fixed charge, gradient = cost per hour', 'on a cost graph'],
      ['two lines cross: the two amounts are equal', 'Where two lines cross'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      s.dot(300, 250 + i * 80, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 330, y: 250 + i * 80, anchor: 'left', size: 34 }).show(at, 0.3);
    });
    const turn = s.said('Here is your turn');
    const card = s.group();
    s.box({ parent: card, x: 960, y: 540, w: 1300, h: 150, radius: 28, color: 'line', stroke: 2 });
    s.text('Your turn: shop C charges 30 pounds to start and 5 pounds an hour.', {
      parent: card,
      x: 960,
      y: 510,
      size: 34,
    });
    s.text('After how many hours do shops C and B cost the same?', {
      parent: card,
      x: 960,
      y: 570,
      size: 34,
    });
    card.show(turn, 0.4);
    s.compassArc(1660, 540, 30, s.said('Pause the video'), 0.6);
    s.math('30 + 5h = 15h', { x: 700, y: 680, size: 44 }).show(s.said('B costs ten pounds more'));
    s.math('30 = 10h', { x: 1100, y: 680, size: 44 }).show(s.said('makes up the thirty pounds'));
    s.math('h = 3', { x: 700, y: 750, size: 44, color: 'success' }).show(s.said('in three hours'));
    s.text('45 pounds each', { x: 1100, y: 750, size: 40, color: 'success', font: 'jost' }).show(
      s.said('forty-five pounds'),
    );
  },
]);
