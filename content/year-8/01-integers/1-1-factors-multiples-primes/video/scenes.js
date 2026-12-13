/* Scenes for "Factors, multiples and primes" (Year 8, lesson 1.1). One function per scene of
 * script.md; cue times are the script's seconds. Rendered by tooling/lesson-video. */
/* global lessonVideo */

// The microbus timelines of scenes 1 and 6: 0 minutes at x = 240, 72 minutes at x = 1680.
const X0 = 240;
const PX_PER_MIN = 20;
const LINES = [
  { y: 420, every: 12, color: 'ink', label: 'Microbus A: every 12 minutes' },
  { y: 660, every: 18, color: 'skyDeep', label: 'Microbus B: every 18 minutes' },
];

function timelines(s, withTicks) {
  return LINES.map((l) => {
    const g = s.group();
    s.line(X0, l.y, 1680, l.y, { parent: g, color: 'line', width: 2, layer: 'under' });
    s.text(l.label, { parent: g, x: X0, y: l.y - 50, anchor: 'left', size: 32, color: l.color });
    if (withTicks) {
      for (let m = 0; m <= 72; m += l.every) {
        s.dot(X0 + m * PX_PER_MIN, l.y, { parent: g, color: l.color, r: 7 });
        s.text(String(m), {
          parent: g,
          x: X0 + m * PX_PER_MIN,
          y: l.y + 40,
          font: 'jost',
          size: 26,
          color: 'muted',
        });
      }
    }
    return g;
  });
}

// A bus that hops along its line, leaving a dot at each stop it leaves.
function bus(s, l, t0, hops, gap, dots) {
  const b = s.box({ x: X0, y: l.y - 24, w: 64, h: 36, radius: 10, stroke: 0, fill: l.color });
  const step = l.every * PX_PER_MIN;
  for (let i = 0; i < hops; i++) {
    const t = t0 + i * gap;
    if (dots) s.dot(X0 + i * step, l.y, { color: l.color, r: 7 }).show(t, 0.18);
    b.dx.add(t, (i + 1) * step, 0.3, 'inOut');
    b.dy.add(t, -40, 0.15, 'out');
    b.dy.add(t + 0.15, 0, 0.15, 'inOut');
  }
  return b;
}

const ring = (s, x, y, t, o = {}) =>
  s.circle(x, y, o.r || 44, { color: 'skyDeep', width: 3, ...o }).draw(t, 0.3);
const num = (s, v, x, y, t, o = {}) =>
  s.text(String(v), { x, y, font: 'jost', size: 56, ...o }).show(t);
const tick = (s, x, y, t, o = {}) =>
  s
    .path(`M ${x - 14} ${y} L ${x - 4} ${y + 11} L ${x + 16} ${y - 13}`, {
      color: 'success',
      width: 4,
      ...o,
    })
    .draw(t, 0.3);

