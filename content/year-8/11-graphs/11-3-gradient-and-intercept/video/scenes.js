/* Scenes for "Gradient and intercept" (Year 8, lesson 11.3). One function per scene of script.md;
 * a step that goes with words takes its time from them (s.said), so it appears when the voice says
 * them. Every point, line and triangle on a grid is placed from its coordinates through the grid's
 * own mapping: each line runs between two points worked out from its equation, each run goes
 * across from a point of the line and each rise ends on the line. Rendered by tooling/lesson-video. */
/* global lessonVideo */

// A coordinate grid shown from 0 s. Returns g(x, y): the canvas position of the point (x, y).
// One grid square is ux by uy canvas pixels and ys units up the side; the numbers sit outside
// the grid (under the bottom edge, left of the left edge).
const grid = (
  s,
  { L, T, ux, uy = ux, x0, x1, y0, y1, ys = 1, ylab = 1, xname = '$x$', yname = '$y$' },
) => {
  const g = (x, y) => [L + (x - x0) * ux, T + ((y1 - y) / ys) * uy];
  const all = s.group();
  for (let x = x0; x <= x1; x++) {
    const ink = x === 0;
    s.line(g(x, y0)[0], g(x, y0)[1], g(x, y1)[0], g(x, y1)[1], {
      parent: all,
      color: ink ? 'ink' : 'line',
      width: ink ? 3 : 2,
      layer: 'under',
      allow: ink ? null : 'the faint grid runs behind the labels of points on it',
    });
    s.text(neg(x), { parent: all, x: g(x, y0)[0], y: g(x, y0)[1] + 34, size: 28, color: 'muted' });
  }
  for (let y = y0; y <= y1; y += ys) {
    const ink = y === 0;
    s.line(g(x0, y)[0], g(x0, y)[1], g(x1, y)[0], g(x1, y)[1], {
      parent: all,
      color: ink ? 'ink' : 'line',
      width: ink ? 3 : 2,
      layer: 'under',
      allow: ink ? null : 'the faint grid runs behind the labels of points on it',
    });
    if (y % ylab === 0)
      s.text(neg(y), {
        parent: all,
        x: L - 18,
        y: g(x0, y)[1],
        size: 28,
        color: 'muted',
        anchor: 'right',
      });
  }
  s.text(xname, { parent: all, x: g(x1, y0)[0] + 34, y: g(x1, y0)[1] + 34, size: 32 });
  s.text(yname, { parent: all, x: g(0, y1)[0], y: T - 34, size: 32 });
  all.show(0, 0.4);
  return g;
};
const neg = (n) => String(n).replace('-', '−');
// The line y = m x + c between the inputs a and b, its ends worked out from m and c.
const fnLine = (s, g, m, c, a, b, o = {}) =>
  s.line(g(a, m * a + c)[0], g(a, m * a + c)[1], g(b, m * b + c)[0], g(b, m * b + c)[1], {
    color: 'skyDeep',
    width: 5,
    layer: 'under',
    ...o,
  });
// A point of the grid.
const pt = (s, g, x, y, o = {}) => s.dot(g(x, y)[0], g(x, y)[1], { r: 11, ...o });
// The run from p across to below (or above) q, then the rise to q. Both ends lie on the line,
// so the rise over the run is the line's gradient.
const triangle = (s, g, p, q) => {
  const corner = g(q[0], p[1]);
  return {
    run: s.line(g(...p)[0], g(...p)[1], corner[0], corner[1], { color: 'skyDeep', width: 5 }),
    rise: s.line(corner[0], corner[1], g(...q)[0], g(...q)[1], { color: 'brassDeep', width: 5 }),
  };
};

