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
const sixXMinusTwo = (x) => 6 * x - 2;
const threeMinusTwoX = (x) => 3 - 2 * x;
const bouncy = (h) => 15 * h + 45;
const xSqMinusFive = (x) => x * x - 5;

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Plotting graphs', { x: 960, y: 130, font: 'jost', size: 56 }).show(0, 0.4);
    const ruler = s.group();
    s.rect(560, 340, 800, 100, { parent: ruler, width: 3, radius: 10, fill: 'surface' });
    for (let i = 1; i < 20; i++)
      s.line(560 + i * 40, 340, 560 + i * 40, i % 5 === 0 ? 392 : 372, {
        parent: ruler,
        width: 2,
      });
    ruler.show(0, 0.4);
    s.text('Jomana: one graph needs no ruler', { x: 960, y: 530, size: 40, color: 'skyDeep' }).show(
      s.said('cannot be drawn with a ruler'),
    );
    s.text('Moaz: every graph is straight', { x: 960, y: 600, size: 40, color: 'muted' }).show(
      s.said('every graph is a straight line'),
    );
    s.text('?', { x: 960, y: 720, font: 'jost', size: 80, color: 'brassDeep' }).pop(
      s.said('you will know which graph'),
    );
  },

  // Scene 2: A table and a scale
  (s) => {
    s.math('y = 6x - 2', { x: 460, y: 240, size: 60 }).show(0, 0.4);
    const xs = [-2, -1, 0, 1, 2, 3];
    const cx = (i) => 270 + i * 76;
    const table = s.group();
    s.text('$x$', { parent: table, x: 190, y: 340, size: 38 });
    s.text('$y$', { parent: table, x: 190, y: 410, size: 38 });
    s.line(160, 375, 720, 375, { parent: table, width: 2 });
    xs.forEach((x, i) => s.text(neg(x), { parent: table, x: cx(i), y: 340, size: 36 }));
    table.show(0, 0.4);
    const words = [
      'which is negative fourteen',
      'are negative eight',
      ['negative two', 4],
      'four, ten',
      'ten and sixteen',
      'and sixteen',
    ];
    const at = words.map((w) => (Array.isArray(w) ? s.said(w[0], w[1]) : s.said(w)));
    xs.forEach((x, i) =>
      s.text(neg(sixXMinusTwo(x)), { x: cx(i), y: 410, size: 36, color: 'skyDeep' }).show(at[i]),
    );
    const w = s.math(['6 \\times (-2) - 2', '= -14'], { x: 460, y: 510, size: 44 });
    w.part(0).show(s.said('y is six times negative two'));
    w.part(1).show(at[0]);
    const scale = s.said('each square on the y axis');
    const g = grid(s, { L: 900, T: 170, u: 85, x0: -2, x1: 3, y0: -15, y1: 20, ys: 5 }, scale);
    s.text('1 square = 5 units up the side', {
      x: 460,
      y: 610,
      size: 34,
      color: 'brassDeep',
    }).show(scale);
    const fits = s.said('every point fits');
    xs.forEach((x, i) => pt(s, g, x, sixXMinusTwo(x)).pop(fits + i * 0.2));
    fnLine(s, g, sixXMinusTwo, -2, 3).draw(s.said('one straight line'), 1);
  },

  // Scene 3: A line that goes down
  (s) => {
    const g = grid(s, { L: 700, T: 130, u: 55, x0: -1, x1: 5, y0: -7, y1: 5 });
    s.math('y = 3 - 2x', { x: 1150, y: 260, size: 56, anchor: 'left', color: 'skyDeep' }).show(
      0,
      0.4,
    );
    fnLine(s, g, threeMinusTwoX, -1, 5).draw(s.said('Moaz rules the line'), 1);
    const yAt = s.said('crosses the y axis at three');
    pt(s, g, 0, 3, { color: 'brassDeep' }).pop(yAt);
    s.text('crosses the $y$-axis at $(0, 3)$', { x: 1150, y: 360, size: 34, anchor: 'left' }).show(
      yAt,
    );
    const xAt = s.said('x is one and a half');
    pt(s, g, 1.5, 0, { color: 'brassDeep' }).pop(xAt);
    s.text('crosses the $x$-axis at $(1.5, 0)$', {
      x: 1150,
      y: 430,
      size: 34,
      anchor: 'left',
    }).show(xAt);
    const ask = s.said('Is the point five, negative seven');
    pt(s, g, 5, -7).pop(ask);
    s.text('Is $(5, -7)$ on the line?', { x: 1150, y: 520, size: 34, anchor: 'left' }).show(ask);
    s.math('3 - 2 \\times 5 = -7', {
      x: 1150,
      y: 590,
      size: 44,
      anchor: 'left',
      color: 'success',
    }).show(s.said('Three minus two times five'));
    s.text('yes, on the line', {
      x: 1150,
      y: 660,
      size: 34,
      anchor: 'left',
      color: 'success',
    }).show(s.said('so yes'));
  },

  // Scene 4: A graph from real life
  (s) => {
    const g = grid(s, { L: 620, T: 220, u: 75, x0: 0, x1: 8, y0: 0, y1: 180, ys: 30 });
    s.text('hours', { x: 1250, y: 704, size: 30, color: 'muted', anchor: 'left' }).show(0, 0.4);
    s.text('pounds', { x: 620, y: 186, size: 30, color: 'muted' }).show(0, 0.4);
    const rule = s.said('c equals fifteen h plus forty-five');
    s.math('c = 15h + 45', { x: 1300, y: 260, size: 52, anchor: 'left' }).show(rule);
    fnLine(s, g, bouncy, 0, 8).draw(rule, 1);
    const start = s.said('starts at forty-five');
    pt(s, g, 0, 45, { color: 'brassDeep' }).pop(start);
    s.text('fixed charge: 45 pounds', {
      x: 1300,
      y: 330,
      size: 34,
      anchor: 'left',
      color: 'brassDeep',
    }).show(s.said('shows the fixed delivery charge'));
    const three = s.said('Three hours cost ninety');
    dashedPath(
      s,
      g,
      [
        [3, 0],
        [3, 90],
        [0, 90],
      ],
      three,
      1,
    );
    s.text('3 hours: 90 pounds', { x: 1300, y: 420, size: 34, anchor: 'left' }).show(three + 1);
    s.text('Moaz: 6 hours = 180?', {
      x: 1300,
      y: 490,
      size: 34,
      anchor: 'left',
      color: 'danger',
    }).show(s.said('must cost one hundred and eighty'));
    const six = s.said('The graph shows');
    dashedPath(
      s,
      g,
      [
        [6, 0],
        [6, 135],
        [0, 135],
      ],
      six,
      1,
      { color: 'success' },
    );
    s.text('graph: 6 hours = 135', {
      x: 1300,
      y: 560,
      size: 34,
      anchor: 'left',
      color: 'success',
    }).show(s.said('one hundred and thirty-five pounds'));
  },

  // Scene 5: Two intercepts
  (s) => {
    const f = (x) => (24 - 3 * x) / 4;
    const g = grid(s, { L: 620, T: 200, u: 70, x0: 0, x1: 9, y0: 0, y1: 7 });
    s.math('3x + 4y = 24', { x: 1330, y: 230, size: 52, anchor: 'left' }).show(
      s.said('three x plus four y equals twenty-four'),
    );
    const a = s.math(['x = 0\\colon', '4y = 24,', 'y = 6'], {
      x: 1330,
      y: 330,
      size: 40,
      anchor: 'left',
    });
    a.part(0).show(s.said('When x is zero'));
    a.part(1).show(s.said('four y equals twenty-four'));
    a.part(2).show(s.said('so y is six'));
    pt(s, g, 0, 6).pop(s.said('so y is six'));
    const b = s.math(['y = 0\\colon', '3x = 24,', 'x = 8'], {
      x: 1330,
      y: 410,
      size: 40,
      anchor: 'left',
    });
    b.part(0).show(s.said('When y is zero'));
    b.part(1).show(s.said('three x equals twenty-four'));
    b.part(2).show(s.said('so x is eight'));
    pt(s, g, 8, 0).pop(s.said('so x is eight'));
    fnLine(s, g, f, 0, 8).draw(s.said('joins them with his ruler'), 1);
    const chk = s.said('A third point checks');
    pt(s, g, 4, 3, { color: 'success' }).pop(chk);
    const c = s.math(['(4, 3)\\colon', '12 + 12 = 24'], {
      x: 1330,
      y: 520,
      size: 40,
      anchor: 'left',
      color: 'success',
    });
    c.part(0).show(s.said('four, three works'));
    c.part(1).show(s.said('twelve plus twelve'));
  },

  // Scene 6: A family of lines
  (s) => {
    const g = grid(s, { L: 640, T: 180, u: 58, x0: -3, x1: 7, y0: -3, y1: 7 });
    const lines = [
      [6, -1, 7, 'x plus y equals six', 'brassDeep'],
      [3, -3, 6, 'x plus y equals three', 'skyDeep'],
      [0, -3, 3, 'and x plus y equals zero', 'success'],
    ];
    lines.forEach(([c, a, b, words, color], i) => {
      const at = s.said(words);
      fnLine(s, g, (x) => c - x, a, b, { color }).draw(at, 0.8);
      s.math(`x + y = ${c}`, { x: 1330, y: 300 + i * 80, size: 44, anchor: 'left', color }).show(
        at,
      );
    });
    s.text('same steepness: parallel', { x: 1330, y: 560, size: 34, anchor: 'left' }).show(
      s.said('so they are parallel'),
    );
    s.text('$x + y = c$: a family of parallel lines', {
      x: 1330,
      y: 640,
      size: 34,
      anchor: 'left',
      color: 'brassDeep',
    }).show(s.said('gives a family of parallel lines'));
  },

  // Scene 7: A curve
  (s) => {
    const g = grid(s, { L: 700, T: 170, u: 55, x0: -3, x1: 3, y0: -6, y1: 5 });
    s.math('y = x^2 - 5', { x: 1150, y: 230, size: 56, anchor: 'left', color: 'brassDeep' }).show(
      s.said('y equals x squared minus five'),
    );
    const w = s.math(['(-3)^2 - 5', '= 9 - 5', '= 4'], {
      x: 1150,
      y: 320,
      size: 44,
      anchor: 'left',
    });
    w.part(0).show(s.said('when x is negative three'));
    w.part(1).show(s.said('y is nine minus five'));
    w.part(2).show(s.said('which is four'));
    const xs = [-3, -2, -1, 0, 1, 2, 3];
    const outs = s.said('the outputs are');
    xs.forEach((x, i) => pt(s, g, x, xSqMinusFive(x)).pop(outs + 0.4 * i));
    const zig = s.path('M ' + xs.map((x) => g(x, xSqMinusFive(x)).join(' ')).join(' L '), {
      color: 'danger',
      width: 4,
      layer: 'under',
    });
    const zz = s.said('gets a zigzag');
    zig.draw(zz, 1);
    s.text('ruler: sharp corners', {
      x: 1150,
      y: 420,
      size: 34,
      anchor: 'left',
      color: 'danger',
    }).show(zz);
    const smooth = s.said('draw one smooth curve');
    zig.hide(smooth, 0.5);
    const pts = [];
    for (let k = 0; k <= 60; k++) pts.push(g(-3 + k * 0.1, xSqMinusFive(-3 + k * 0.1)).join(' '));
    s.path('M ' + pts.join(' L '), { color: 'brassDeep', width: 5, layer: 'under' }).draw(
      smooth,
      1.5,
    );
    s.text('smooth curve, by hand', {
      x: 1150,
      y: 490,
      size: 34,
      anchor: 'left',
      color: 'brassDeep',
    }).show(smooth);
    const low = s.said('The lowest point is');
    s.text('lowest point $(0, -5)$', { x: 1150, y: 560, size: 34, anchor: 'left' }).show(low);
    pt(s, g, 0, -5, { color: 'brassDeep', r: 14 }).pop(low);
    s.text('Jomana wins', {
      x: 1150,
      y: 650,
      size: 44,
      font: 'jost',
      anchor: 'left',
      color: 'success',
    }).show(s.said('so Jomana wins the bet'));
  },

  // Scene 8: Your turn, and summary
  (s) => {
    s.text('Your turn', { x: 960, y: 140, font: 'jost', size: 52 }).show(0, 0.4);
    s.math('5x + 2y = 20', { x: 960, y: 250, size: 64 }).show(
      s.said('five x plus two y equals twenty'),
    );
    s.text('Where does it cross the axes?', { x: 960, y: 330, size: 36 }).show(
      s.said('cross the two axes'),
    );
    s.text('Pause the video', { x: 960, y: 400, size: 38, color: 'brassDeep', font: 'jost' }).show(
      s.said('Pause the video'),
    );
    s.math('(0, 10)', { x: 820, y: 480, size: 48, color: 'success' }).show(s.said('y is ten'));
    s.math('(4, 0)', { x: 1100, y: 480, size: 48, color: 'success' }).show(s.said('x is four'));
    [
      ['To sum up', 'Make a table; choose a scale that fits every point.'],
      ['Use a ruler for a straight line', 'A straight line: use a ruler.'],
      ['draw a smooth curve', 'Points like $y = x^2 + c$: one smooth curve.'],
    ].forEach(([words, t], i) =>
      s.text(t, { x: 960, y: 580 + i * 64, size: 36 }).show(s.said(words)),
    );
    s.compassArc(960, 775, 24, s.said('keep your ruler'), 0.8);
  },
]);
