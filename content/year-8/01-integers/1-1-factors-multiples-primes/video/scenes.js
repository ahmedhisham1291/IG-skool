/* Scenes for "Factors, multiples and primes" (Year 8, lesson 1.1). One function per scene of
 * script.md; cue times are the script's seconds, and a step that goes with words takes its time
 * from them (s.said), so it appears when the voice says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */

// The phone timelines of scenes 1 and 6: 0 minutes at x = 240, 72 minutes at x = 1680.
const X0 = 240;
const PX_PER_MIN = 20;
const LINES = [
  { y: 420, every: 18, color: 'ink', label: 'Karim: every 18 minutes' },
  { y: 660, every: 24, color: 'skyDeep', label: 'Nour: every 24 minutes' },
];

function timelines(s, withTicks, parent) {
  return LINES.map((l) => {
    const g = s.group({ parent });
    s.line(X0, l.y, 1680, l.y, { parent: g, color: 'line', width: 2, layer: 'under' });
    // Above the phone that waits at the start of the line (its top is 58 px above the line).
    s.text(l.label, { parent: g, x: X0, y: l.y - 95, anchor: 'left', size: 32, color: l.color });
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

// A phone standing on its line: a rounded box 36 × 56 px.
const phone = (s, l, parent) =>
  s.box({ parent, x: X0, y: l.y - 30, w: 36, h: 56, radius: 9, stroke: 0, fill: l.color });

// The phone hops along its line from t0, one ping interval per hop, leaving a dot at each stop.
function hop(s, b, l, t0, hops, gap, dots) {
  const step = l.every * PX_PER_MIN;
  for (let i = 0; i < hops; i++) {
    const t = t0 + i * gap;
    if (dots) s.dot(X0 + i * step, l.y, { color: l.color, r: 7 }).show(t, 0.18);
    b.dx.add(t, (i + 1) * step, 0.3, 'inOut');
    b.dy.add(t, -40, 0.15, 'out');
    b.dy.add(t + 0.15, 0, 0.15, 'inOut');
  }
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

// Places of n dots in `rows` equal rows (the last row may be shorter), centred on (cx, cy).
function grid(n, rows, cx, cy, gap = 44) {
  const cols = Math.ceil(n / rows);
  return Array.from({ length: n }, (_, k) => {
    const r = Math.floor(k / cols);
    const c = k % cols;
    return { x: cx + (c - (cols - 1) / 2) * gap, y: cy + (r - (rows - 1) / 2) * gap };
  });
}
const moveDots = (dots, places, t) => dots.forEach((d, k) => d.move(t, places[k], 0.45));

lessonVideo([
  // Scene 1: Hook
  (s) => {
    // The title stays at the top for the whole scene, above the two timelines.
    s.text('Factors, multiples and primes', { x: 960, y: 140, font: 'jost', size: 60 }).show(0);
    s.line(760, 205, 1160, 205, { color: 'brass', width: 3 }).draw(0.3, 0.6, 'out');
    const lines = s.said("Karim's phone and his sister");
    timelines(s, false).forEach((g) => g.show(lines, 0.4));
    const phones = LINES.map((l) => phone(s, l).show(lines + 0.3));
    s.text('4:00', { x: 960, y: 900, font: 'jost', size: 48 }).show(s.said('at the same moment'));
    hop(s, phones[0], LINES[0], s.said('every eighteen minutes'), 3, 0.8, true);
    hop(s, phones[1], LINES[1], s.said('every twenty-four minutes'), 2, 1.1, true);
    s.text('Both ping together: phones in the drawer', { x: 960, y: 230, size: 32 }).show(
      s.said("Mum's rule"),
    );
    s.text('Karim: never!', { x: 1200, y: 900, size: 32, color: 'muted' }).show(
      s.said('Karim is sure'),
    );
    s.text('?', { x: 1500, y: 540, font: 'jost', size: 120, color: 'brassDeep' }).show(
      s.said('the exact minute'),
      0.4,
    );
  },

  // Scene 2: Factors, multiples and primes
  (s) => {
    const head = (t, y, at) =>
      s.text(t, { x: 1000, y, anchor: 'left', font: 'jost', size: 56 }).show(at);
    const xs = (i) => 1040 + i * 110;
    const C = { x: 480, y: 470 };
    head('Factor', 170, 0);
    // Twelve dates, first in one row: shared between 1, 2, 3, 4, 6 or 12 people, one row each.
    const dates = grid(12, 1, C.x, C.y).map((p) =>
      s.dot(p.x, p.y, { color: 'brassDeep', r: 13 }).show(0),
    );
    const people = [
      'between one',
      'two, three',
      'three, four',
      'four, six',
      'six or',
      'twelve people',
    ];
    const factorNums = [1, 2, 3, 4, 6, 12].map((v, i) => {
      const t = s.said(people[i]);
      if (i > 0) moveDots(dates, grid(12, v, C.x, C.y), t);
      return num(s, v, xs(i), 250, t, { size: 48 });
    });
    factorNums[0].pulse(s.said('One person means'));

    // Multiples: packs of twelve juice boxes, one pack more each time.
    const multiple = s.said('A multiple');
    head('Multiple', 350, multiple);
    moveDots(dates, grid(12, 3, 260, C.y), multiple);
    const totals = ['buy twelve', 'twenty-four', 'thirty-six'];
    [12, 24, 36].forEach((v, i) => num(s, v, xs(i), 430, s.said(totals[i]), { size: 48 }));
    const two = s.said('twenty-four');
    const three = s.said('thirty-six');
    const second = s.group();
    const third = s.group();
    grid(12, 3, 480, C.y).forEach((p) =>
      s.dot(p.x, p.y, { parent: second, color: 'brassDeep', r: 13 }),
    );
    grid(12, 3, 700, C.y).forEach((p) =>
      s.dot(p.x, p.y, { parent: third, color: 'brassDeep', r: 13 }),
    );
    second.show(two);
    third.show(three);
    s.text('…', { x: xs(3), y: 430, font: 'jost', size: 48, color: 'muted' }).show(
      s.said('and so on'),
    );

    // Primes: seven dates make one row or one column, and nothing else.
    head('Prime', 530, s.said('A prime number'));
    [
      [2, 'like two'],
      [3, 'three', 3],
      [5, 'five'],
      [7, 'seven'],
      [11, 'eleven'],
    ].forEach(([v, words, n], i) => {
      const t = s.said(words, n);
      num(s, v, xs(i), 610, t, { size: 48 });
      ring(s, xs(i), 612, t + 0.2, { r: 40 });
    });
    const seven = s.said('Put seven dates');
    [second, third].forEach((g) => g.hide(seven - 0.4, 0.3));
    dates.slice(7).forEach((d) => d.hide(seven - 0.4, 0.3));
    const sevenDates = dates.slice(0, 7);
    moveDots(sevenDates, grid(7, 1, C.x, C.y), seven);
    moveDots(sevenDates, grid(7, 7, C.x, C.y), s.said('seven rows of one'));
    const nothing = s.said('Nothing else works');
    moveDots(sevenDates, grid(7, 2, C.x, C.y), nothing);
    const cross = { allow: 'a cross over the rows that are not equal', color: 'danger', width: 5 };
    s.line(C.x - 120, C.y - 70, C.x + 120, C.y + 70, cross).draw(nothing + 0.6, 0.25, 'out');
    s.line(C.x + 120, C.y - 70, C.x - 120, C.y + 70, cross).draw(nothing + 0.85, 0.25, 'out');

    s.text('1 is not prime: only one factor', {
      x: 1000,
      y: 710,
      anchor: 'left',
      size: 30,
      color: 'danger',
    }).show(s.said('One is not prime'));
    s.text('12 is composite: more than two factors', {
      x: 1000,
      y: 770,
      anchor: 'left',
      size: 30,
    }).show(s.said('A number with more than two factors'));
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
    num(s, 252, 960, 160, 0, { size: 72 });
    s.text('high score', { x: 1050, y: 160, anchor: 'left', size: 28, color: 'muted' }).show(
      s.said('video game high score'),
    );
    const split = (x, y, a, b, t) => {
      // The big 252 at the top needs more room than the other numbers.
      const gap = y === 160 ? { gap: 70 } : {};
      edge(x, y, x - a, y + 170, t, gap);
      edge(x, y, x + b, y + 170, t, gap);
    };
    const first = s.said('twelve times twenty-one');
    split(960, 160, 200, 200, first);
    node(12, 760, 330, first);
    node(21, 1160, 330, first);
    const twelve = s.said('three times four');
    split(760, 330, 120, 120, twelve);
    node(3, 640, 500, twelve, true);
    node(4, 880, 500, twelve);
    const four = s.said('Four is two times two');
    split(880, 500, 80, 80, four);
    node(2, 800, 670, four, true);
    node(2, 960, 670, four, true);
    const tw1 = s.said('Twenty-one is three times seven');
    split(1160, 330, 80, 80, tw1);
    node(3, 1080, 500, tw1, true);
    node(7, 1240, 500, tw1, true);
    const long = s
      .math('252 = 2 \\times 2 \\times 3 \\times 3 \\times 7', { x: 960, y: 840, size: 56 })
      .show(s.said('fifty-two is two times'));
    const index = s.said('In index notation');
    long.move(index, { scale: 0.85 }, 0.4).hide(index, 0.4);
    const short = s
      .math('252 = 2^2 \\times 3^2 \\times 7', { x: 960, y: 840, size: 64 })
      .show(index + 0.3, 0.4);
    s.underline(short, { gap: 10 }).draw(index + 0.8, 0.6);

    // Hana's tree: 252 = 6 × 42, 6 = 2 × 3, 42 = 7 × 6, 6 = 2 × 3.
    const inset = s.group();
    s.rect(1500, 230, 340, 340, { parent: inset, color: 'line', width: 2, radius: 20 });
    const small = [
      [252, 1670, 270],
      [6, 1590, 350],
      [42, 1750, 350],
      [2, 1550, 430, 1],
      [3, 1630, 430, 1],
      [7, 1710, 430, 1],
      [6, 1790, 430],
      [2, 1750, 510, 1],
      [3, 1820, 510, 1],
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
      const r1 = a === 0 ? 30 : 22;
      s.line(
        x1 + r1 * Math.cos(ang),
        y1 + r1 * Math.sin(ang),
        x2 - 22 * Math.cos(ang),
        y2 - 22 * Math.sin(ang),
        { parent: inset, width: 1.5 },
      );
    });
    small.forEach(([v, x, y, p]) => {
      s.text(String(v), { parent: inset, x, y, font: 'jost', size: 28 });
      if (p) s.circle(x, y + 1, 19, { parent: inset, color: 'skyDeep', width: 2 });
    });
    inset.show(s.said("Omar's sister Hana"), 0.5);
    const same = s.said('same primes');
    tick(s, 1580, 610, same);
    s.text('same primes', { x: 1690, y: 610, size: 28 }).show(same);
  },

  // Scene 4: Repeated division
  (s) => {
    s.line(760, 160, 760, 760, { width: 3 }).draw(0, 0.6);
    s.text('School trip: 540 pupils', { x: 1200, y: 200, size: 32, color: 'muted' }).show(0);
    const ys = [200, 290, 380, 470, 560, 650, 740];
    const divisors = [2, 2, 3, 3, 3, 5];
    const values = [540, 270, 135, 45, 15, 5, 1];
    s.text('540', { x: 800, y: ys[0], anchor: 'left', font: 'jost', size: 56 }).show(
      s.said("Let's split that number"),
    );
    // Each division when it is said: the divisor, then its quotient.
    const said = [
      ['Two goes in', 'two hundred and seventy'],
      ['Two again', 'one hundred and thirty-five'],
      ['Try three', 'forty-five'],
      ['Three again: fifteen', 'fifteen'],
      ['Three again: five', 'again: five'],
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
      }).show(Math.max(t + 0.6, s.said(said[i][1]) + 0.2));
      return di;
    });
    s.text('odd', { x: 1040, y: ys[2], anchor: 'left', size: 32, color: 'danger' }).show(
      s.said('really is odd'),
    );
    const side = s.said('The primes down the side');
    ds.forEach((d, i) => {
      d.color(side + i * 0.15, 'brass', 0.15);
      d.move(side + 1.3, { x: 960, y: 900 }, 0.6).hide(side + 1.6, 0.4);
    });
    s.math('540 = 2^2 \\times 3^3 \\times 5', { x: 960, y: 900, size: 64 }).show(side + 1.9, 0.4);
  },

  // Scene 5: HCF and LCM with a Venn diagram
  (s) => {
    const intro = s
      .text('Eid bags: 126 chocolates, 210 balloons', { x: 960, y: 230, font: 'jost', size: 44 })
      .show(0);
    const aAt = s.said('One hundred and twenty-six is two');
    intro.hide(aAt - 0.4, 0.3);
    const a = s
      .math(['126 =', '2', '\\times', '3^2', '\\times', '7'], {
        x: 560,
        y: 230,
        size: 56,
        gap: 0.22,
      })
      .show(aAt);
    const b = s
      .math(['210 =', '2', '\\times', '3', '\\times', '5', '\\times', '7'], {
        x: 1340,
        y: 230,
        size: 56,
        gap: 0.22,
        color: 'skyDeep',
      })
      .show(s.said('Two hundred and ten is two'));
    const venn = s.said('in a Venn diagram');
    s.circle(800, 600, 250, { width: 3 }).draw(venn, 0.8);
    s.circle(1120, 600, 250, { color: 'skyDeep', width: 3 }).draw(venn + 0.3, 0.8);
    s.text('126', { x: 600, y: 380, font: 'jost', size: 44 }).show(venn + 0.6);
    s.text('210', { x: 1320, y: 380, font: 'jost', size: 44, color: 'skyDeep' }).show(venn + 0.6);
    // The overlap of the two circles: they meet at x = 960, y = 600 ± √(250² − 160²).
    const h = Math.sqrt(250 * 250 - 160 * 160);
    s.path(`M 960 ${600 - h} A 250 250 0 0 1 960 ${600 + h} A 250 250 0 0 1 960 ${600 - h} Z`, {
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
      token(2, a.part(1), 960, 510, s.said('a two')),
      token(3, a.part(3), 960, 600, s.said('a three')),
      token(7, a.part(5), 960, 690, s.said('a seven')),
    ];
    const extra = [
      token(3, a.part(3), 680, 600, s.said('one more three')),
      token(5, b.part(5), 1240, 600, s.said('one more five')),
    ];
    const hcf = s.math(['\\text{HCF} = 2 \\times 3 \\times 7', '= 42'], {
      x: 1400,
      y: 380,
      size: 44,
      anchor: 'left',
    });
    hcf.part(0).show(s.said('The highest common factor is'));
    hcf.part(1).show(s.said('which is forty-two'));
    shared.forEach((t) => t.pulse(s.said('two times three times seven')));
    s.text('42 bags', { x: 1400, y: 450, anchor: 'left', size: 32, color: 'brassDeep' }).show(
      s.said('forty-two bags'),
    );
    const bag = s.said('Each bag gets');
    extra.forEach((t) => t.pulse(bag));
    s.text('Each bag: 3 chocolates,', { x: 1400, y: 520, anchor: 'left', size: 30 }).show(bag);
    s.text('5 balloons', { x: 1400, y: 565, anchor: 'left', size: 30 }).show(bag + 0.4);
    const lcm = s.said('The lowest common multiple');
    s.math('\\text{LCM} = 2 \\times 3 \\times 7 \\times 3 \\times 5', {
      x: 1400,
      y: 650,
      size: 44,
      anchor: 'left',
    }).show(lcm);
    [...shared, ...extra].forEach((t) => t.pulse(s.said('everything in the diagram')));
    s.math('= 630', { x: 1500, y: 720, size: 44, anchor: 'left' }).show(
      s.said('six hundred and thirty'),
    );
    const check = s
      .math('42 \\times 630 = 26\\,460 = 126 \\times 210', { x: 960, y: 960, size: 44 })
      .show(s.said('Check'));
    const cb = s.bounds(check);
    tick(s, cb.x2 + 40, 960, s.said('times two hundred and ten'));
  },

  // Scene 6: Back to Karim and Nour
  (s) => {
    const board = s.group();
    timelines(s, true, board).forEach((g) => g.show(0, 0.4));
    const phones = LINES.map((l) => phone(s, l, board).show(0.4));
    s.math(['18 = 2 \\times 3^2', '24 = 2^3 \\times 3'], {
      parent: board,
      x: 960,
      y: 820,
      size: 44,
      gap: 3.3,
    }).show(s.said('Eighteen is two'));
    // Each part as it is said: the rule, the powers, then the answer.
    const lcm = s.math(['\\text{LCM} =', '2^3 \\times 3^2', '= 72'], {
      parent: board,
      x: 960,
      y: 900,
      size: 44,
    });
    lcm.part(0).show(s.said('Take every prime'));
    lcm.part(1).show(s.said('two cubed times three squared'));
    lcm.part(2).show(s.said('which is seventy-two'));
    const meet = s.said('Seventy-two minutes after');
    // Through both lines at 72, with gaps where the labels 72 sit under them.
    const x72 = X0 + 72 * PX_PER_MIN;
    s.line(x72, 370, x72, 440, { parent: board, color: 'brass', width: 4 }).draw(meet, 0.2, 'out');
    s.line(x72, 480, x72, 680, { parent: board, color: 'brass', width: 4 }).draw(
      meet + 0.2,
      0.4,
      'out',
    );
    phones.forEach((b, i) => hop(s, b, LINES[i], meet + 0.8, 72 / LINES[i].every, 0.5, false));
    s.text('5:12', { parent: board, x: x72, y: 300, font: 'jost', size: 56 }).show(
      s.said('twelve minutes past five'),
    );
    // Into the drawer: both phones drop out of sight.
    const drawer = s.said("That's when both phones");
    phones.forEach((b) => b.move(drawer, { y: b.y + 60 }, 0.5).hide(drawer + 0.2, 0.3));
    const groups = s.said('Largest equal groups');
    board.hide(groups - 0.6, 0.4);
    s.text('Largest equal groups: HCF', { x: 960, y: 420, font: 'jost', size: 56 }).show(groups);
    s.text('Repeat until they meet again: LCM', { x: 960, y: 580, font: 'jost', size: 56 }).show(
      s.said('Things that repeat'),
    );
  },

  // Scene 7: A common mistake
  (s) => {
    const q = s
      .text(['HCF of', '$18 =$', '$2$', '$\\times 3^2$', 'and', '$24 = 2^3 \\times$', '$3$'], {
        x: 960,
        y: 200,
        font: 'jost',
        size: 44,
        gap: 0.4,
      })
      .show(0);
    const w = s
      .math('\\text{HCF} = 2^3 \\times 3^2 = 72', { x: 960, y: 350, size: 56 })
      .show(s.said('He takes the higher powers'));
    const wb = s.bounds(w);
    const wrong = s.said('bigger than eighteen');
    s.line(wb.x - 12, wb.cy, wb.x2 + 12, wb.cy, {
      color: 'danger',
      width: 4,
      allow: 'a strike-through over the wrong working',
    }).draw(wrong, 0.4, 'out');
    s.text('too big', { x: wb.x2 + 40, y: 350, anchor: 'left', size: 32, color: 'danger' }).show(
      wrong + 0.3,
    );
    s.text('A factor of 18 is at most 18', { x: 960, y: 470, size: 32 }).show(
      s.said("can't be bigger"),
    );
    s.text('18 sweets shared, 72 each?', { x: 960, y: 550, size: 32, color: 'muted' }).show(
      s.said('sharing eighteen sweets'),
    );
    const lower = s.said('take the lower power');
    const six = s.math(['\\text{HCF} = 2 \\times 3', '= 6'], {
      x: 960,
      y: 670,
      size: 56,
      color: 'success',
    });
    six.part(0).show(lower);
    six.part(1).show(s.said('which is six'));
    s.ringAround(q.part(2), { pad: 10 }).draw(lower + 0.6, 0.5);
    s.ringAround(q.part(6), { pad: 10 }).draw(lower + 1.1, 0.5);
    s.text('72 is the LCM, and the drawer', { x: 960, y: 790, size: 32, color: 'muted' }).show(
      s.said('Seventy-two is the lowest'),
    );
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['Prime factors: factor tree or repeated division, index notation', 'Find the prime factors'],
      ['HCF: shared primes, lower powers', 'Highest common factor: shared'],
      ['LCM: every prime, higher powers', 'Lowest common multiple: every'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      const y = 220 + i * 120;
      s.dot(214, y, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 240, y, anchor: 'left', size: 36 }).show(at, 0.3);
    });
    const turn = s.said('Your challenge');
    list.hide(turn - 0.4, 0.3);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 330, w: 1300, h: 220, radius: 28, color: 'line', stroke: 2 });
    s.text('Two microbuses leave together at 7:00: one every 15 minutes,', {
      parent: card,
      x: 960,
      y: 295,
      size: 36,
    });
    s.text('the other every 25 minutes. When do they next leave together?', {
      parent: card,
      x: 960,
      y: 360,
      size: 36,
    });
    card.show(turn, 0.4);
    s.compassArc(1560, 260, 30, s.said('Pause the video'), 0.6);
    s.math('15 = 3 \\times 5', { x: 720, y: 560, size: 48 }).show(s.said('Fifteen is three'));
    s.math('25 = 5^2', { x: 1200, y: 560, size: 48 }).show(s.said('Twenty-five is five squared'));
    const lcm = s.math(['\\text{LCM} = 3 \\times 5^2', '= 75'], { x: 960, y: 660, size: 48 });
    lcm.part(0).show(s.said('The lowest common multiple is'));
    lcm.part(1).show(s.said('which is seventy-five'));
    const at = s.said('a quarter past eight');
    s.text('8:15', { x: 960, y: 770, font: 'jost', size: 56, color: 'success' }).show(at);
    tick(s, 1050, 770, at);
  },
]);
