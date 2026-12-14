/* Scenes for "Functions" (Year 8, lesson 11.1). One function per scene of script.md; a step that
 * goes with words takes its time from them (s.said), so it appears when the voice says them.
 * Every point and line on a grid is placed from its coordinates through the grid's own mapping,
 * so each point sits exactly on its line. Rendered by tooling/lesson-video. */
/* global lessonVideo */

// A coordinate grid shown from 0 s. Returns g(x, y): the canvas position of the point (x, y).
// The numbers sit outside the grid (under the bottom edge, left of the left edge).
const grid = (s, { L, T, u, x0, x1, y0, y1, ystep = 1 }) => {
  const g = (x, y) => [L + (x - x0) * u, T + (y1 - y) * u];
  const all = s.group();
  for (let x = x0; x <= x1; x++) {
    const ink = x === 0;
    s.line(g(x, y0)[0], g(x, y0)[1], g(x, y1)[0], g(x, y1)[1], {
      parent: all,
      color: ink ? 'ink' : 'line',
      width: ink ? 3 : 2,
      layer: 'under',
    });
    s.text(String(x).replace('-', '−'), {
      parent: all,
      x: g(x, y0)[0],
      y: g(x, y0)[1] + 34,
      size: 28,
      color: 'muted',
    });
  }
  for (let y = y0; y <= y1; y++) {
    const ink = y === 0;
    s.line(g(x0, y)[0], g(x0, y)[1], g(x1, y)[0], g(x1, y)[1], {
      parent: all,
      color: ink ? 'ink' : 'line',
      width: ink ? 3 : 2,
      layer: 'under',
    });
    if (y % ystep === 0)
      s.text(String(y).replace('-', '−'), {
        parent: all,
        x: L - 18,
        y: g(x0, y)[1],
        size: 28,
        color: 'muted',
        anchor: 'right',
      });
  }
  s.text('$x$', { parent: all, x: g(x1, y0)[0] + 34, y: g(x1, y0)[1] + 34, size: 32 });
  s.text('$y$', { parent: all, x: g(0, y1)[0], y: T - 34, size: 32 });
  all.show(0, 0.4);
  return g;
};
// The line of the function f between the inputs a and b, its ends worked out from f.
const fnLine = (s, g, f, a, b, o = {}) =>
  s.line(g(a, f(a))[0], g(a, f(a))[1], g(b, f(b))[0], g(b, f(b))[1], {
    color: 'skyDeep',
    width: 5,
    ...o,
  });
// A point of f at the input x.
const fnDot = (s, g, f, x, o = {}) => s.dot(g(x, f(x))[0], g(x, f(x))[1], { r: 11, ...o });
// A dashed path through the given grid points, drawn leg by leg from cue t over dur seconds.
const dashedPath = (s, g, pts, t, dur, o = {}) =>
  pts.slice(1).forEach((p, i) => {
    const [a, b] = [g(...pts[i]), g(...p)];
    s.dashed(a[0], a[1], b[0], b[1], t + (dur * i) / (pts.length - 1), dur / (pts.length - 1), {
      color: 'muted',
      ...o,
    });
  });
const neg = (n) => String(n).replace('-', '−');