lessonVideo([
  // Scene 1: Hook. The ramps are drawn to scale: 50 px to one metre across and up.
  (s) => {
    s.text('Gradient and intercept', { x: 960, y: 130, font: 'jost', size: 56 }).show(0, 0.4);
    const k = 50;
    const ramp = (x, y, run, rise) => {
      const grp = s.group();
      s.line(x, y, x + run * k, y, { parent: grp, width: 4 });
      s.line(x + run * k, y, x + run * k, y - rise * k, { parent: grp, width: 4 });
      s.line(x, y, x + run * k, y - rise * k, { parent: grp, width: 5, color: 'skyDeep' });
      return grp;
    };
    const a = s.said('Ramp A rises');
    ramp(260, 560, 12, 1).show(a);
    s.text('Ramp A', { x: 560, y: 440, size: 36, font: 'jost' }).show(a);
    s.text('12 m', { x: 560, y: 610, size: 34, color: 'skyDeep' }).show(s.said('twelve metres'));
    s.text('1 m', { x: 910, y: 535, size: 34, color: 'brassDeep', anchor: 'left' }).show(
      s.said('one metre'),
    );
    const b = s.said('Ramp B rises');
    ramp(1060, 560, 8, 2).show(b);
    s.text('Ramp B', { x: 1260, y: 400, size: 36, font: 'jost' }).show(b);
    s.text('8 m', { x: 1260, y: 610, size: 34, color: 'skyDeep' }).show(s.said('eight metres'));
    s.text('2 m', { x: 1480, y: 510, size: 34, color: 'brassDeep', anchor: 'left' }).show(
      s.said('two metres'),
    );
    s.math('2 \\div 8 = \\tfrac{1}{4}', { x: 1260, y: 690, size: 44 }).show(
      s.said('a quarter of a metre'),
    );
    s.math('1 \\div 12 = \\tfrac{1}{12}', { x: 560, y: 690, size: 44 }).show(s.said('a twelfth'));
    s.text('steeper', { x: 1260, y: 760, size: 34, color: 'success' }).show(
      s.said('So ramp B is steeper'),
    );
    s.text('gradient = rise ÷ run', { x: 960, y: 840, size: 44, font: 'jost' }).show(
      s.said('is called the gradient'),
    );
  },

  // Scene 2: Rise over run
  (s) => {
    const g = grid(s, { L: 560, T: 170, ux: 64, x0: 0, x1: 6, y0: 0, y1: 9 });
    fnLine(s, g, 1.5, 0.5, 0, 17 / 3).show(0, 0.4);
    const at = s.said('Here is a line through A');
    pt(s, g, 1, 2).pop(at);
    s.text('A(1, 2)', { x: g(1, 2)[0] + 40, y: g(1, 2)[1] - 30, size: 32, anchor: 'left' }).show(
      at,
    );
    const bt = s.said('and B, at five, eight');
    pt(s, g, 5, 8).pop(bt);
    s.text('B(5, 8)', { x: g(5, 8)[0] - 24, y: g(5, 8)[1] - 10, size: 32, anchor: 'right' }).show(
      bt,
    );
    const t = triangle(s, g, [1, 2], [5, 8]);
    t.run.draw(s.said('go across'), 1);
    s.text('run 4', { x: g(3, 2)[0], y: g(3, 2)[1] + 40, size: 32, color: 'skyDeep' }).show(
      s.said('one is four'),
    );
    const runSum = s.math(['\\text{run} = 5 - 1', '= 4'], {
      x: 1080,
      y: 320,
      size: 44,
      anchor: 'left',
    });
    runSum.part(0).show(s.said('Five minus one is four'));
    runSum.part(1).show(s.said('one is four'));
    t.rise.draw(s.said('Then go up to B'), 1);
    s.text('rise 6', {
      x: g(5, 5)[0] + 24,
      y: g(5, 5)[1],
      size: 32,
      color: 'brassDeep',
      anchor: 'left',
    }).show(s.said('two is six'));
    const riseSum = s.math(['\\text{rise} = 8 - 2', '= 6'], {
      x: 1080,
      y: 410,
      size: 44,
      anchor: 'left',
    });
    riseSum.part(0).show(s.said('Eight minus two is six'));
    riseSum.part(1).show(s.said('two is six'));
    s.math('\\text{gradient} = \\dfrac{\\text{rise}}{\\text{run}}', {
      x: 1080,
      y: 530,
      size: 44,
      anchor: 'left',
    }).show(s.said('The gradient is the rise divided by the run'));
    const grad = s.math(['= \\dfrac{6}{4}', '= 1.5'], {
      x: 1080,
      y: 650,
      size: 48,
      color: 'success',
      anchor: 'left',
    });
    grad.part(0).show(s.said('Six divided by four'));
    grad.part(1).show(s.said('is one and a half'));
  },

  // Scene 3: Negative gradients
  (s) => {
    const g = grid(s, { L: 600, T: 200, ux: 90, x0: 0, x1: 4, y0: -1, y1: 5 });
    const down = s.said('Now a line that goes down');
    fnLine(s, g, -2, 4, 0, 2.5).draw(down, 1);
    const pts = s.said('It passes through');
    pt(s, g, 0, 4).pop(pts);
    pt(s, g, 2, 0).pop(pts + 0.6);
    const t = triangle(s, g, [0, 4], [2, 0]);
    t.run.draw(s.said('The run is two') - 0.6, 0.6);
    s.text('run 2', { x: g(1, 4)[0], y: g(1, 4)[1] - 34, size: 32, color: 'skyDeep' }).show(
      s.said('The run is two'),
    );
    t.rise.draw(s.said('Then go down'), 1);
    s.text('rise −4', {
      x: g(2, 2)[0] + 24,
      y: g(2, 2)[1],
      size: 32,
      color: 'brassDeep',
      anchor: 'left',
    }).show(s.said('which is negative four'));
    const riseSum = s.math(['\\text{rise} = 0 - 4', '= -4'], {
      x: 1140,
      y: 300,
      size: 44,
      anchor: 'left',
    });
    riseSum.part(0).show(s.said('The rise is zero minus four'));
    riseSum.part(1).show(s.said('which is negative four'));
    s.math('\\text{gradient} = \\dfrac{-4}{2}', { x: 1140, y: 400, size: 44, anchor: 'left' }).show(
      s.said('The gradient is negative four divided by two'),
    );
    s.math('= -2', { x: 1140, y: 490, size: 48, color: 'success', anchor: 'left' }).show(
      s.said('That is negative two'),
    );
    s.text('uphill: positive', {
      x: 1140,
      y: 590,
      size: 36,
      anchor: 'left',
      color: 'success',
    }).show(s.said('Uphill lines'));
    s.text('downhill: negative', {
      x: 1140,
      y: 650,
      size: 36,
      anchor: 'left',
      color: 'danger',
    }).show(s.said('Downhill lines'));
    s.text('flat: zero', { x: 1140, y: 710, size: 36, anchor: 'left', color: 'muted' }).show(
      s.said('a flat line'),
    );
  },

  // Scene 4: The equation y = mx + c
  (s) => {
    s.math('y = mx + c', { x: 720, y: 180, size: 72 }).show(0, 0.4);
    s.text('$m$: the gradient', {
      x: 400,
      y: 270,
      size: 36,
      anchor: 'left',
      color: 'skyDeep',
    }).show(s.said('The m is the gradient'));
    s.text('$(0, c)$: the $y$-intercept', {
      x: 400,
      y: 330,
      size: 36,
      anchor: 'left',
      color: 'brassDeep',
    }).show(s.said('That point is the y-intercept'));
    const g = grid(s, { L: 1180, T: 250, ux: 48, x0: -1, x1: 3, y0: -3, y1: 7 });
    const take = s.said('Take y equals three x minus two');
    s.math('y = 3x - 2', { x: 400, y: 440, size: 52, anchor: 'left' }).show(take);
    fnLine(s, g, 3, -2, -1 / 3, 3).draw(take, 1);
    const grad = s.said('The gradient is three');
    s.math('m = 3', { x: 720, y: 440, size: 44, anchor: 'left', color: 'skyDeep' }).show(grad);
    const t = triangle(s, g, [0, -2], [1, 1]);
    t.run.draw(grad, 0.5);
    t.rise.draw(grad + 0.5, 0.6);
    const cross = s.said('crosses the y-axis at zero, negative two');
    s.math('c = -2', { x: 900, y: 440, size: 44, anchor: 'left', color: 'brassDeep' }).show(cross);
    pt(s, g, 0, -2, { color: 'brassDeep', r: 13 }).pop(cross);
    s.math('y = 7 - 4x', { x: 400, y: 560, size: 52, anchor: 'left' }).show(
      s.said('Careful with y equals seven minus four x'),
    );
    s.math('y = -4x + 7', { x: 400, y: 650, size: 52, anchor: 'left' }).show(s.said('Write it as'));
    const mc = s.math(['m = -4,', '\\; c = 7'], {
      x: 400,
      y: 740,
      size: 44,
      anchor: 'left',
      color: 'success',
    });
    mc.part(0).show(s.said('Now the gradient is negative four'));
    mc.part(1).show(s.said('and c is seven'));
  },

  // Scene 5: Sketching and parallel lines
  (s) => {
    const g = grid(s, { L: 560, T: 190, ux: 56, x0: -4, x1: 6, y0: -4, y1: 6 });
    const sketch = [];
    sketch.push(
      s.math('y = -\\tfrac{1}{2}x + 3', { x: 1240, y: 260, size: 48, anchor: 'left' }).show(0, 0.4),
    );
    sketch.push(pt(s, g, 0, 3, { color: 'brassDeep', r: 13 }).pop(s.said('mark zero, three')));
    sketch.push(
      s
        .text('2 across, 1 down', { x: 1240, y: 350, size: 36, anchor: 'left' })
        .show(s.said('two across and one down')),
    );
    const t1 = triangle(s, g, [0, 3], [2, 2]);
    const t2 = triangle(s, g, [2, 2], [4, 1]);
    const once = s.said('Step once');
    t1.run.draw(once, 0.4);
    t1.rise.draw(once + 0.4, 0.4);
    sketch.push(pt(s, g, 2, 2).pop(once + 0.8));
    const again = s.said('step again');
    t2.run.draw(again, 0.4);
    t2.rise.draw(again + 0.4, 0.4);
    sketch.push(pt(s, g, 4, 1).pop(again + 0.8));
    const rule = fnLine(s, g, -0.5, 3, -2, 6);
    rule.draw(s.said('Then rule the line'), 1);
    const look = s.said('Now look at three other lines');
    [...sketch, t1.run, t1.rise, t2.run, t2.rise, rule].forEach((it) => it.hide(look - 0.4, 0.4));
    s.text('parallel lines', { x: 1240, y: 260, size: 44, font: 'jost', anchor: 'left' }).show(
      look,
    );
    const lines = [
      [3, 'skyDeep', 'y = \\tfrac{1}{2}x + 3', 'y equals a half x plus three', 1],
      [0, 'ink', 'y = \\tfrac{1}{2}x', 'y equals a half x', 2],
      [-2, 'success', 'y = \\tfrac{1}{2}x - 2', 'a half x minus two', 1],
    ];
    lines.forEach(([c, color, tex, words, n], i) => {
      const at = s.said(words, n);
      fnLine(s, g, 0.5, c, -4, Math.min(6, (6 - c) * 2), { color }).draw(at, 0.8);
      s.math(tex, { x: 1240, y: 360 + i * 80, size: 40, anchor: 'left', color }).show(at);
      const tri = triangle(s, g, [0, c], [2, c + 1]);
      tri.run.show(s.said('the same gradient'));
      tri.rise.show(s.said('the same gradient'));
    });
    s.text('same gradient $\\tfrac{1}{2}$', { x: 1240, y: 610, size: 36, anchor: 'left' }).show(
      s.said('the same gradient'),
    );
    s.text('never meet', { x: 1240, y: 680, size: 36, anchor: 'left', color: 'muted' }).show(
      s.said('so they never meet'),
    );
  },

  // Scene 6: The equation from two points
  (s) => {
    const g = grid(s, { L: 600, T: 190, ux: 56, x0: -1, x1: 5, y0: -2, y1: 8 });
    pt(s, g, 1, 5).show(0, 0.4);
    pt(s, g, 4, -1).show(0, 0.4);
    s.text('P(1, 5)', { x: g(1, 5)[0] + 24, y: g(1, 5)[1] - 30, size: 32, anchor: 'left' }).show(
      0,
      0.4,
    );
    s.text('Q(4, −1)', {
      x: g(4, -1)[0] - 24,
      y: g(4, -1)[1] + 30,
      size: 32,
      anchor: 'right',
    }).show(0, 0.4);
    const t = triangle(s, g, [1, 5], [4, -1]);
    const rise = s.said('The rise is negative one minus five');
    t.rise.draw(rise, 0.8);
    const riseSum = s.math(['\\text{rise} = -1 - 5', '= -6'], {
      x: 1060,
      y: 240,
      size: 42,
      anchor: 'left',
    });
    riseSum.part(0).show(rise);
    riseSum.part(1).show(s.said('which is negative six'));
    const run = s.said('The run is four minus one');
    t.run.draw(run, 0.8);
    const runSum = s.math(['\\text{run} = 4 - 1', '= 3'], {
      x: 1060,
      y: 320,
      size: 42,
      anchor: 'left',
    });
    runSum.part(0).show(run);
    runSum.part(1).show(s.said('which is three'));
    s.math('m = -6 \\div 3 = -2', {
      x: 1060,
      y: 400,
      size: 42,
      anchor: 'left',
      color: 'skyDeep',
    }).show(s.said('So m is negative two'));
    s.math('5 = -2 \\times 1 + c', { x: 1060, y: 490, size: 42, anchor: 'left' }).show(
      s.said('Five equals negative two plus c'),
    );
    const c7 = s.said('so c is seven');
    s.math('c = 7', { x: 1060, y: 570, size: 42, anchor: 'left', color: 'brassDeep' }).show(c7);
    pt(s, g, 0, 7, { color: 'brassDeep', r: 13 }).pop(c7);
    const eq = s.said('The line is y equals negative two x plus seven');
    fnLine(s, g, -2, 7, -0.5, 4.5).draw(eq, 1);
    s.math('y = -2x + 7', { x: 1060, y: 660, size: 52, anchor: 'left', color: 'success' }).show(eq);
    s.math('-2 \\times 4 + 7 = -1', {
      x: 1060,
      y: 750,
      size: 40,
      anchor: 'left',
      color: 'muted',
    }).show(s.said('Negative eight plus seven is negative one'));
  },

  // Scene 7: Rearranging, and gradient as a rate
  (s) => {
    s.text('Rearrange first', { x: 700, y: 150, font: 'jost', size: 44 }).show(0, 0.3);
    s.math('2x + 3y = 6', { x: 560, y: 240, size: 52 }).show(
      s.said('Take two x plus three y equals six'),
    );
    s.math('3y = -2x + 6', { x: 560, y: 330, size: 52 }).show(
      s.said('Three y equals negative two x plus six'),
    );
    s.math('y = -\\tfrac{2}{3}x + 2', { x: 560, y: 430, size: 52, color: 'success' }).show(
      s.said('y equals negative two thirds x plus two'),
    );
    s.text('gradient $-\\tfrac{2}{3}$, not $2$', {
      x: 560,
      y: 520,
      size: 38,
      color: 'skyDeep',
    }).show(s.said('So the gradient is negative two thirds'));
    const rate = s.said('On a real-life graph');
    const g = grid(s, {
      L: 1000,
      T: 240,
      ux: 80,
      uy: 40,
      x0: 0,
      x1: 6,
      y0: 0,
      y1: 120,
      ys: 10,
      ylab: 20,
      xname: '$t$',
      yname: '$V$',
    });
    s.text('time (minutes)', { x: g(3, 0)[0], y: g(3, 0)[1] + 80, size: 28, color: 'muted' }).show(
      rate,
    );
    s.text('litres', {
      x: g(0, 120)[0] + 60,
      y: g(0, 120)[1] - 34,
      size: 28,
      color: 'muted',
      anchor: 'left',
    }).show(rate);
    const start = s.said('A tank starts with twenty litres');
    pt(s, g, 0, 20, { color: 'brassDeep', r: 13 }).pop(start);
    s.text('starts at 20 litres', { x: 560, y: 640, size: 36, color: 'brassDeep' }).show(start);
    pt(s, g, 2, 50).pop(s.said('After two minutes'));
    const six = s.said('After six minutes');
    pt(s, g, 6, 110).pop(six);
    fnLine(s, g, 15, 20, 0, 6).draw(six + 0.6, 1);
    const t = triangle(s, g, [2, 50], [6, 110]);
    const sixty = s.said('That is sixty litres in four minutes');
    t.run.draw(sixty, 0.6);
    t.rise.draw(sixty + 0.6, 0.6);
    s.text('4 minutes', { x: g(4, 50)[0], y: g(4, 50)[1] + 34, size: 30, color: 'skyDeep' }).show(
      sixty,
    );
    s.text('60 litres', {
      x: g(6, 80)[0] + 20,
      y: g(6, 80)[1],
      size: 30,
      color: 'brassDeep',
      anchor: 'left',
    }).show(sixty + 0.6);
    s.text('15 litres per minute', {
      x: 560,
      y: 720,
      size: 40,
      color: 'success',
      font: 'jost',
    }).show(s.said('fifteen litres per minute'));
  },

  // Scene 8: Watch out, and summary
  (s) => {
    const head = s.text('Watch out', { x: 960, y: 150, font: 'jost', size: 52 }).show(0, 0.3);
    const watch = s.group();
    [
      [
        'The rise goes on top',
        'Rise on top: $\\dfrac{\\text{rise}}{\\text{run}}$, not $\\dfrac{\\text{run}}{\\text{rise}}$',
      ],
      ['A downhill line needs', 'Downhill line: negative gradient'],
      ['And rearrange before', 'Rearrange to $y = mx + c$ first'],
    ].forEach(([words, t], i) =>
      s
        .text(t, { parent: watch, x: 400, y: 300 + i * 140, anchor: 'left', size: 40 })
        .show(s.said(words)),
    );
    const sum = s.said('To sum up');
    watch.hide(sum - 0.4, 0.4);
    head.hide(sum - 0.4, 0.4);
    s.text('Summary', { x: 960, y: 150, font: 'jost', size: 52 }).show(sum);
    [
      ['The gradient is the rise over the run', 'Gradient = rise ÷ run.'],
      [
        'm is the gradient and c',
        'In $y = mx + c$: $m$ is the gradient, $(0, c)$ the $y$-intercept.',
      ],
      ['Parallel lines have', 'Parallel lines have the same gradient.'],
      ['From two points', 'From two points: find $m$, then $c$.'],
      ['the gradient is a rate', 'On a real-life graph, the gradient is a rate.'],
    ].forEach(([words, t], i) =>
      s.text(t, { x: 400, y: 260 + i * 95, anchor: 'left', size: 40 }).show(s.said(words)),
    );
    s.compassArc(960, 790, 40, s.said('the gradient is a rate') + 1, 0.8);
  },
]);
