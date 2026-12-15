/* Scenes for "Gradient and intercept" (Year 8, lesson 11.3). One function per scene of script.md;
 * a step that goes with words takes its time from them (s.said), so it appears when the voice says
 * them. Every point and line on a grid is placed from its coordinates through the grid's own
 * mapping g(x, y), so each point sits exactly on its line. Rendered by tooling/lesson-video. */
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
const bassel = (w) => 25 * w + 40;
const ayten = (w) => 10 * w + 100;
const savingsGrid = (s) => {
  const g = grid(s, { L: 700, T: 230, u: 70, x0: 0, x1: 8, y0: 0, y1: 280, ys: 40 });
  s.text('weeks', { x: 1290, y: 754, size: 30, color: 'muted', anchor: 'left' }).show(0, 0.4);
  s.text('pounds', { x: 700, y: 196, size: 30, color: 'muted' }).show(0, 0.4);
  return g;
};
const step = (s, g, a, b, t, color = 'muted') =>
  dashedPath(s, g, [a, [b[0], a[1]], b], t, 0.8, { color });

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Gradient and intercept', { x: 960, y: 130, font: 'jost', size: 52 }).show(0, 0.4);
    const g = savingsGrid(s);
    const b = s.said('Bassel has forty pounds');
    fnLine(s, g, bassel, 0, 8).draw(b, 1);
    s.math('\\text{Bassel: } s = 25w + 40', {
      x: 1330,
      y: 300,
      size: 40,
      anchor: 'left',
      color: 'skyDeep',
    }).show(b);
    const a = s.said('Ayten already has');
    fnLine(s, g, ayten, 0, 8, { color: 'brassDeep' }).draw(a, 1);
    s.math('\\text{Ayten: } s = 10w + 100', {
      x: 1330,
      y: 370,
      size: 40,
      anchor: 'left',
      color: 'brassDeep',
    }).show(a);
    s.text('Bassel: "I am losing"', {
      x: 1330,
      y: 470,
      size: 36,
      anchor: 'left',
      color: 'muted',
    }).show(s.said('his line is lower'));
    s.text('?', { x: 1440, y: 590, font: 'jost', size: 80, color: 'brassDeep' }).pop(
      s.said('whose line is steeper'),
    );
  },

  // Scene 2: Gradient
  (s) => {
    const f = (x) => 3 * x - 1;
    const g = grid(s, { L: 700, T: 150, u: 42, x0: 0, x1: 5, y0: -1, y1: 14 });
    fnLine(s, g, f, 0, 5).show(0, 0.4);
    s.math('y = 3x - 1', { x: 1150, y: 220, size: 56, anchor: 'left', color: 'skyDeep' }).show(
      0,
      0.4,
    );
    const up = s.said('Each time x goes up by one');
    [0, 1, 2].forEach((k) => step(s, g, [k, f(k)], [k + 1, f(k + 1)], up + k * 0.8, 'brassDeep'));
    s.text('+1 across, +3 up', {
      x: 1150,
      y: 300,
      size: 36,
      anchor: 'left',
      color: 'brassDeep',
    }).show(s.said('y goes up by three'));
    s.text('gradient = 3', { x: 1150, y: 370, size: 40, anchor: 'left', font: 'jost' }).show(
      s.said('so the gradient is three'),
    );
    const two = s.said('From two, five to four, eleven');
    pt(s, g, 2, 5).pop(two);
    pt(s, g, 4, 11).pop(two + 0.3);
    step(s, g, [2, 5], [4, 11], s.said('the line runs two across'), 'success');
    s.text('run 2, rise 6', { x: 1150, y: 450, size: 36, anchor: 'left', color: 'success' }).show(
      s.said('rises six'),
    );
    s.math(['\\frac{\\text{rise}}{\\text{run}} = \\frac{6}{2}', '= 3'], {
      x: 1150,
      y: 540,
      size: 44,
      anchor: 'left',
    }).show(s.said('Six divided by two'));
    s.text('bigger gradient: steeper line', { x: 1150, y: 640, size: 34, anchor: 'left' }).show(
      s.said('A bigger gradient means'),
    );
  },

  // Scene 3: A negative gradient
  (s) => {
    const f = (x) => 8 - 2 * x;
    const g = grid(s, { L: 700, T: 160, u: 50, x0: -1, x1: 5, y0: -2, y1: 10 });
    fnLine(s, g, f, -1, 5).show(0, 0.4);
    s.math('y = 8 - 2x', { x: 1150, y: 240, size: 56, anchor: 'left', color: 'skyDeep' }).show(
      0,
      0.4,
    );
    const wrong = s.text('Bassel: gradient 8?', {
      x: 1150,
      y: 320,
      size: 36,
      anchor: 'left',
      color: 'danger',
    });
    wrong.show(s.said('Bassel says that the gradient is eight'));
    s.text('gradient = coefficient of $x$', { x: 1150, y: 390, size: 34, anchor: 'left' }).show(
      s.said('called the coefficient of x'),
    );
    s.math('y = -2x + 8', { x: 1150, y: 470, size: 52, anchor: 'left' }).show(
      s.said('Write the equation as'),
    );
    s.math('m = -2', { x: 1150, y: 550, size: 52, anchor: 'left', color: 'success' }).show(
      s.said('The gradient is negative two'),
    );
    step(s, g, [1, 6], [2, 4], s.said('Each step of one to the right'), 'brassDeep');
    s.text('+1 across, −2 down', {
      x: 1150,
      y: 630,
      size: 34,
      anchor: 'left',
      color: 'brassDeep',
    }).show(s.said('takes the line two down'));
    const t = s.said('But the gradient');
    const bd = s.bounds(wrong);
    s.line(bd.x - 6, bd.cy, bd.x2 + 6, bd.cy, {
      color: 'danger',
      width: 4,
      allow: 'a strike-through over what it marks wrong',
    }).draw(t, 0.4);
  },

  // Scene 4: The equation y = mx + c
  (s) => {
    s.math(['y =', 'm', 'x +', 'c'], {
      x: 640,
      y: 250,
      size: 84,
      gap: 0.12,
      colors: [null, 'skyDeep', null, 'brassDeep'],
    }).show(0, 0.4);
    s.text('$m$: the gradient, the coefficient of $x$', {
      x: 640,
      y: 350,
      size: 32,
      color: 'skyDeep',
    }).show(s.said('The m is the gradient'));
    s.text('$c$: the $y$-intercept, the value of $y$', {
      x: 640,
      y: 410,
      size: 32,
      color: 'brassDeep',
    }).show(s.said('The c is the y-intercept'));
    s.text('crosses the $y$-axis at $(0, c)$', { x: 640, y: 470, size: 32 }).show(
      s.said('at the point zero, c'),
    );
    const g = grid(s, { L: 1100, T: 200, u: 50, x0: -1, x1: 5, y0: -2, y1: 9 });
    const a = s.said('For y equals eight minus two x');
    fnLine(s, g, (x) => 8 - 2 * x, -0.5, 5).draw(a, 0.8);
    s.text('$y = 8 - 2x$: $c = 8$, crosses at $(0, 8)$', { x: 640, y: 570, size: 32 }).show(
      s.said('the line crosses the y axis at zero, eight'),
    );
    pt(s, g, 0, 8, { color: 'brassDeep' }).pop(
      s.said('the line crosses the y axis at zero, eight'),
    );
    const b = s.said('For y equals five x');
    fnLine(s, g, (x) => 5 * x, -0.4, 1.8, { color: 'success' }).draw(b, 0.8);
    s.text('$y = 5x$: $c = 0$, through the origin', {
      x: 640,
      y: 640,
      size: 32,
      color: 'success',
    }).show(s.said('so the line goes through the origin'));
    const c = s.said('For y equals six');
    fnLine(s, g, () => 6, -1, 5, { color: 'brassDeep' }).draw(c, 0.8);
    s.text('$y = 6$: $m = 0$, horizontal', { x: 640, y: 710, size: 32, color: 'brassDeep' }).show(
      s.said('the line is horizontal'),
    );
  },

  // Scene 5: Same gradient, same intercept
  (s) => {
    const opt = { u: 36, x0: -3, x1: 3, y0: -6, y1: 8, T: 240 };
    const g1 = grid(s, { ...opt, L: 420 });
    const g2 = grid(s, { ...opt, L: 1180 });
    s.text('Same gradient', { x: 600, y: 210, size: 36, font: 'jost' }).show(0, 0.4);
    s.text('Same $y$-intercept', { x: 1360, y: 210, size: 36, font: 'jost' }).show(0, 0.4);
    [
      [(x) => 2 * x, -3, 3, 'y = 2x', 'Y equals two x', 1],
      [(x) => 2 * x + 3, -3, 2.5, 'y = 2x + 3', 'two x plus three', 1],
      [(x) => 2 * x - 4, -1, 3, 'y = 2x - 4', 'x minus four', 1],
    ].forEach(([f, a, b, label, words, n], i) => {
      const t = s.said(words, n);
      fnLine(s, g1, f, a, b).draw(t, 0.6);
      s.math(label, { x: 680, y: 320 + i * 60, size: 34, anchor: 'left', color: 'skyDeep' }).show(
        t,
      );
    });
    s.text('parallel', { x: 680, y: 520, size: 34, anchor: 'left', color: 'success' }).show(
      s.said('so they never meet'),
    );
    [
      [(x) => x + 3, -3, 3, 'y = x + 3', 'Y equals x plus three'],
      [(x) => 2 * x + 3, -3, 2.5, 'y = 2x + 3', ['two x plus three', 2]],
      [(x) => 3 - x, -3, 3, 'y = -x + 3', 'negative x plus three'],
    ].forEach(([f, a, b, label, words], i) => {
      const t = Array.isArray(words) ? s.said(words[0], words[1]) : s.said(words);
      fnLine(s, g2, f, a, b, { color: 'brassDeep' }).draw(t, 0.6);
      s.math(label, {
        x: 1440,
        y: 320 + i * 60,
        size: 34,
        anchor: 'left',
        color: 'brassDeep',
      }).show(t);
    });
    pt(s, g2, 0, 3, { color: 'success', r: 13 }).pop(s.said('all cross the y axis at three'));
    s.text('all through $(0, 3)$', {
      x: 1440,
      y: 520,
      size: 34,
      anchor: 'left',
      color: 'success',
    }).show(s.said('all cross the y axis at three'));
  },

  // Scene 6: Rearranging, and the x-intercept
  (s) => {
    s.math('4x + 2y = 10', { x: 640, y: 230, size: 56 }).show(0, 0.4);
    s.math('2y = 10 - 4x', { x: 640, y: 320, size: 52 }).show(
      s.said('two y equals ten minus four x'),
    );
    s.math('y = 5 - 2x', { x: 640, y: 410, size: 52 }).show(s.said('y equals five minus two x'));
    const m = s.math(['m = -2,', 'c = 5'], { x: 640, y: 500, size: 52, color: 'success' });
    m.part(0).show(s.said('So the gradient is negative two'));
    m.part(1).show(s.said('the y-intercept is five'));
    const x0 = s.math(['y = 0\\colon', '4x = 10,', 'x = 2.5'], { x: 640, y: 590, size: 48 });
    x0.part(0).show(s.said('Put y equal to zero'));
    x0.part(1).show(s.said('four x equals ten'));
    x0.part(2).show(s.said('the x-intercept is two and a half'));
    s.math('5 - 2 \\times 2.5 = 0', { x: 640, y: 680, size: 44, color: 'muted' }).show(
      s.said('Check it'),
    );
    const g = grid(s, { L: 1100, T: 200, u: 60, x0: -1, x1: 4, y0: -2, y1: 6 });
    fnLine(s, g, (x) => 5 - 2 * x, -0.5, 3.5).draw(s.said('So the gradient is negative two'), 1);
    pt(s, g, 0, 5, { color: 'brassDeep' }).pop(s.said('the y-intercept is five'));
    pt(s, g, 2.5, 0, { color: 'success' }).pop(s.said('the x-intercept is two and a half'));
  },

  // Scene 7: The boots: steeper, and level
  (s) => {
    const g = savingsGrid(s);
    fnLine(s, g, bassel, 0, 8).show(0, 0.4);
    fnLine(s, g, ayten, 0, 8, { color: 'brassDeep' }).show(0, 0.4);
    s.text('Bassel: gradient 25 pounds a week', {
      x: 1330,
      y: 290,
      size: 32,
      anchor: 'left',
      color: 'skyDeep',
    }).show(s.said("Bassel's gradient is twenty-five pounds a week"));
    const yi = s.said("Ayten's y-intercept is higher");
    pt(s, g, 0, 100, { color: 'brassDeep' }).pop(yi);
    s.text('Ayten: $y$-intercept 100', {
      x: 1330,
      y: 350,
      size: 32,
      anchor: 'left',
      color: 'brassDeep',
    }).show(yi);
    s.math('25w + 40 = 10w + 100', { x: 1330, y: 440, size: 40, anchor: 'left' }).show(
      s.said('They draw level when'),
    );
    const w = s.math(['15w = 60,', 'w = 4'], { x: 1330, y: 510, size: 40, anchor: 'left' });
    w.part(0).show(s.said('So fifteen w equals sixty'));
    w.part(1).show(s.said('and w is four'));
    const both = s.said('both of them have one hundred and forty pounds');
    pt(s, g, 4, 140, { color: 'success', r: 14 }).pop(both);
    s.text('both 140 pounds', { x: 1330, y: 580, size: 36, anchor: 'left', color: 'success' }).show(
      both,
    );
  },

  // Scene 8: Your turn, and summary
  (s) => {
    s.text('Your turn', { x: 960, y: 140, font: 'jost', size: 52 }).show(0, 0.4);
    s.math('w = 60 - 4t', { x: 960, y: 240, size: 64 }).show(
      s.said('where w equals sixty minus four t'),
    );
    s.text('Gradient? $y$-intercept? What do they mean?', { x: 960, y: 320, size: 36 }).show(
      s.said('What are the gradient and the y-intercept'),
    );
    s.text('Pause the video', { x: 960, y: 390, size: 38, color: 'brassDeep', font: 'jost' }).show(
      s.said('Pause the video'),
    );
    s.text('gradient $-4$: 4 litres flow out each minute', {
      x: 960,
      y: 470,
      size: 36,
      color: 'success',
    }).show(s.said('The gradient is negative four'));
    s.text('$y$-intercept 60: the water at the start', {
      x: 960,
      y: 535,
      size: 36,
      color: 'success',
    }).show(s.said('The y-intercept is sixty'));
    s.text('$x$-intercept 15: empty after 15 minutes', {
      x: 960,
      y: 600,
      size: 36,
      color: 'success',
    }).show(s.said('The x-intercept is fifteen'));
    s.text('$y = mx + c$: $m$ is the gradient, $c$ is the $y$-intercept', {
      x: 960,
      y: 690,
      size: 38,
      font: 'jost',
    }).show(s.said('In y equals m x plus c'));
    s.compassArc(960, 770, 22, s.said('c is the y-intercept'), 0.8);
  },
]);
