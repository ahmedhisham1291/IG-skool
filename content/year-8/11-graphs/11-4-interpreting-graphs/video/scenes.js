/* Scenes for "Interpreting graphs" (Year 8, lesson 11.4). One function per scene of script.md;
 * a step that goes with words takes its time from them (s.said), so it appears when the voice says
 * them. Every graph is drawn through its grid's own mapping from coordinates: the corners of each
 * journey, each crossing point and each reading are placed from their numbers, and each curve is
 * worked out from its rule. The containers of scene 5 are drawn to scale and hold the same volume.
 * Rendered by tooling/lesson-video. */
/* global lessonVideo */

const neg = (n) => String(n).replace('-', '−');
// A grid shown from 0 s: x0..x1 across in steps of xs (numbers every xl), y0..y1 up in steps of
// ys (numbers every yl), drawn in the box from (L, T), w by h pixels. Returns g(x, y).
const grid = (s, o) => {
  const { L, T, w, h, x0, x1, xs, y0, y1, ys } = o;
  const xl = o.xl ?? xs;
  const yl = o.yl ?? ys;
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
    if (Math.abs(Math.round((x - x0) / xl) * xl - (x - x0)) < 1e-9 && !(o.skipX0 && i === 0))
      s.text(neg(x), {
        parent: all,
        x: g(x, y0)[0],
        y: g(x, y0)[1] + 34,
        size: o.num ?? 28,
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
        size: o.num ?? 28,
        color: 'muted',
        anchor: 'right',
      });
  }
  if (o.xname) o.xItem = s.text(o.xname, { x: L + w / 2, y: T + h + 76, size: 28 });
  if (o.yname) o.yItem = s.text(o.yname, { x: L, y: T - 36, size: 28, anchor: 'left' });
  all.show(0, 0.4);
  return g;
};
// A broken line through the points, each placed by g.
const pathOf = (g, pts) =>
  pts.map((p, i) => `${i ? 'L' : 'M'} ${g(...p)[0]} ${g(...p)[1]}`).join(' ');
const plot = (s, g, pts, o = {}) =>
  s.path(pathOf(g, pts), { color: 'skyDeep', width: 6, layer: 'under', ...o });
