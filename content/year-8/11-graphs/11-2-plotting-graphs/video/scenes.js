/* Scenes for "Plotting graphs" (Year 8, lesson 11.2). One function per scene of script.md; a step
 * that goes with words takes its time from them (s.said), so it appears when the voice says them.
 * Every point and line on a grid is placed from its coordinates through the grid's own mapping
 * g(x, y), so each point sits exactly on its line. Rendered by tooling/lesson-video. */
/* global lessonVideo */

// A coordinate grid: lines from 0 s, numbers (outside the grid) from `numT`. Returns g(x, y): the
// canvas position of the point (x, y). xs and ys are the units one square stands for.
const grid = (s, { L, T, u, x0, x1, xs = 1, y0, y1, ys = 1 }, numT = 0) => {
  const g = (x, y) => [L + ((x - x0) / xs) * u, T + ((y1 - y) / ys) * u];
  const lines = s.group();
  const nums = s.group();
  for (let x = x0; x <= x1; x += xs) {
    const ink = x === 0;
    s.line(g(x, y0)[0], g(x, y0)[1], g(x, y1)[0], g(x, y1)[1], {
      parent: lines,
      color: ink ? 'ink' : 'line',
      width: ink ? 3 : 2,
      layer: 'under',
    });
    s.text(String(x).replace('-', '−'), {
      parent: nums,
      x: g(x, y0)[0],
      y: g(x, y0)[1] + 34,
      size: 28,
      color: 'muted',
    });
  }
  for (let y = y0; y <= y1; y += ys) {
    const ink = y === 0;
    s.line(g(x0, y)[0], g(x0, y)[1], g(x1, y)[0], g(x1, y)[1], {
      parent: lines,
      color: ink ? 'ink' : 'line',
      width: ink ? 3 : 2,
      layer: 'under',
    });
    s.text(String(y).replace('-', '−'), {
      parent: nums,
      x: L - 18,
      y: g(x0, y)[1],
      size: 28,
      color: 'muted',
      anchor: 'right',
    });
  }
  lines.show(0, 0.4);
  nums.show(numT, 0.4);
  return g;
};
// The line of y = f(x) between the inputs a and b, its ends worked out from f.
const fnLine = (s, g, f, a, b, o = {}) =>
  s.line(g(a, f(a))[0], g(a, f(a))[1], g(b, f(b))[0], g(b, f(b))[1], {
    color: 'skyDeep',
    width: 5,
    layer: 'under',
    ...o,
  });
// A point at (x, y).
const pt = (s, g, x, y, o = {}) => s.dot(g(x, y)[0], g(x, y)[1], { r: 11, ...o });
// A dashed path through grid points, drawn leg by leg from cue t over dur seconds.
const dashedPath = (s, g, pts, t, dur, o = {}) =>
  pts.slice(1).forEach((p, i) => {
    const [a, b] = [g(...pts[i]), g(...p)];
    s.dashed(a[0], a[1], b[0], b[1], t + (dur * i) / (pts.length - 1), dur / (pts.length - 1), {
      color: 'muted',
      ...o,
    });
  });