lessonVideo([
  // Scene 1: Hook
  (s) => {
    const title = s.group();
    s.text('Factors, multiples and primes', {
      parent: title,
      x: 960,
      y: 480,
      font: 'jost',
      size: 72,
    }).show(0);
    s.line(700, 548, 1220, 548, { parent: title, color: 'brass', width: 3 }).draw(0.3, 0.6, 'out');
    title.hide(3.5, 0.4);
    timelines(s, false).forEach((g) => g.show(4, 0.4));
    s.text('07:00', { x: 960, y: 900, font: 'jost', size: 48 }).show(8);
    LINES.forEach((l, i) => bus(s, l, 11, i === 0 ? 3 : 2, i === 0 ? 1 : 1.5, true).show(8));
    s.text('?', { x: 1500, y: 560, font: 'jost', size: 120, color: 'brassDeep' }).show(17, 0.4);
  },

  // Scene 2: Factors, multiples and primes
  (s) => {
    const head = (t, y, at) =>
      s.text(t, { x: 160, y, anchor: 'left', font: 'jost', size: 56 }).show(at);
    const xs = (n) => Array.from({ length: n }, (_, i) => 190 + i * 140);
    head('Factor', 140, 0);
    [1, 2, 3, 4, 6, 12].forEach((v, i) => num(s, v, xs(6)[i], 230, 1 + i * 0.4, { size: 48 }));
    head('Multiple', 380, 7);
    [12, 24, 36, 48].forEach((v, i) => num(s, v, xs(5)[i], 470, 7.6 + i * 0.4, { size: 48 }));
    s.text('…', { x: xs(5)[4], y: 470, font: 'jost', size: 48, color: 'muted' }).show(9.2);
    head('Prime', 620, 13);
    [2, 3, 5, 7, 11].forEach((v, i) => {
      num(s, v, xs(5)[i], 710, 13.6 + i * 0.6, { size: 48 });
      ring(s, xs(5)[i], 712, 13.8 + i * 0.6);
    });
    num(s, 1, 1300, 710, 20, { size: 64 });
    s.text('one factor: not prime', { x: 1300, y: 790, size: 28, color: 'danger' }).show(20.4);
    s.text('12 is composite: more than two factors', { x: 1300, y: 470, size: 28 }).show(26);
  },

  // Scene 3: Building a number from primes (factor tree)
  (s) => {
    const node = (v, x, y, t, prime) => {
      num(s, v, x, y, t + 0.25);
      if (prime) ring(s, x, y + 2, t + 0.5);
    };
    const edge = (x1, y1, x2, y2, t, o = {}) => {
      const a = Math.atan2(y2 - y1, x2 - x1);
      const r = o.gap ?? 46;
      s.line(
        x1 + r * Math.cos(a),
        y1 + r * Math.sin(a),
        x2 - r * Math.cos(a),
        y2 - r * Math.sin(a),
        { width: o.width ?? 3, ...o },
      ).draw(t, 0.3);
    };
    num(s, 72, 960, 160, 0, { size: 72 });
    edge(960, 160, 760, 330, 5);
    edge(960, 160, 1160, 330, 5);
    node(8, 760, 330, 5);
    node(9, 1160, 330, 5);
    edge(760, 330, 640, 500, 9);
    edge(760, 330, 880, 500, 9);
    node(2, 640, 500, 9, true);
    node(4, 880, 500, 9);
    edge(880, 500, 800, 670, 14);
    edge(880, 500, 960, 670, 14);
    node(2, 800, 670, 14, true);
    node(2, 960, 670, 14, true);
    edge(1160, 330, 1080, 500, 17);
    edge(1160, 330, 1240, 500, 17);
    node(3, 1080, 500, 17, true);
    node(3, 1240, 500, 17, true);
    const long = s
      .math('72 = 2 \\times 2 \\times 2 \\times 3 \\times 3', { x: 960, y: 840, size: 56 })
      .show(22);
    long.move(27, { scale: 0.85 }, 0.4).hide(27, 0.4);
    const short = s.math('72 = 2^3 \\times 3^2', { x: 960, y: 840, size: 64 }).show(27.3, 0.4);
    s.underline(short, { gap: 10 }).draw(27.8, 0.6);

    const inset = s.group();
    s.rect(1500, 120, 340, 340, { parent: inset, color: 'line', width: 2, radius: 20 });
    const small = [
      [72, 1670, 160],
      [6, 1590, 240],
      [12, 1750, 240],
      [2, 1550, 320, 1],
      [3, 1630, 320, 1],
      [2, 1710, 320, 1],
      [6, 1790, 320],
      [2, 1750, 400, 1],
      [3, 1820, 400, 1],
    ];
    const links = [
      [0, 1],
      [0, 2],
      [1, 3],
      [1, 4],
      [2, 5],
      [2, 6],
      [6, 7],
      [6, 8],
    ];
    links.forEach(([a, b]) => {
      const [, x1, y1] = small[a];
      const [, x2, y2] = small[b];
      const ang = Math.atan2(y2 - y1, x2 - x1);
      s.line(
        x1 + 22 * Math.cos(ang),
        y1 + 22 * Math.sin(ang),
        x2 - 22 * Math.cos(ang),
        y2 - 22 * Math.sin(ang),
        { parent: inset, width: 1.5 },
      );
    });
    small.forEach(([v, x, y, p]) => {
      s.text(String(v), { parent: inset, x, y, font: 'jost', size: 28 });
      if (p) s.circle(x, y + 1, 19, { parent: inset, color: 'skyDeep', width: 2 });
    });
    inset.show(33, 0.5);
    tick(s, 1580, 500, 35);
    s.text('same primes', { x: 1690, y: 500, size: 28 }).show(35);
  },

  // Scene 4: Repeated division
  (s) => {
    s.line(760, 160, 760, 760, { width: 3 }).draw(0, 0.6);
    const ys = [200, 290, 380, 470, 560, 650, 740];
    const divisors = [2, 2, 3, 3, 3, 5];
    const values = [540, 270, 135, 45, 15, 5, 1];
    s.text('540', { x: 800, y: ys[0], anchor: 'left', font: 'jost', size: 56 }).show(0.3);
    const ds = divisors.map((d, i) => {
      const t = 5 + i * 3;
      const di = s
        .text(String(d), {
          x: 720,
          y: ys[i],
          anchor: 'right',
          font: 'jost',
          size: 56,
          color: 'skyDeep',
        })
        .show(t);
      s.line(780, ys[i] + 38, 1000, ys[i] + 38, { width: 2 }).draw(t + 0.6, 0.4);
      s.text(String(values[i + 1]), {
        x: 800,
        y: ys[i + 1],
        anchor: 'left',
        font: 'jost',
        size: 56,
      }).show(t + 1.4);
      return di;
    });
    ds.forEach((d, i) => {
      d.color(25 + i * 0.15, 'brass', 0.15);
      d.move(26.3, { x: 960, y: 900 }, 0.6).hide(26.6, 0.4);
    });
    s.math('540 = 2^2 \\times 3^3 \\times 5', { x: 960, y: 900, size: 64 }).show(26.9, 0.4);
  },

  // Scene 5: HCF and LCM with a Venn diagram
  (s) => {
    const a = s
      .math(['90 =', '2', '\\times', '3^2', '\\times', '5'], {
        x: 480,
        y: 140,
        size: 56,
        gap: 0.22,
      })
      .show(0.5);
    const b = s
      .math(['150 =', '2', '\\times', '3', '\\times', '5^2'], {
        x: 1440,
        y: 140,
        size: 56,
        gap: 0.22,
        color: 'skyDeep',
      })
      .show(4.5);
    s.circle(800, 560, 260, { width: 3 }).draw(9, 0.8);
    s.circle(1120, 560, 260, { color: 'skyDeep', width: 3 }).draw(9.3, 0.8);
    s.text('90', { x: 640, y: 270, font: 'jost', size: 44 }).show(9.6);
    s.text('150', { x: 1280, y: 270, font: 'jost', size: 44, color: 'skyDeep' }).show(9.6);
    s.path('M 960 355.06 A 260 260 0 0 1 960 764.94 A 260 260 0 0 1 960 355.06 Z', {
      fill: 'brass',
      stroke: null,
      layer: 'under',
    }).show(16.4, 0.6, 0.2);
    const token = (v, from, x, y, t) => {
      const f = s.bounds(from);
      return s
        .text(String(v), { x, y, font: 'jost', size: 56 })
        .enter(t, { dx: f.cx - x, dy: f.cy - y }, 0.7);
    };
    const shared = [
      token(2, a.part(1), 960, 470, 14),
      token(3, a.part(3), 960, 560, 14.5),
      token(5, a.part(5), 960, 650, 15),
    ];
    const extra = [token(3, a.part(3), 680, 560, 16), token(5, b.part(5), 1240, 560, 16.5)];
    s.math('\\text{HCF} = 2 \\times 3 \\times 5 = 30', {
      x: 1420,
      y: 420,
      size: 44,
      anchor: 'left',
    }).show(26);
    shared.forEach((t) => t.pulse(27));
    s.math('\\text{LCM} = 3 \\times 2 \\times 3 \\times 5 \\times 5', {
      x: 1420,
      y: 520,
      size: 44,
      anchor: 'left',
    }).show(35);
    s.math('= 450', { x: 1520, y: 590, size: 44, anchor: 'left' }).show(35.6);
    [...extra.slice(0, 1), ...shared, ...extra.slice(1)].forEach((t) => t.pulse(36.5));
    const check = s
      .math('30 \\times 450 = 13\\,500 = 90 \\times 150', { x: 960, y: 960, size: 44 })
      .show(44);
    const cb = s.bounds(check);
    tick(s, cb.x2 + 40, 960, 44.6);
  },

  // Scene 6: Back to the microbuses
  (s) => {
    timelines(s, true).forEach((g) => g.show(0, 0.4));
    const buses = LINES.map((l) =>
      s.box({ x: X0, y: l.y - 24, w: 64, h: 36, radius: 10, stroke: 0, fill: l.color }).show(0.4),
    );
    s.math(['12 = 2^2 \\times 3', '18 = 2 \\times 3^2'], {
      x: 960,
      y: 820,
      size: 44,
      gap: 3.3,
    }).show(9);
    s.math('\\text{LCM} = 2^2 \\times 3^2 = 36', { x: 960, y: 900, size: 44 }).show(16);
    s.line(960, 380, 960, 700, { color: 'brass', width: 4 }).draw(21, 0.6, 'out');
    buses.forEach((b, i) => {
      const step = LINES[i].every * PX_PER_MIN;
      const hops = 36 / LINES[i].every;
      for (let h = 0; h < hops; h++) {
        const t = 21.8 + h * (i === 0 ? 0.6 : 0.9);
        b.dx.add(t, (h + 1) * step, 0.3, 'inOut');
        b.dy.add(t, -40, 0.15, 'out');
        b.dy.add(t + 0.15, 0, 0.15, 'inOut');
      }
    });
    s.text('07:36', { x: 960, y: 340, font: 'jost', size: 56 }).show(23.8);
    const card = s.group();
    s.box({ parent: card, x: 1510, y: 170, w: 500, h: 150, radius: 20, color: 'line', stroke: 2 });
    s.text('Equal groups, biggest tile: HCF.', {
      parent: card,
      x: 1290,
      y: 140,
      anchor: 'left',
      size: 28,
    });
    s.text('Repeats meeting again: LCM.', {
      parent: card,
      x: 1290,
      y: 200,
      anchor: 'left',
      size: 28,
    });
    card.enter(29, { dx: 300 }, 0.5);
  },

  // Scene 7: A common mistake
  (s) => {
    const q = s
      .text(['HCF of', '$2^3 \\times$', '$3$', 'and', '$2$', '$\\times 3^2$'], {
        x: 960,
        y: 200,
        font: 'jost',
        size: 48,
        gap: 0.3,
      })
      .show(0);
    const w = s.math('\\text{HCF} = 2^3 \\times 3^2 = 72', { x: 960, y: 360, size: 56 }).show(5);
    const wb = s.bounds(w);
    s.line(wb.x - 12, wb.cy, wb.x2 + 12, wb.cy, { color: 'danger', width: 4 }).draw(9, 0.4, 'out');
    s.text('too big', { x: wb.x2 + 40, y: 360, anchor: 'left', size: 32, color: 'danger' }).show(
      9.3,
    );
    s.text('$2^3 \\times 3 = 24$, and 72 is not a factor of 24', { x: 960, y: 500, size: 32 }).show(
      12,
    );
    s.math('\\text{HCF} = 2 \\times 3 = 6', { x: 960, y: 640, size: 56, color: 'success' }).show(
      18,
    );
    s.ringAround(q.part(4), { pad: 10 }).draw(18.6, 0.5);
    s.ringAround(q.part(2), { pad: 10 }).draw(19.1, 0.5);
    s.text('Higher powers give the LCM: 72', { x: 960, y: 780, size: 32, color: 'muted' }).show(25);
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['Prime factors: factor tree or repeated division, then index form', 0],
      ['HCF: shared primes, lower powers', 10],
      ['LCM: all primes, higher powers', 16],
    ].forEach(([t, at], i) => {
      const y = 220 + i * 120;
      s.dot(214, y, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 240, y, anchor: 'left', size: 36 }).show(at, 0.3);
    });
    list.fade(22, 0.4, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 760, w: 1200, h: 240, radius: 40, color: 'line', stroke: 2 });
    s.text('Your turn: lights flash every 8 s and every 14 s.', {
      parent: card,
      x: 960,
      y: 725,
      font: 'jost',
      size: 40,
    });
    s.text('When do they next flash together?', {
      parent: card,
      x: 960,
      y: 795,
      font: 'jost',
      size: 40,
    });
    card.show(22.3, 0.4);
    s.compassArc(1490, 690, 30, 35, 0.6);
  },
]);