// A curve y = f(x) from a to b, sampled finely through g.
const curve = (s, g, f, a, b, o = {}) => {
  const pts = [];
  for (let i = 0; i <= 120; i++) pts.push([a + ((b - a) * i) / 120, f(a + ((b - a) * i) / 120)]);
  return plot(s, g, pts, o);
};
const pt = (s, g, x, y, o = {}) => s.dot(g(x, y)[0], g(x, y)[1], { r: 11, ...o });
const JOURNEY = [
  [0, 0],
  [20, 6],
  [35, 6],
  [60, 0],
];

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Interpreting graphs', { x: 960, y: 130, font: 'jost', size: 56 }).show(0, 0.4);
    const o = { L: 560, T: 240, w: 720, h: 420, x0: 0, x1: 60, xs: 5, xl: 10, y0: 0, y1: 7, ys: 1 };
    o.xname = 'time (minutes)';
    o.yname = 'distance from home (km)';
    const g = grid(s, o);
    o.xItem.show(s.said('Time goes across'));
    o.yItem.show(s.said('distance from home goes up'));
    plot(s, g, JOURNEY).draw(s.said('His phone draws'), 2);
    pt(s, g, 10, 3, { color: 'brassDeep' }).pop(s.said('when he moved'));
    pt(s, g, 27.5, 6, { color: 'brassDeep' }).pop(s.said('when he stopped'));
    pt(s, g, 47.5, 3, { color: 'brassDeep' }).pop(s.said('when he turned round'));
  },

  // Scene 2: Reading a journey. Speeds: 6 km in 20 min is 18 km/h; 6 km in 25 min is 14.4 km/h.
  (s) => {
    const g = grid(s, {
      L: 220,
      T: 250,
      w: 600,
      h: 420,
      x0: 0,
      x1: 60,
      xs: 5,
      xl: 10,
      y0: 0,
      y1: 7,
      ys: 1,
      xname: 'time (minutes)',
      yname: 'distance from home (km)',
    });
    plot(s, g, JOURNEY).show(0, 0.4);
    JOURNEY.forEach((p) => pt(s, g, ...p).show(0, 0.4));
    const away = s.said('moving away');
    plot(s, g, JOURNEY.slice(0, 2), { color: 'brassDeep', width: 8 }).draw(away, 1);
    s.text('up: moving away', { x: 940, y: 280, size: 36, anchor: 'left' }).show(away);
    s.text('6 km in 20 min', { x: 1340, y: 280, size: 32, anchor: 'left', color: 'muted' }).show(
      s.said('six kilometres in twenty minutes'),
    );
    const flat = s.said('Then the line is flat');
    plot(s, g, JOURNEY.slice(1, 3), { color: 'brassDeep', width: 8 }).draw(flat, 0.8);
    s.text('flat: stopped', { x: 940, y: 360, size: 36, anchor: 'left' }).show(flat);
    s.text('15 min', { x: 1180, y: 360, size: 32, anchor: 'left', color: 'muted' }).show(
      s.said('for fifteen minutes'),
    );
    const down = s.said('The last part goes down');
    plot(s, g, JOURNEY.slice(2), { color: 'brassDeep', width: 8 }).draw(down, 1);
    s.text('down: coming back', { x: 940, y: 440, size: 36, anchor: 'left' }).show(down);
    s.math('\\text{speed} = \\dfrac{\\text{distance}}{\\text{time}}', {
      x: 940,
      y: 540,
      size: 40,
      anchor: 'left',
    }).show(s.said('Speed is distance divided by time'));
    s.math('20 \\text{ min} = \\tfrac{1}{3} \\text{ hour}', {
      x: 940,
      y: 630,
      size: 40,
      anchor: 'left',
    }).show(s.said('one third of an hour'));
    s.math('6 \\div \\tfrac{1}{3} = 18 \\text{ km/h}', {
      x: 940,
      y: 700,
      size: 40,
      anchor: 'left',
      color: 'success',
    }).show(s.said('is eighteen kilometres per hour'));
    s.math('\\text{back: } 6 \\div 25 \\times 60 = 14.4 \\text{ km/h}', {
      x: 940,
      y: 770,
      size: 36,
      anchor: 'left',
    }).show(s.said('Coming back takes'));
  },

  // Scene 3: Two journeys. Hana: d = t / 12; Youssef: d = (t - 10) / 4; they meet at (15, 1.25).
  (s) => {
    const g = grid(s, {
      L: 220,
      T: 250,
      w: 640,
      h: 420,
      x0: 0,
      x1: 40,
      xs: 5,
      y0: 0,
      y1: 3.5,
      ys: 0.5,
      xname: 'time (minutes)',
      yname: 'distance from school (km)',
    });
    const hana = s.said('Hana walks');
    plot(
      s,
      g,
      [
        [0, 0],
        [36, 3],
      ],
      { color: 'brassDeep' },
    ).draw(hana, 1.5);
    s.text('Hana: 3 km in 36 min = 5 km/h', {
      x: 960,
      y: 300,
      size: 34,
      anchor: 'left',
      color: 'brassDeep',
    }).show(s.said('which is five kilometres per hour'));
    const you = s.said('Youssef leaves');
    plot(s, g, [
      [10, 0],
      [22, 3],
    ]).draw(you, 1.2);
    s.text('Youssef: 3 km in 12 min = 15 km/h', {
      x: 960,
      y: 380,
      size: 34,
      anchor: 'left',
      color: 'skyDeep',
    }).show(s.said('which is fifteen kilometres per hour'));
    const cross = s.said('Where the lines cross');
    pt(s, g, 15, 1.25, { r: 13 }).pop(cross);
    s.dashed(g(15, 1.25)[0], g(15, 1.25)[1] + 16, g(15, 0)[0], g(15, 0)[1], cross, 0.8, {
      color: 'muted',
    });
    const at = s.said('at fifteen minutes');
    s.text('(15, 1.25)', {
      x: g(15, 1.25)[0] - 24,
      y: g(15, 1.25)[1] - 36,
      size: 30,
      anchor: 'right',
    }).show(at);
    s.text('passes at 15 min, 1.25 km', { x: 960, y: 500, size: 34, anchor: 'left' }).show(at);
    s.text('36 − 22 = 14 min earlier', {
      x: 960,
      y: 600,
      size: 34,
      anchor: 'left',
      color: 'success',
    }).show(s.said('fourteen minutes before'));
  },

  // Scene 4: Conversion graphs. The line is F = 1.8 C + 32: (25, 77), (60, 140), (0, 32).
  (s) => {
    const F = (c) => 1.8 * c + 32;
    const g = grid(s, {
      L: 260,
      T: 230,
      w: 600,
      h: 440,
      x0: 0,
      x1: 100,
      xs: 10,
      xl: 20,
      y0: 0,
      y1: 220,
      ys: 20,
      yl: 40,
      xname: 'temperature (°C)',
      yname: 'temperature (°F)',
    });
    plot(s, g, [
      [0, F(0)],
      [100, F(100)],
    ]).show(0, 0.4);
    const up = s.said('go up to the line');
    s.dashed(g(25, 0)[0], g(25, 0)[1], g(25, F(25))[0], g(25, F(25))[1], up, 0.6);
    s.dashed(g(25, F(25))[0], g(25, F(25))[1], g(0, F(25))[0], g(0, F(25))[1], up + 0.7, 0.6);
    s.text('25 °C → 77 °F', { x: 1000, y: 300, size: 36, anchor: 'left', color: 'brassDeep' }).show(
      s.said('That is seventy'),
    );
    const across = s.said('goes across');
    s.dashed(g(0, 140)[0], g(0, 140)[1], g(60, 140)[0], g(60, 140)[1], across, 0.7, {
      color: 'success',
    });
    s.dashed(g(60, 140)[0], g(60, 140)[1], g(60, 0)[0], g(60, 0)[1], across + 0.8, 0.7, {
      color: 'success',
    });
    s.text('140 °F → 60 °C', { x: 1000, y: 380, size: 36, anchor: 'left', color: 'success' }).show(
      s.said('to sixty degrees Celsius'),
    );
    pt(s, g, 0, 32, { color: 'brassDeep', r: 13 }).pop(s.said('Look where the line starts'));
    s.text('0 °C = 32 °F: not (0, 0)', {
      x: 1000,
      y: 480,
      size: 36,
      anchor: 'left',
      color: 'danger',
    }).show(s.said('is thirty-two degrees Fahrenheit'));
    s.text('1 kg ≈ 2.2 lb', { x: 1000, y: 580, size: 36, anchor: 'left' }).show(
      s.said('about two point two'),
    );
    s.text('approximate', { x: 1000, y: 650, size: 36, anchor: 'left', color: 'brassDeep' }).show(
      s.said('so say about'),
    );
  },

  // Scene 5: Containers filling. Each holds 10 pi cubic units and fills in 10 s from a tap of
  // pi a second. Cylinder: radius root 2.5, height 4. Wide then narrow: radius 2 for 2 units, then
  // radius 1 for 2 units. Cone, point down: radius k h with k squared = 30 / 64, height 4.
  (s) => {
    s.text('Same tap, same volume', { x: 960, y: 150, font: 'jost', size: 48 }).show(0, 0.4);
    const rc = Math.sqrt(2.5);
    const k = Math.sqrt(30 / 64);
    const depth = {
      cyl: (t) => (Math.PI * t) / (Math.PI * rc * rc),
      two: (t) => (t <= 8 ? t / 4 : 2 + (t - 8)),
      cone: (t) => Math.cbrt((3 * t) / (k * k)),
    };
    const wall = {
      cyl: [
        [-rc, 4],
        [-rc, 0],
        [rc, 0],
        [rc, 4],
      ],
      two: [
        [-1, 4],
        [-1, 2],
        [-2, 2],
        [-2, 0],
        [2, 0],
        [2, 2],
        [1, 2],
        [1, 4],
      ],
      cone: [
        [-4 * k, 4],
        [0, 0],
        [4 * k, 4],
      ],
    };
    const cols = [
      { key: 'cyl', cx: 600, note: 'straight', cue: 'In the cylinder' },
      {
        key: 'two',
        cx: 940,
        note: 'two straight parts',
        cue: 'So the graph has two straight parts',
      },
      { key: 'cone', cx: 1260, note: 'a curve', cue: 'That gives a curve' },
    ];
    for (const c of cols) {
      const d = wall[c.key]
        .map(([r, h], i) => `${i ? 'L' : 'M'} ${c.cx + r * 40} ${420 - h * 40}`)
        .join(' ');
      s.path(d, { fill: 'tile', width: 4 }).show(0, 0.4);
      const g = grid(s, {
        L: c.cx - 110,
        T: 500,
        w: 220,
        h: 200,
        x0: 0,
        x1: 10,
        xs: 2,
        xl: 10,
        y0: 0,
        y1: 4,
        ys: 1,
        yl: 4,
      });
      const t = s.said(c.cue);
      curve(s, g, depth[c.key], 0, 10).draw(t, 1.5);
      s.text(c.note, { x: c.cx, y: 790, size: 32, color: 'skyDeep' }).show(t);
    }
    s.text('depth (up) against time (across)', { x: 960, y: 220, size: 30, color: 'muted' }).show(
      0,
      0.4,
    );
    s.text('narrow is steep, wide is gentle', { x: 960, y: 860, size: 36, color: 'success' }).show(
      s.said('Narrow means steep'),
    );
  },

  // Scene 6: A graph from a story. Corners (0, 0), (20, 1.5), (30, 1.5), (45, 7.5).
  (s) => {
    const g = grid(s, {
      L: 220,
      T: 250,
      w: 600,
      h: 400,
      x0: 0,
      x1: 50,
      xs: 5,
      xl: 10,
      y0: 0,
      y1: 8,
      ys: 1,
      xname: 'time (minutes)',
      yname: 'distance from home (km)',
    });
    pt(s, g, 0, 0).show(0, 0.4);
    const walk = s.said('That gives the point twenty');
    plot(s, g, [
      [0, 0],
      [20, 1.5],
    ]).draw(walk, 0.8);
    pt(s, g, 20, 1.5).pop(walk + 0.8);
    s.text('walk: (20, 1.5)', { x: 960, y: 300, size: 36, anchor: 'left' }).show(walk);
    const wait = s.said('so the next point');
    plot(s, g, [
      [20, 1.5],
      [30, 1.5],
    ]).draw(wait, 0.6);
    pt(s, g, 30, 1.5).pop(wait + 0.6);
    s.text('wait: (30, 1.5)', { x: 960, y: 380, size: 36, anchor: 'left' }).show(wait);
    const bus = s.said('That gives forty-five');
    plot(s, g, [
      [30, 1.5],
      [45, 7.5],
    ]).draw(bus, 0.8);
    pt(s, g, 45, 7.5).pop(bus + 0.8);
    s.text('bus: (45, 7.5)', { x: 960, y: 460, size: 36, anchor: 'left' }).show(bus);
    const grad = s.said('The gradient of the bus part');
    s.line(g(30, 1.5)[0], g(30, 1.5)[1], g(45, 1.5)[0], g(45, 1.5)[1], {
      color: 'skyDeep',
      width: 4,
      dash: '12 10',
    }).draw(grad, 0.6);
    s.line(g(45, 1.5)[0], g(45, 1.5)[1], g(45, 7.5)[0], g(45, 7.5)[1], {
      color: 'brassDeep',
      width: 4,
      dash: '12 10',
    }).draw(grad + 0.6, 0.6);
    s.text('15 min', {
      x: g(37.5, 1.5)[0],
      y: g(37.5, 1.5)[1] + 34,
      size: 28,
      color: 'skyDeep',
    }).show(grad);
    s.text('6 km', {
      x: g(45, 4.5)[0] + 20,
      y: g(45, 4.5)[1],
      size: 28,
      color: 'brassDeep',
      anchor: 'left',
    }).show(grad + 0.6);
    s.math('6 \\div 15 \\times 60 = 24 \\text{ km/h}', {
      x: 960,
      y: 570,
      size: 42,
      anchor: 'left',
      color: 'success',
    }).show(s.said('is twenty-four kilometres per hour'));
    s.text('rate = up units per across unit', { x: 960, y: 660, size: 34, anchor: 'left' }).show(
      s.said('units up, per the units across'),
    );
  },

  // Scene 7: The cooling curve T = 20 + 70 x 2^(-t/10), and the same prices on two axes.
  (s) => {
    const T = (t) => 20 + 70 * Math.pow(2, -t / 10);
    const g = grid(s, {
      L: 200,
      T: 260,
      w: 400,
      h: 400,
      x0: 0,
      x1: 40,
      xs: 5,
      xl: 10,
      y0: 0,
      y1: 100,
      ys: 10,
      yl: 20,
      xname: 'time (minutes)',
      yname: 'temperature (°C)',
    });
    s.line(g(0, 20)[0], g(0, 20)[1], g(40, 20)[0], g(40, 20)[1], {
      color: 'muted',
      width: 3,
      dash: '10 8',
      layer: 'under',
    }).show(0, 0.4);
    const tea = s.said('This cup of tea');
    curve(s, g, T, 0, 40).draw(tea, 1.5);
    [0, 10, 20].forEach((t, i) => pt(s, g, t, T(t)).pop(tea + 0.5 * i));
    s.text('−35', {
      x: g(10, 72.5)[0] + 24,
      y: g(10, 72.5)[1],
      size: 30,
      color: 'brassDeep',
      anchor: 'left',
    }).show(s.said('thirty-five degrees'));
    s.text('−17.5', {
      x: g(20, 46.25)[0] + 24,
      y: g(20, 46.25)[1],
      size: 30,
      color: 'brassDeep',
      anchor: 'left',
    }).show(s.said('seventeen and a half'));
    const two = s.said('These two graphs');
    const prices = [40, 41, 42, 44];
    const box = (L, y0, y1, ys) =>
      grid(s, {
        L,
        T: 300,
        w: 240,
        h: 320,
        x0: 0,
        x1: 4,
        xs: 1,
        y0,
        y1,
        ys,
        skipX0: true,
        xname: 'month',
        yname: 'price (pounds)',
      });
    const gA = box(800, 0, 50, 10);
    const gB = box(1140, 40, 45, 1);
    [gA, gB].forEach((gg) => {
      plot(
        s,
        gg,
        prices.map((p, i) => [i + 1, p]),
      ).draw(two, 1);
      prices.forEach((p, i) => pt(s, gg, i + 1, p, { r: 9 }).pop(two + 0.3 * i));
    });
    s.text('a small rise', { x: 920, y: 750, size: 32, color: 'success' }).show(
      s.said('looks huge'),
    );
    s.text('looks huge', { x: 1260, y: 750, size: 32, color: 'danger' }).show(s.said('looks huge'));
    s.text('steeper = faster, not higher', {
      x: 960,
      y: 830,
      size: 38,
      font: 'jost',
    }).show(s.said('the steeper line'));
  },

  // Scene 8: Summary
  (s) => {
    s.text('Summary', { x: 960, y: 150, font: 'jost', size: 52 }).show(0, 0.3);
    [
      ['up is moving away', 'Up: moving away. Flat: stopped. Down: coming back.'],
      ['The steeper the line', 'Steeper means faster. Speed = distance ÷ time.'],
      ['Read conversion graphs', 'Conversion graphs: up and across. Rounded factor: "about".'],
      ['Narrow containers fill', 'Narrow containers fill steeply, wide ones gently.'],
      ['A gradient is a rate', 'A gradient is a rate: km per hour, pounds per item.'],
      ['always check the axes', 'Check where the axes start before you believe a graph.'],
    ].forEach(([words, t], i) =>
      s.text(t, { x: 400, y: 270 + i * 85, anchor: 'left', size: 38 }).show(s.said(words)),
    );
    s.compassArc(960, 800, 40, s.said('before you believe a graph') + 1, 0.8);
  },
]);
