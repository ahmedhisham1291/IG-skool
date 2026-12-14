/* Scenes for "Factors, multiples and primes" (Year 8, lesson 1.1). One function per scene of
 * script.md; cue times are the script's seconds, and a step that goes with words takes its time
 * from them (s.said), so it appears when the voice says them. Rendered by tooling/lesson-video. */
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
    // Above the bus that waits at the start of the line (its top is 42 px above the line).
    s.text(l.label, { parent: g, x: X0, y: l.y - 70, anchor: 'left', size: 32, color: l.color });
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
    const lines = s.said('One leaves');
    const buses = s.said('The other leaves');
    title.hide(lines - 0.5, 0.4);
    timelines(s, false).forEach((g) => g.show(lines, 0.4));
    s.text('07:00', { x: 960, y: 900, font: 'jost', size: 48 }).show(buses);
    const hops = s.said('When will they');
    LINES.forEach((l, i) => bus(s, l, hops, i === 0 ? 3 : 2, i === 0 ? 1 : 1.5, true).show(buses));
    s.text('?', { x: 1500, y: 560, font: 'jost', size: 120, color: 'brassDeep' }).show(
      s.said('Keep that question'),
      0.4,
    );
  },

  // Scene 2: Factors, multiples and primes
  (s) => {
    const head = (t, y, at) =>
      s.text(t, { x: 160, y, anchor: 'left', font: 'jost', size: 56 }).show(at);
    const xs = (n) => Array.from({ length: n }, (_, i) => 190 + i * 140);
    head('Factor', 140, 0);
    const factors = ['are one', 'two, three', 'three, four', 'four, six', 'six and', 'and twelve'];
    [1, 2, 3, 4, 6, 12].forEach((v, i) =>
      num(s, v, xs(6)[i], 230, s.said(factors[i]), { size: 48 }),
    );
    head('Multiple', 380, s.said('A multiple'));
    const multiples = s.said('twelve, twenty-four');
    [12, 24, 36, 48].forEach((v, i) => num(s, v, xs(5)[i], 470, multiples + i * 0.4, { size: 48 }));
    s.text('…', { x: xs(5)[4], y: 470, font: 'jost', size: 48, color: 'muted' }).show(
      s.said('and so on'),
    );
    head('Prime', 620, s.said('A prime number'));
    const primes = ['like two', 'three, five', 'five, seven', 'seven and', 'eleven'];
    [2, 3, 5, 7, 11].forEach((v, i) => {
      num(s, v, xs(5)[i], 710, s.said(primes[i]), { size: 48 });
      ring(s, xs(5)[i], 712, s.said(primes[i]) + 0.2);
    });
    const one = s.said('One is not prime');
    num(s, 1, 1300, 710, one, { size: 64 });
    s.text('one factor: not prime', { x: 1300, y: 790, size: 28, color: 'danger' }).show(one + 0.4);
    s.text('12 is composite: more than two factors', { x: 1300, y: 470, size: 28 }).show(
      s.said('A number with more than two factors'),
    );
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
    const split = (x, y, a, b, t) => {
      // The big 72 at the top needs more room than the other numbers.
      const gap = y === 160 ? { gap: 60 } : {};
      edge(x, y, x - a, y + 170, t, gap);
      edge(x, y, x + b, y + 170, t, gap);
    };
    const nine = s.said('eight times nine');
    split(960, 160, 200, 200, nine);
    node(8, 760, 330, nine);
    node(9, 1160, 330, nine);
    const eight = s.said('two times four');
    split(760, 330, 120, 120, eight);
    node(2, 640, 500, eight, true);
    node(4, 880, 500, eight);
    const four = s.said('Four is two times two');
    split(880, 500, 80, 80, four);
    node(2, 800, 670, four, true);
    node(2, 960, 670, four, true);
    const three = s.said('Nine is three times three');
    split(1160, 330, 80, 80, three);
    node(3, 1080, 500, three, true);
    node(3, 1240, 500, three, true);
    const long = s
      .math('72 = 2 \\times 2 \\times 2 \\times 3 \\times 3', { x: 960, y: 840, size: 56 })
      .show(s.said('Seventy-two is two times two'));
    const index = s.said('in index notation');
    long.move(index, { scale: 0.85 }, 0.4).hide(index, 0.4);
    const short = s
      .math('72 = 2^3 \\times 3^2', { x: 960, y: 840, size: 64 })
      .show(index + 0.3, 0.4);
    s.underline(short, { gap: 10 }).draw(index + 0.8, 0.6);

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
    inset.show(s.said('Start with a different pair'), 0.5);
    const same = s.said('the same primes');
    tick(s, 1580, 500, same);
    s.text('same primes', { x: 1690, y: 500, size: 28 }).show(same);
  },

  // Scene 4: Repeated division
  (s) => {
    s.line(760, 160, 760, 760, { width: 3 }).draw(0, 0.6);
    const ys = [200, 290, 380, 470, 560, 650, 740];
    const divisors = [2, 2, 3, 3, 3, 5];
    const values = [540, 270, 135, 45, 15, 5, 1];
    s.text('540', { x: 800, y: ys[0], anchor: 'left', font: 'jost', size: 56 }).show(
      s.said('Take five hundred and forty'),
    );
    // Each division when it is said: the divisor, then its quotient.
    const said = [
      ['Two goes in', 'two hundred and seventy'],
      ['Two again', 'one hundred and thirty-five'],
      ['try three', 'forty-five'],
      ['Three again: fifteen', 'fifteen'],
      ['Three again: five', 'five.', 2],
      ['And five divided', 'is one'],
    ];
    const ds = divisors.map((d, i) => {
      const t = s.said(said[i][0]);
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
      }).show(Math.max(t + 0.6, s.said(said[i][1], said[i][2]) + 0.2));
      return di;
    });
    const side = s.said('The primes down the side');
    ds.forEach((d, i) => {
      d.color(side + i * 0.15, 'brass', 0.15);
      d.move(side + 1.3, { x: 960, y: 900 }, 0.6).hide(side + 1.6, 0.4);
    });
    s.math('540 = 2^2 \\times 3^3 \\times 5', { x: 960, y: 900, size: 64 }).show(side + 1.9, 0.4);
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
      .show(s.said('ninety and'));
    const b = s
      .math(['150 =', '2', '\\times', '3', '\\times', '5^2'], {
        x: 1440,
        y: 140,
        size: 56,
        gap: 0.22,
        color: 'skyDeep',
      })
      .show(s.said('one hundred and fifty.'));
    const venn = s.said('in a Venn diagram');
    s.circle(800, 560, 260, { width: 3 }).draw(venn, 0.8);
    s.circle(1120, 560, 260, { color: 'skyDeep', width: 3 }).draw(venn + 0.3, 0.8);
    s.text('90', { x: 640, y: 270, font: 'jost', size: 44 }).show(venn + 0.6);
    s.text('150', { x: 1280, y: 270, font: 'jost', size: 44, color: 'skyDeep' }).show(venn + 0.6);
    s.path('M 960 355.06 A 260 260 0 0 1 960 764.94 A 260 260 0 0 1 960 355.06 Z', {
      fill: 'brass',
      stroke: null,
      layer: 'under',
    }).show(s.said('in the middle'), 0.6, 0.2);
    const token = (v, from, x, y, t) => {
      const f = s.bounds(from);
      return s
        .text(String(v), { x, y, font: 'jost', size: 56 })
        .enter(t, { dx: f.cx - x, dy: f.cy - y }, 0.7);
    };
    const shared = [
      token(2, a.part(1), 960, 470, s.said('a two')),
      token(3, a.part(3), 960, 560, s.said('a three')),
      token(5, a.part(5), 960, 650, s.said('a five')),
    ];
    const extra = [
      token(3, a.part(3), 680, 560, s.said('one more three')),
      token(5, b.part(5), 1240, 560, s.said('one more five')),
    ];
    const hcf = s.math(['\\text{HCF} = 2 \\times 3 \\times 5', '= 30'], {
      x: 1420,
      y: 420,
      size: 44,
      anchor: 'left',
    });
    hcf.part(0).show(s.said('The highest common factor'));
    hcf.part(1).show(s.said('which is thirty'));
    shared.forEach((t) => t.pulse(s.said('two times three times five, which')));
    s.math('\\text{LCM} = 3 \\times 2 \\times 3 \\times 5 \\times 5', {
      x: 1420,
      y: 520,
      size: 44,
      anchor: 'left',
    }).show(s.said('The lowest common multiple'));
    s.math('= 450', { x: 1520, y: 590, size: 44, anchor: 'left' }).show(
      s.said('four hundred and fifty.'),
    );
    [...extra.slice(0, 1), ...shared, ...extra.slice(1)].forEach((t) =>
      t.pulse(s.said('everything in the diagram')),
    );
    const check = s
      .math('30 \\times 450 = 13\\,500 = 90 \\times 150', { x: 960, y: 960, size: 44 })
      .show(s.said('Quick check'));
    const cb = s.bounds(check);
    tick(s, cb.x2 + 40, 960, s.said('and so is ninety'));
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
    }).show(s.said('Twelve is two squared'));
    // Each part as it is said: the rule, the powers, then the answer.
    const lcm = s.math(['\\text{LCM} =', '2^2 \\times 3^2', '= 36'], { x: 960, y: 900, size: 44 });
    lcm.part(0).show(s.said('Take every prime'));
    lcm.part(1).show(s.said('two squared times three squared'));
    lcm.part(2).show(s.said('which is thirty-six'));
    const meet = s.said('So they leave together');
    // Through both lines at 36, with a gap where the top line's label 36 sits.
    s.line(960, 380, 960, 440, { color: 'brass', width: 4 }).draw(meet, 0.2, 'out');
    s.line(960, 480, 960, 680, { color: 'brass', width: 4 }).draw(meet + 0.2, 0.4, 'out');
    buses.forEach((b, i) => {
      const step = LINES[i].every * PX_PER_MIN;
      const hops = 36 / LINES[i].every;
      for (let h = 0; h < hops; h++) {
        const t = meet + 0.8 + h * (i === 0 ? 0.6 : 0.9);
        b.dx.add(t, (h + 1) * step, 0.3, 'inOut');
        b.dy.add(t, -40, 0.15, 'out');
        b.dy.add(t + 0.15, 0, 0.15, 'inOut');
      }
    });
    s.text('07:36', { x: 960, y: 340, font: 'jost', size: 56 }).show(s.said('at seven thirty-six'));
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
    card.enter(s.said('And when you share'), { dx: 300 }, 0.5);
  },

  // Scene 7: A common mistake
  (s) => {
    const q = s
      .text(['HCF of', '$2^3 \\times$', '$3$', 'and', '$2$', '$\\times 3^2$'], {
        x: 960,
        y: 200,
        font: 'jost',
        size: 48,
        gap: 0.45,
      })
      .show(0);
    const w = s
      .math('\\text{HCF} = 2^3 \\times 3^2 = 72', { x: 960, y: 360, size: 56 })
      .show(s.said('She takes the higher powers'));
    const wb = s.bounds(w);
    const wrong = s.said('But the first number');
    s.line(wb.x - 12, wb.cy, wb.x2 + 12, wb.cy, {
      color: 'danger',
      width: 4,
      allow: 'a strike-through over the wrong working',
    }).draw(wrong, 0.4, 'out');
    s.text('too big', { x: wb.x2 + 40, y: 360, anchor: 'left', size: 32, color: 'danger' }).show(
      wrong + 0.3,
    );
    s.text('$2^3 \\times 3 = 24$, and 72 is not a factor of 24', { x: 960, y: 500, size: 32 }).show(
      s.said('and seventy-two cannot'),
    );
    const lower = s.said('take the lower power');
    const six = s.math(['\\text{HCF} = 2 \\times 3', '= 6'], {
      x: 960,
      y: 640,
      size: 56,
      color: 'success',
    });
    six.part(0).show(lower);
    six.part(1).show(s.said('which is six'));
    s.ringAround(q.part(4), { pad: 10 }).draw(lower + 0.6, 0.5);
    s.ringAround(q.part(2), { pad: 10 }).draw(lower + 1.1, 0.5);
    s.text('Higher powers give the LCM: 72', { x: 960, y: 780, size: 32, color: 'muted' }).show(
      s.said('Seventy-two is actually'),
    );
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['Prime factors: factor tree or repeated division, then index form', 'Split a number'],
      ['HCF: shared primes, lower powers', 'For the highest common factor'],
      ['LCM: all primes, higher powers', 'For the lowest common multiple'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      const y = 220 + i * 120;
      s.dot(214, y, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 240, y, anchor: 'left', size: 36 }).show(at, 0.3);
    });
    const turn = s.said('One light flashes');
    list.fade(turn - 0.3, 0.4, 0.4);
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
    card.show(turn, 0.4);
    s.compassArc(1490, 690, 30, s.said('Pause the video'), 0.6);
  },
]);