const neg = (n) => String(n).replace('-', '−');
const threeXMinusTwo = (x) => 3 * x - 2;
const halfXMinusOne = (x) => x / 2 - 1;

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Plotting graphs', { x: 960, y: 120, font: 'jost', size: 56 }).show(0, 0.4);
    const g = grid(s, { L: 600, T: 200, u: 52, x0: -3, x1: 5, y0: -5, y1: 5 });
    s.math('y = 3x - 2', { x: 1120, y: 260, size: 52, anchor: 'left', color: 'skyDeep' }).show(
      s.said('y equals three x minus two'),
    );
    s.text('$x$ from $-2$ to $4$', { x: 1120, y: 340, size: 36, anchor: 'left' }).show(
      s.said('Her inputs go from'),
    );
    s.text('$y$ from $-8$ to $10$', { x: 1120, y: 400, size: 36, anchor: 'left' }).show(
      s.said('Her outputs go from'),
    );
    s.text('10 squares up', { x: 1120, y: 470, size: 36, anchor: 'left', color: 'muted' }).show(
      s.said('only ten squares up the side'),
    );
    const off = s.said('With one unit a square');
    [-1, 0, 1, 2].forEach((x) => pt(s, g, x, threeXMinusTwo(x)).pop(off));
    fnLine(s, g, threeXMinusTwo, -1, 7 / 3).draw(off, 0.8);
    const lost = s.said('three of her points fall off');
    [3, 4].forEach((x) =>
      s
        .arrow(`M ${g(x, 4.2)[0]} ${g(x, 4.2)[1]} L ${g(x, 5)[0]} ${g(x, 5)[1] - 30}`, {
          color: 'danger',
          width: 4,
        })
        .draw(lost, 0.4),
    );
    s.arrow(`M ${g(-2, -3.4)[0]} ${g(-2, -3.4)[1]} L ${g(-2, -5)[0]} ${g(-2, -5)[1]}`, {
      color: 'danger',
      width: 4,
    }).draw(lost, 0.4);
    s.text('3 points fall off', {
      x: 1120,
      y: 550,
      size: 36,
      anchor: 'left',
      color: 'danger',
    }).show(lost);
    s.text('A better scale', { x: 1120, y: 630, size: 40, anchor: 'left', font: 'jost' }).show(
      s.said('She needs a better scale'),
    );
  },

  // Scene 2: Choosing a scale
  (s) => {
    const g = grid(
      s,
      { L: 600, T: 180, u: 56, x0: -3, x1: 5, y0: -10, y1: 10, ys: 2 },
      s.said('Try two units a square'),
    );
    const xs = [-2, -1, 0, 1, 2, 3, 4];
    const cx = (i) => 1230 + i * 62;
    const table = s.group();
    s.text('$x$', { parent: table, x: 1160, y: 250, size: 36 });
    s.text('$y$', { parent: table, x: 1160, y: 320, size: 36 });
    xs.forEach((x, i) => s.text(neg(x), { parent: table, x: cx(i), y: 250, size: 32 }));
    table.show(0, 0.4);
    const ys = s.group();
    xs.forEach((x, i) =>
      s.text(neg(threeXMinusTwo(x)), {
        parent: ys,
        x: cx(i),
        y: 320,
        size: 32,
        color: 'skyDeep',
      }),
    );
    ys.show(s.said('First make the table'));
    const range = s.math(['\\text{smallest } {-8},', '\\; \\text{largest } 10'], {
      x: 1150,
      y: 410,
      size: 34,
      anchor: 'left',
    });
    range.part(0).show(s.said('The smallest output'));
    range.part(1).show(s.said('The largest is ten'));
    s.text('$10 - (-8) = 18$ units', { x: 1150, y: 470, size: 34, anchor: 'left' }).show(
      s.said('That is eighteen units'),
    );
    s.text('1 a square: 10 units only', {
      x: 1150,
      y: 530,
      size: 34,
      anchor: 'left',
      color: 'danger',
    }).show(s.said('is not enough'));
    s.text('2 a square: $-10$ to $10$', {
      x: 1150,
      y: 590,
      size: 34,
      anchor: 'left',
      color: 'success',
    }).show(s.said('Try two units a square'));
    s.text('Easy, equal steps: 1, 2, 5, 10', {
      x: 1150,
      y: 650,
      size: 34,
      anchor: 'left',
      color: 'muted',
    }).show(s.said('Keep the steps equal'));
    const plot = s.said('Now plot the points');
    xs.forEach((x, i) => pt(s, g, x, threeXMinusTwo(x)).pop(plot + i * 0.2));
    fnLine(s, g, threeXMinusTwo, -8 / 3, 4).draw(s.said('rule the line'), 1);
  },

  // Scene 3: Fractions and negative inputs
  (s) => {
    const g = grid(s, { L: 560, T: 220, u: 60, x0: -5, x1: 5, y0: -4, y1: 3 });
    s.math('y = \\tfrac{1}{2}x - 1', { x: 1260, y: 250, size: 52, anchor: 'left' }).show(0, 0.3);
    const xs = [-4, -2, 0, 2, 4];
    const cx = (i) => 1320 + i * 80;
    const table = s.group();
    s.text('$x$', { parent: table, x: 1260, y: 340, size: 36 });
    s.text('$y$', { parent: table, x: 1260, y: 410, size: 36 });
    xs.forEach((x, i) => s.text(neg(x), { parent: table, x: cx(i), y: 340, size: 32 }));
    table.show(s.said('Choose even inputs'));
    const said = [
      'y is negative three',
      'y is negative two',
      'y is negative one',
      'y is zero',
      'x is four, y is one',
    ];
    xs.forEach((x, i) => {
      const at = s.said(said[i]);
      s.text(neg(halfXMinusOne(x)), { x: cx(i), y: 410, size: 32, color: 'skyDeep' }).show(at);
      pt(s, g, x, halfXMinusOne(x)).pop(at);
    });
    s.math('\\tfrac{1}{2} \\times (-4) - 1 = -3', {
      x: 1260,
      y: 490,
      size: 40,
      anchor: 'left',
      color: 'muted',
    }).show(s.said('y is negative three'));
    fnLine(s, g, halfXMinusOne, -5, 5).draw(s.said('Rule the line'), 1);
    const up = s.said('Go up from three');
    s.dot(g(3, 0)[0], g(3, 0)[1], { r: 9, color: 'brassDeep' }).pop(up);
    dashedPath(
      s,
      g,
      [
        [3, 0],
        [3, 0.5],
        [0, 0.5],
      ],
      up,
      1.2,
      { color: 'brassDeep' },
    );
    pt(s, g, 3, halfXMinusOne(3), { color: 'brassDeep' }).pop(up + 0.6);
    s.text('$x = 3$ gives $y = 0.5$', {
      x: 1260,
      y: 580,
      size: 36,
      anchor: 'left',
      color: 'brassDeep',
    }).show(s.said('y is one half'));
  },

  // Scene 4: Horizontal and vertical lines
  (s) => {
    const g = grid(s, { L: 560, T: 220, u: 56, x0: -5, x1: 5, y0: -3, y1: 5 });
    const h = () => 3;
    s.text('Points:', { x: 1220, y: 250, size: 36, anchor: 'left', color: 'muted' }).show(0, 0.3);
    [
      [-4, 'Negative four, three', '(−4, 3)'],
      [1, 'One, three', '(1, 3)'],
      [4, 'And four, three', '(4, 3)'],
    ].forEach(([x, words, label], i) => {
      const at = s.said(words);
      pt(s, g, x, 3).pop(at);
      s.text(label, { x: 1220 + i * 130, y: 310, size: 32, anchor: 'left' }).show(at);
    });
    fnLine(s, g, h, -5, 5, { color: 'brassDeep' }).draw(s.said('They lie on a horizontal line'), 1);
    s.math('y = 3', { x: 1220, y: 390, size: 52, anchor: 'left', color: 'brassDeep' }).show(
      s.said('Its equation is'),
    );
    [
      [-1, 'Negative two, negative one', '(−2, −1)'],
      [0, 'And negative two, zero', '(−2, 0)'],
    ].forEach(([y, words, label], i) => {
      const at = s.said(words);
      pt(s, g, -2, y).pop(at);
      s.text(label, { x: 1220 + i * 170, y: 480, size: 32, anchor: 'left' }).show(at);
    });
    const v = s.said('They lie on a vertical line');
    s.line(g(-2, -3)[0], g(-2, -3)[1], g(-2, 5)[0], g(-2, 5)[1], {
      color: 'skyDeep',
      width: 5,
      layer: 'under',
    }).draw(v, 1);
    s.math('x = -2', { x: 1220, y: 560, size: 52, anchor: 'left', color: 'skyDeep' }).show(
      s.said('x equals negative two'),
    );
    const meet = s.said('The two lines meet');
    pt(s, g, -2, 3, { color: 'success', r: 13 }).pop(meet);
    s.text('They meet at $(-2, 3)$', {
      x: 1220,
      y: 640,
      size: 36,
      anchor: 'left',
      color: 'success',
    }).show(meet);
    s.text('$y = k$: across.  $x = k$: up and down.', {
      x: 1220,
      y: 720,
      size: 32,
      anchor: 'left',
      color: 'muted',
    }).show(s.said('So y equals a number'));
  },

  // Scene 5: The two-intercept method
  (s) => {
    const g = grid(s, { L: 600, T: 190, u: 64, x0: -1, x1: 6, y0: -1, y1: 7 });
    const f = (x) => (12 - 3 * x) / 2;
    s.math('3x + 2y = 12', { x: 1130, y: 240, size: 56, anchor: 'left' }).show(
      s.said('Three x plus two y equals twelve'),
    );
    const a = s.math(['x = 0:', '\\; 2y = 12,', '\\; y = 6'], {
      x: 1130,
      y: 340,
      size: 40,
      anchor: 'left',
    });
    a.part(0).show(s.said('On the y axis, x is zero'));
    a.part(1).show(s.said('So two y equals twelve'));
    a.part(2).show(s.said('and y is six'));
    s.text('$(0, 6)$', { x: 1130, y: 400, size: 36, anchor: 'left', color: 'brassDeep' }).show(
      s.said('The point is zero, six'),
    );
    pt(s, g, 0, 6, { color: 'brassDeep' }).pop(s.said('The point is zero, six'));
    const b = s.math(['y = 0:', '\\; 3x = 12,', '\\; x = 4'], {
      x: 1130,
      y: 480,
      size: 40,
      anchor: 'left',
    });
    b.part(0).show(s.said('On the x axis, y is zero'));
    b.part(1).show(s.said('So three x equals twelve'));
    b.part(2).show(s.said('and x is four'));
    s.text('$(4, 0)$', { x: 1130, y: 540, size: 36, anchor: 'left', color: 'brassDeep' }).show(
      s.said('The point is four, zero'),
    );
    pt(s, g, 4, 0, { color: 'brassDeep' }).pop(s.said('The point is four, zero'));
    fnLine(s, g, f, -2 / 3, 14 / 3).draw(s.said('rule the line'), 1);
    pt(s, g, 2, f(2), { color: 'success' }).pop(s.said('Try two, three'));
    const c = s.math(['3 \\times 2 + 2 \\times 3', '= 12'], {
      x: 1130,
      y: 630,
      size: 40,
      anchor: 'left',
      color: 'success',
    });
    c.part(0).show(s.said('Three times two'));
    c.part(1).show(s.said('It fits'));
  },

  // Scene 6: A real-life cost graph
  (s) => {
    const cost = (h) => 60 * h + 40;
    const g = grid(
      s,
      { L: 660, T: 200, u: 72, x0: 0, x1: 5, y0: 0, y1: 350, ys: 50 },
      s.said('so use fifty pounds a square'),
    );
    s.text('40 pounds to book', { x: 1120, y: 250, size: 34, anchor: 'left' }).show(
      s.said('forty pounds to book'),
    );
    s.text('+ 60 pounds an hour', { x: 1120, y: 305, size: 34, anchor: 'left' }).show(
      s.said('plus sixty pounds an hour'),
    );
    s.math('C = 60h + 40', { x: 1120, y: 380, size: 48, anchor: 'left', color: 'skyDeep' }).show(
      s.said('So the cost is'),
    );
    s.text('No negative time: start at 0', {
      x: 1120,
      y: 460,
      size: 32,
      anchor: 'left',
      color: 'muted',
    }).show(s.said('Time cannot be negative'));
    s.text('$h$ from 0 to 5', { x: 1120, y: 515, size: 32, anchor: 'left', color: 'muted' }).show(
      s.said('Up to five hours'),
    );
    s.text('50 pounds a square', {
      x: 1120,
      y: 570,
      size: 32,
      anchor: 'left',
      color: 'muted',
    }).show(s.said('so use fifty pounds a square'));
    const lab = s.said('Label each axis');
    s.text('Time (hours)', { x: 840, y: 790, size: 30, color: 'ink' }).show(lab);
    s.text('Cost (pounds)', { x: 660, y: 160, size: 30, anchor: 'left', color: 'ink' }).show(lab);
    const plot = s.said('Then plot the points');
    [0, 1, 2, 3, 4, 5].forEach((h, i) => pt(s, g, h, cost(h)).pop(plot + i * 0.15));
    fnLine(s, g, cost, 0, 5).draw(s.said('rule the line'), 1);
    const up = s.said('Go up to the line');
    dashedPath(
      s,
      g,
      [
        [2.5, 0],
        [2.5, 190],
        [0, 190],
      ],
      up,
      1.4,
      { color: 'brassDeep' },
    );
    pt(s, g, 2.5, cost(2.5), { color: 'brassDeep' }).pop(up + 0.7);
    const ans = s.said('One hundred and ninety pounds');
    s.text('2.5 hours: 190 pounds', {
      x: 1120,
      y: 650,
      size: 36,
      anchor: 'left',
      color: 'brassDeep',
    }).show(ans);
    s.math('60 \\times 2.5 + 40 = 190', {
      x: 1120,
      y: 710,
      size: 34,
      anchor: 'left',
      color: 'muted',
    }).show(ans + 0.5);
  },

  // Scene 7: Conversion graphs
  (s) => {
    const km = (m) => 1.6 * m;
    const g = grid(s, { L: 620, T: 210, u: 50, x0: 0, x1: 50, xs: 5, y0: 0, y1: 80, ys: 10 });
    s.text('Miles', { x: 870, y: 700, size: 30 }).show(0, 0.3);
    s.text('Kilometres', { x: 620, y: 170, size: 30, anchor: 'left' }).show(0, 0.3);
    const fifty = s.said('Fifty miles is about eighty kilometres');
    pt(s, g, 50, 80).pop(fifty);
    s.text('50 miles ≈ 80 km', { x: 1220, y: 260, size: 36, anchor: 'left' }).show(fifty);
    const zero = s.said('zero miles is zero kilometres');
    pt(s, g, 0, 0).pop(zero);
    s.text('0 miles = 0 km', { x: 1220, y: 320, size: 36, anchor: 'left' }).show(zero);
    fnLine(s, g, km, 0, 50).draw(s.said('So the graph is a straight line'), 1);
    const up = s.said('Go up to the line, then across');
    dashedPath(
      s,
      g,
      [
        [25, 0],
        [25, 40],
        [0, 40],
      ],
      up,
      1.4,
      { color: 'brassDeep' },
    );
    pt(s, g, 25, km(25), { color: 'brassDeep' }).pop(up + 0.7);
    s.text('25 miles → 40 km', {
      x: 1220,
      y: 410,
      size: 36,
      anchor: 'left',
      color: 'brassDeep',
    }).show(s.said('Forty kilometres'));
    const across = s.said('Go across to the line, then down');
    dashedPath(
      s,
      g,
      [
        [0, 60],
        [37.5, 60],
        [37.5, 0],
      ],
      across,
      1.4,
      { color: 'success' },
    );
    pt(s, g, 37.5, km(37.5), { color: 'success' }).pop(across + 0.7);
    s.text('60 km → 37.5 miles', {
      x: 1220,
      y: 480,
      size: 36,
      anchor: 'left',
      color: 'success',
    }).show(s.said('and a half miles'));
    s.text('Next lesson: steepness', {
      x: 1220,
      y: 590,
      size: 34,
      anchor: 'left',
      font: 'jost',
    }).show(s.said('some lines are steeper'));
    s.text('read from the equation', {
      x: 1220,
      y: 645,
      size: 32,
      anchor: 'left',
      color: 'muted',
    }).show(s.said('read the steepness straight from the equation'));
  },

  // Scene 8: Watch out, and summary
  (s) => {
    const head = s.text('Watch out', { x: 960, y: 150, font: 'jost', size: 52 }).show(0, 0.3);
    const watch = s.group();
    [
      ['Keep the steps', 'Equal steps: $0, 2, 4, 6$, never $0, 1, 2, 4$'],
      ['Do not mix up the lines', '$y = 3$ goes across; $x = 3$ goes up and down'],
      ['And when x is zero', '$x = 0$ gives the point on the $y$-axis'],
    ].forEach(([words, t], i) =>
      s
        .text(t, { parent: watch, x: 360, y: 290 + i * 130, anchor: 'left', size: 40 })
        .show(s.said(words)),
    );
    const sum = s.said('To sum up');
    watch.hide(sum - 0.4, 0.4);
    head.hide(sum - 0.4, 0.4);
    s.text('Summary', { x: 960, y: 150, font: 'jost', size: 52 }).show(sum);
    [
      ['Make the table first', 'Table first, then a scale that fits.'],
      ['y equals a number is horizontal', '$y = k$ is horizontal; $x = k$ is vertical.'],
      ['Use the two intercepts', 'For $3x + 2y = 12$: put $x = 0$, then $y = 0$.'],
      ['choose a sensible range', 'Real life: a sensible range, labelled axes.'],
    ].forEach(([words, t], i) =>
      s.text(t, { x: 400, y: 270 + i * 100, anchor: 'left', size: 40 }).show(s.said(words)),
    );
    s.compassArc(960, 760, 40, s.said('label the axes'), 0.8);
  },
]);