const twoXPlusOne = (x) => 2 * x + 1;
const plotGrid = (s) => grid(s, { L: 600, T: 150, u: 58, x0: -3, x1: 3, y0: -4, y1: 7 });

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Functions', { x: 960, y: 130, font: 'jost', size: 56 }).show(0, 0.4);
    s.text('10 pounds to start', { x: 960, y: 260, size: 40 }).show(s.said('ten pounds to start'));
    s.text('+ 3 pounds a km', { x: 960, y: 320, size: 40 }).show(
      s.said('three pounds for every kilometre'),
    );
    const trip = s.said('a four kilometre trip');
    s.block('4 km', 560, 480, { w: 200, h: 110, color: 'skyDeep', size: 48, math: false }).pop(
      trip,
    );
    s.block('\\times 3,\\; \\text{then} + 10', 960, 480, { w: 380, h: 130, size: 44 }).pop(
      trip + 0.4,
    );
    const out = s.said('That is twenty-two pounds');
    s.arrow('M 670 480 L 760 480', { width: 4 }).draw(out - 0.6, 0.4);
    s.arrow('M 1160 480 L 1230 480', { width: 4 }).draw(out, 0.4);
    s.block('22 pounds', 1360, 480, {
      w: 230,
      h: 110,
      color: 'brassDeep',
      size: 44,
      math: false,
    }).pop(out);
    const io = s.said('The distance goes in');
    s.text('input', { x: 560, y: 580, size: 34, color: 'skyDeep' }).show(io);
    s.text('output', { x: 1360, y: 580, size: 34, color: 'brassDeep' }).show(
      s.said('the cost comes out'),
    );
    s.text('function', { x: 960, y: 385, size: 34, color: 'muted' }).show(
      s.said('called a function'),
    );
    s.math('y = 3x + 10', { x: 960, y: 720, size: 80 }).show(s.said('We write it'));
  },

  // Scene 2: A table of values
  (s) => {
    s.math('y = 2x + 1', { x: 960, y: 170, size: 72 }).show(0, 0.3);
    s.text('$\\times 2$, then $+ 1$', { x: 960, y: 260, size: 40, color: 'muted' }).show(
      s.said('multiply the input by two'),
    );
    const xs = [-2, -1, 0, 1, 2];
    const cx = (i) => 720 + i * 160;
    const table = s.group();
    s.rect(480, 330, 960, 220, { parent: table, width: 3, radius: 16 });
    s.line(480, 440, 1440, 440, { parent: table, width: 2 });
    s.line(640, 330, 640, 550, { parent: table, width: 2 });
    for (let i = 1; i < 5; i++)
      s.line(640 + i * 160, 330, 640 + i * 160, 550, { parent: table, color: 'line', width: 2 });
    s.text('$x$', { parent: table, x: 560, y: 385, size: 44 });
    s.text('$y$', { parent: table, x: 560, y: 495, size: 44 });
    xs.forEach((x, i) => s.text(neg(x), { parent: table, x: cx(i), y: 385, size: 44 }));
    table.show(0, 0.4);
    const outs = [
      'the output is negative three',
      'Two times negative one, plus one, is negative one',
      'y is one',
      'y is three',
      'y is five',
    ];
    xs.forEach((x, i) =>
      s
        .text(neg(twoXPlusOne(x)), { x: cx(i), y: 495, size: 44, color: 'skyDeep' })
        .show(s.said(outs[i])),
    );
    const w1 = s.math(['2 \\times', '(-2)', '+ 1', '= -3'], { x: 960, y: 660, size: 56 });
    w1.part(0).show(s.said('Two times negative two'));
    w1.part(1).show(s.said('Two times negative two'));
    w1.part(2).show(s.said('Add one'));
    w1.part(3).show(s.said('the output is negative three'));
    const w2 = s.math(['2 \\times', '(-1)', '+ 1 = -1'], { x: 960, y: 760, size: 56 });
    const two = s.said('Two times negative one');
    w2.part(0).show(two);
    w2.part(1).show(two);
    w2.part(2).show(s.said('plus one, is negative one'));
    const br = s.said('The brackets keep');
    w1.part(1).color(br, 'brassDeep');
    w2.part(1).color(br, 'brassDeep');
  },

  // Scene 3: Plot the points
  (s) => {
    const g = plotGrid(s);
    s.text('Plot the points', { x: 1340, y: 240, font: 'jost', size: 44 }).show(0, 0.3);
    const first = s.said('the first point is');
    s.text('(−2, −3)', { x: 1150, y: 330, size: 40, anchor: 'left' }).show(first);
    dashedPath(
      s,
      g,
      [
        [0, 0],
        [-2, 0],
        [-2, -3],
      ],
      s.said('Go across to negative two'),
      1.6,
    );
    fnDot(s, g, twoXPlusOne, -2).pop(s.said('down to negative three'));
    const rest = [
      [-1, 'negative one, negative one', '(−1, −1)'],
      [0, 'Then zero, one', '(0, 1)'],
      [1, 'Then one, three', '(1, 3)'],
      [2, 'two, five', '(2, 5)'],
    ];
    rest.forEach(([x, words, label], i) => {
      const at = s.said(words);
      fnDot(s, g, twoXPlusOne, x).pop(at);
      s.text(label, { x: 1150, y: 400 + i * 70, size: 40, anchor: 'left' }).show(at);
    });
    fnLine(s, g, twoXPlusOne, -2.5, 3, { layer: 'under' }).draw(
      s.said('Join them with a ruler'),
      1.6,
    );
    s.math('y = 2x + 1', { x: 1150, y: 720, size: 56, color: 'skyDeep', anchor: 'left' }).show(
      s.said('This line is the graph'),
    );
  },

  // Scene 4: Read the graph
  (s) => {
    const g = plotGrid(s);
    fnLine(s, g, twoXPlusOne, -2.5, 3, { layer: 'under' }).show(0, 0.4);
    s.text('Read the graph', { x: 1340, y: 240, font: 'jost', size: 44 }).show(0, 0.3);
    const inAt = s.said('Take the input one and a half');
    s.dot(g(1.5, 0)[0], g(1.5, 0)[1], { r: 9, color: 'brassDeep' }).pop(inAt);
    dashedPath(
      s,
      g,
      [
        [1.5, 0],
        [1.5, 4],
        [0, 4],
      ],
      s.said('Go up to the line'),
      1.4,
      { color: 'brassDeep' },
    );
    fnDot(s, g, twoXPlusOne, 1.5, { color: 'brassDeep' }).pop(s.said('Go up to the line') + 0.7);
    s.text('input 1.5 → output 4', { x: 1150, y: 360, size: 40, anchor: 'left' }).show(
      s.said('The output is four'),
    );
    s.math('2 \\times 1.5 + 1 = 4', {
      x: 1150,
      y: 430,
      size: 40,
      color: 'muted',
      anchor: 'left',
    }).show(s.said('Check'));
    dashedPath(
      s,
      g,
      [
        [0, 6],
        [2.5, 6],
        [2.5, 0],
      ],
      s.said('Go across from six'),
      1.4,
      { color: 'success' },
    );
    fnDot(s, g, twoXPlusOne, 2.5, { color: 'success' }).pop(s.said('Go across from six') + 0.6);
    s.text('output 6 → input 2.5', { x: 1150, y: 560, size: 40, anchor: 'left' }).show(
      s.said('The input is two and a half'),
    );
  },

  // Scene 5: Points in a straight line
  (s) => {
    const f = (x) => 3 - x;
    const g = grid(s, { L: 600, T: 240, u: 80, x0: -1, x1: 5, y0: -2, y1: 4 });
    s.math('y = 3 - x', { x: 1340, y: 260, size: 56, anchor: 'left' }).show(0, 0.3);
    const plotted = s.said('She plotted her points');
    [0, 1, 3, 4].forEach((x) => fnDot(s, g, f, x).pop(plotted));
    const wrong = s.dot(g(2, 2)[0], g(2, 2)[1], { r: 11 }).pop(plotted);
    s.text('Her outputs: 3, 2, 2, 0, −1', { x: 1340, y: 360, size: 36, anchor: 'left' }).show(
      plotted,
    );
    const out = s.said('One point is out of line');
    fnLine(s, g, f, -1, 5, { layer: 'under' }).draw(out, 1.2);
    wrong.color(out + 0.8, 'danger', 0.3, 'fill');
    s.math('3 - 2 = 1', { x: 1340, y: 520, size: 52, color: 'success', anchor: 'left' }).show(
      s.said('Three minus two is one'),
    );
    const fix = s.said('Fix the value');
    wrong.move(fix, { y: g(2, 1)[1] }, 0.8);
    wrong.color(fix + 0.8, 'success', 0.3, 'fill');
  },

  // Scene 6: Other forms
  (s) => {
    s.text('Make $y$ the subject', { x: 960, y: 150, font: 'jost', size: 48 }).show(0, 0.3);
    s.line(960, 240, 960, 760, { color: 'line', width: 2 }).draw(0, 0.4);
    s.math('x + y = 6', { x: 620, y: 300, size: 64 }).show(s.said('Take x plus y equals six'));
    s.text('$- x$ on both sides', { x: 620, y: 400, size: 38, color: 'muted' }).show(
      s.said('Subtract x from both sides'),
    );
    s.math('y = 6 - x', { x: 620, y: 500, size: 64, color: 'success' }).show(
      s.said('Now y equals six minus x'),
    );
    s.math('2y = x + 4', { x: 1300, y: 300, size: 64 }).show(s.said('Two y equals x plus four'));
    s.text('$\\div 2$ every term', { x: 1300, y: 400, size: 38, color: 'muted' }).show(
      s.said('Divide every term by two'),
    );
    s.math('y = \\tfrac{1}{2}x + 2', { x: 1300, y: 500, size: 64, color: 'success' }).show(
      s.said('So y equals a half x'),
    );
    const even = s.said('Choose even inputs');
    const rows = s.group();
    s.text('$x$', { parent: rows, x: 1100, y: 620, size: 40 });
    s.text('$y$', { parent: rows, x: 1100, y: 700, size: 40 });
    s.line(1060, 660, 1560, 660, { parent: rows, width: 2 });
    [-4, 0, 4].forEach((x, i) =>
      s.text(neg(x), { parent: rows, x: 1230 + i * 130, y: 620, size: 40 }),
    );
    rows.show(even);
    [
      [-4, 'y is zero'],
      [0, 'y is two'],
      [4, 'y is four'],
    ].forEach(([x, words], i) =>
      s
        .text(neg(x / 2 + 2), { x: 1230 + i * 130, y: 700, size: 40, color: 'skyDeep' })
        .show(s.said(words)),
    );
  },

  // Scene 7: On the line? Solve with a graph
  (s) => {
    s.text('On the line?', { x: 620, y: 180, font: 'jost', size: 48 }).show(0, 0.3);
    s.math('x + y = 6', { x: 620, y: 270, size: 56 }).show(0, 0.3);
    s.math('(4, 2):\\; 4 + 2 = 6', { x: 620, y: 360, size: 48 }).show(s.said('Four plus two'));
    s.text('on the line', { x: 620, y: 420, size: 36, color: 'success' }).show(
      s.said('Yes, it is on the line'),
    );
    s.math('(3, 5):\\; 3 + 5 = 8', { x: 620, y: 500, size: 48 }).show(s.said('Three plus five'));
    s.text('not on the line', { x: 620, y: 560, size: 36, color: 'danger' }).show(
      s.said('So it is not'),
    );
    const solve = s.said('A graph can also solve');
    const g = grid(s, { L: 1060, T: 180, u: 60, x0: -1, x1: 4, y0: -1, y1: 9 });
    s.math('2x + 1 = 7', { x: 620, y: 660, size: 56 }).show(solve);
    fnLine(s, g, twoXPlusOne, -1, 4, { layer: 'under' }).draw(s.said('use the graph'), 1);
    const seven = () => 7;
    fnLine(s, g, seven, -1, 4, { color: 'brassDeep', width: 4, layer: 'under' }).draw(
      s.said('Find seven'),
      0.8,
    );
    fnDot(s, g, twoXPlusOne, 3, { color: 'success' }).pop(s.said('Go across to the line'));
    dashedPath(
      s,
      g,
      [
        [3, 7],
        [3, 0],
      ],
      s.said('then down'),
      0.8,
      { color: 'success' },
    );
    s.math('x = 3', { x: 620, y: 750, size: 60, color: 'success' }).show(s.said('x equals three'));
  },

  // Scene 8: Watch out, and summary
  (s) => {
    const head = s.text('Watch out', { x: 960, y: 150, font: 'jost', size: 52 }).show(0, 0.3);
    const watch = s.group();
    [
      ['Use brackets', 'Negative input: $2 \\times (-3) + 1 = -5$'],
      ['Write the input first', 'Input first: $x = 1,\\, y = 4$ is $(1, 4)$'],
      ['divide every term', 'Divide every term: $2y = x + 4$ gives $y = \\tfrac{1}{2}x + 2$'],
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
      ['A function turns', 'A function turns each input into one output.'],
      ['A table of values gives', 'A table of values gives you points.'],
      ['The points of a linear function', 'The points lie on a straight line.'],
      ['Read the graph', 'Read the graph from input to output, or back.'],
      ['And rearrange other forms', 'Rearrange other forms: make $y$ the subject.'],
    ].forEach(([words, t], i) =>
      s.text(t, { x: 400, y: 260 + i * 95, anchor: 'left', size: 40 }).show(s.said(words)),
    );
    s.compassArc(960, 790, 40, s.said('make y the subject first'), 0.8);
  },
]);
