/* Scenes for "Using the nth term: part 2" (Year 8, lesson 9.3). One function per scene of
 * script.md; a step that goes with words takes its time from them (s.said), so it appears when
 * the voice says them. Every term and difference shown is computed and checked before it is
 * drawn. Rendered by tooling/lesson-video. */
/* global lessonVideo */

const terms = (f, n) => Array.from({ length: n }, (_, i) => f(i + 1));
const diffs = (t) => t.slice(1).map((v, i) => v - t[i]);
const expect = (got, want) => {
  if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`terms ${got} not ${want}`);
};

// Every sequence the video shows, checked.
const mosaic = terms((n) => n * n + 8, 5);
expect(mosaic, [9, 12, 17, 24, 33]);
expect(diffs(mosaic), [3, 5, 7, 9]);
expect(diffs(diffs(mosaic)), [2, 2, 2]);
expect(
  terms((n) => n * n + 9, 3),
  [10, 13, 18],
);
expect(
  terms((n) => n ** 3, 4),
  [1, 8, 27, 64],
);
expect(
  terms((n) => n * n - 3, 4),
  [-2, 1, 6, 13],
);
expect(diffs([7, 10, 13, 16]), [3, 3, 3]);
expect(diffs([2, 6, 12, 20]), [4, 6, 8]);
expect(diffs(diffs([2, 6, 12, 20])), [2, 2]);
expect(diffs([3, 6, 12, 24]), [3, 6, 12]);
expect(diffs(diffs([3, 6, 12, 24])), [3, 6]);
expect(terms((n) => n * n + 8, 8).slice(6), [57, 72]);
expect(
  terms((n) => n * n + 5, 5),
  [6, 9, 14, 21, 30],
);
if (100 + 8 !== 108 || 15 * 15 + 8 !== 233 || 6 * 6 + 8 !== 44 || 52 > 64 || 52 < 49)
  throw new Error('mosaic');
if (Number.isInteger(Math.sqrt(145))) throw new Error('145');

// A term in a box; the label is KaTeX.
const term = (s, v, x, y, o = {}) =>
  s.box({ x, y, w: o.w || 120, h: 80, label: String(v), size: 42, ...o });
const tick = (s, x, y, t) =>
  s
    .path(`M ${x - 14} ${y} L ${x - 4} ${y + 11} L ${x + 16} ${y - 13}`, {
      color: 'success',
      width: 4,
    })
    .draw(t, 0.3);
// A line in two parts: the working at t0, the result at t1 (a result shows when it is said).
const two = (s, parts, o, t0, t1) => {
  const m = s.math(parts, o);
  m.part(0).show(t0);
  m.part(1).show(t1);
  return m;
};
// A line drawn through a wrong rule.
const strike = (s, item, t) => {
  const b = s.bounds(item);
  return s
    .line(b.x - 8, b.cy, b.x2 + 8, b.cy, {
      allow: 'a line through the rule it marks wrong',
      color: 'danger',
      width: 5,
    })
    .draw(t, 0.4);
};
// Differences between neighbours, written half-way between them.
const diffRow = (s, xs, values, y, at, color, step = 0.25) =>
  values.forEach((d, i) =>
    s.math(`+${d}`, { x: (xs[i] + xs[i + 1]) / 2, y, size: 36, color }).show(at + i * step),
  );
// A table row: a label and one value per column.
const COLS = [720, 900, 1080, 1260, 1440];
const row = (s, name, values, y, at, color = 'ink') => {
  const g = s.group();
  if (name) s.text(name, { parent: g, x: 600, y, anchor: 'right', size: 34, color: 'muted' });
  values.forEach((v, i) => s.math(String(v), { parent: g, x: COLS[i], y, size: 40, color }));
  g.show(at);
  return g;
};
// Pattern n of the mosaic: an n by n square of tiles and two tiles out from each corner,
// along the diagonal. n² + 8 tiles in all.
const pattern = (s, n, cx, cy, c, at) => {
  const g = s.group();
  const off = (n - 1) / 2;
  const cell = (i, j, corner) =>
    s.rect(cx + (i - off) * c - c / 2 + 2, cy + (j - off) * c - c / 2 + 2, c - 4, c - 4, {
      parent: g,
      radius: 4,
      width: 2,
      color: corner ? 'brassDeep' : 'skyDeep',
      fill: corner ? 'surface' : 'tile',
    });
  for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) cell(i, j, false);
  for (const k of [1, 2]) {
    cell(-k, -k, true);
    cell(n - 1 + k, -k, true);
    cell(-k, n - 1 + k, true);
    cell(n - 1 + k, n - 1 + k, true);
  }
  g.show(at);
  return g;
};

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Using the nth term: part 2', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    const p1 = s.said('Pattern one is a single tile');
    pattern(s, 1, 640, 430, 40, p1);
    s.text('Pattern 1', { x: 640, y: 600, size: 30, color: 'muted' }).show(p1);
    const p2 = s.said('pattern two is a two by two square');
    pattern(s, 2, 960, 430, 40, p2);
    s.text('Pattern 2', { x: 960, y: 600, size: 30, color: 'muted' }).show(p2);
    pattern(s, 3, 1300, 430, 32, s.said('with the same corners'));
    s.text('Pattern 3', { x: 1300, y: 600, size: 30, color: 'muted' }).show(
      s.said('with the same corners'),
    );
    s.text('Salma: 233 tiles. One pattern, none left over?', {
      x: 960,
      y: 700,
      size: 36,
      color: 'brassDeep',
    }).show(s.said('two hundred and thirty-three tiles'));
    s.text('Youssef: building them all…', { x: 960, y: 770, size: 32, color: 'muted' }).show(
      s.said('build them all'),
    );
  },

  // Scene 2: Second differences
  (s) => {
    s.text('Second differences', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const xs = [600, 780, 960, 1140, 1320];
    const said = ['Count the tiles', 'twelve', 'seventeen', 'twenty-four', 'thirty-three'];
    mosaic.forEach((v, i) => term(s, v, xs[i], 290).show(s.said(said[i])));
    const first = s.said('called the first differences');
    s.text('First differences', {
      x: 380,
      y: 400,
      anchor: 'right',
      size: 30,
      color: 'skyDeep',
    }).show(first);
    diffRow(s, xs, diffs(mosaic), 400, first + 0.3, 'skyDeep');
    const second = s.said('These are the second differences');
    s.text('Second differences', {
      x: 380,
      y: 500,
      anchor: 'right',
      size: 30,
      color: 'brassDeep',
    }).show(second);
    const xs2 = xs.slice(0, 4).map((x, i) => (x + xs[i + 1]) / 2);
    diffRow(s, xs2, diffs(diffs(mosaic)), 500, s.said('two, two and two'), 'brassDeep');
    const q = s.text('Second differences all the same: a quadratic sequence', {
      x: 960,
      y: 650,
      size: 40,
      font: 'jost',
    });
    const at = s.said('is called a quadratic sequence');
    q.show(at);
    s.underline(q).draw(at + 0.3, 0.4);
    s.text('Its nth term has $n^2$ as the highest power of $n$', { x: 960, y: 760, size: 36 }).show(
      s.said('as the highest power'),
    );
  },

  // Scene 3: Finding n squared plus a number
  (s) => {
    s.text('Finding the nth term', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    row(s, 'Position $n$', [1, 2, 3, 4, 5], 250, 0, 'muted');
    row(s, 'Term', mosaic, 340, 0);
    row(
      s,
      '$n^2$',
      [1, 4, 9, 16, 25],
      430,
      s.said('compare the terms with the square numbers'),
      'skyDeep',
    );
    row(s, '', ['+8', '+8', '+8', '+8', '+8'], 520, s.said('eight more'), 'brassDeep');
    two(
      s,
      ['n\\text{th term} =', 'n^2 + 8'],
      { x: 960, y: 620, size: 48 },
      s.said('So the nth term is'),
      s.said('n squared plus eight'),
    );
    s.text('an $n$ by $n$ square, plus 8 corner tiles', {
      x: 960,
      y: 700,
      size: 32,
      color: 'muted',
    }).show(s.said('which matches the picture'));
    const y = s.text('Youssef: $n^2 + 9 \\to 10, 13, 18, \\dots$', {
      x: 960,
      y: 810,
      size: 38,
      color: 'danger',
    });
    y.show(s.said('Youssef tried'));
    strike(s, y, s.said('a tile left over'));
  },

  // Scene 4: Other nth terms
  (s) => {
    s.text('Other nth terms', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const xs = [760, 940, 1120, 1300];
    const line = (name, values, words, y, w) => {
      s.math(name, { x: 520, y, size: 42 }).show(s.said(words[0]));
      values.forEach((v, i) => term(s, v, xs[i], y, { w }).show(s.said(words[i + 1])));
    };
    line(
      'n^3',
      [1, 8, 27, 64],
      ['For n cubed', 'the terms are one', 'eight', 'twenty-seven', 'sixty-four'],
      270,
    );
    line(
      'n^2 - 3',
      ['-2', 1, 6, 13],
      ['For n squared minus three', 'negative two', 'one, six', 'six', 'thirteen'],
      420,
    );
    line(
      '\\dfrac{n}{5}',
      ['\\tfrac{1}{5}', '\\tfrac{2}{5}', '\\tfrac{3}{5}', '\\dots'],
      ['like n divided by five', 'one fifth', 'two fifths', 'three fifths', 'and so on'],
      570,
    );
    two(
      s,
      ['12\\text{th term} = \\tfrac{12}{5}', '= 2\\tfrac{2}{5}'],
      { x: 960, y: 740, size: 46 },
      s.said('Its twelfth term'),
      s.said('two and two fifths'),
    );
  },

  // Scene 5: Linear, quadratic or neither?
  (s) => {
    s.text('Linear, quadratic or neither?', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const xs = [560, 740, 920, 1100];
    const mid = (k) => xs.slice(0, k).map((x, i) => (x + xs[i + 1]) / 2);
    const seq = (vals, y, words, d1, d2, label, color, labelWords) => {
      const at = s.said(words);
      vals.forEach((v, i) => term(s, v, xs[i], y, { w: 110, h: 70, size: 38 }).show(at + i * 0.3));
      diffRow(s, xs, d1, y + 70, s.said(labelWords[0]), 'skyDeep');
      if (d2) diffRow(s, mid(3), d2, y + 125, s.said(labelWords[1]), 'brassDeep');
      s.text(label, { x: 1380, y, size: 38, font: 'jost', color }).show(s.said(labelWords[2]));
    };
    seq([7, 10, 13, 16], 240, 'In seven, ten', [3, 3, 3], null, 'Linear', 'success', [
      'are all three',
      '',
      'so it is linear',
    ]);
    seq([2, 6, 12, 20], 470, 'In two, six', [4, 6, 8], [2, 2], 'Quadratic', 'skyDeep', [
      'are four, six and eight',
      'the second differences are all two',
      'so it is quadratic',
    ]);
    seq([3, 6, 12, 24], 700, 'In three, six, twelve', [3, 6, 12], [3, 6], 'Neither', 'danger', [
      'are three, six and twelve',
      'the second differences are three and six',
      'so it is neither',
    ]);
  },

  // Scene 6: Is it a term?
  (s) => {
    s.text('Is it a term?', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    s.text('nth term $n^2 + 8$', { x: 960, y: 220, size: 36, color: 'muted' }).show(0);
    s.math('n^2 + 8 = 108', { x: 600, y: 330, size: 42 }).show(s.said('Make an equation'));
    s.math('n^2 = 100', { x: 600, y: 410, size: 42 }).show(
      s.said('so n squared equals one hundred'),
    );
    s.math('n = \\success{10}', { x: 600, y: 490, size: 42 }).show(s.said('is ten'));
    s.text('108 is the 10th term', { x: 600, y: 580, size: 36, color: 'success' }).show(
      s.said('it is the tenth term'),
    );
    s.math('n^2 + 8 = 60', { x: 1320, y: 330, size: 42 }).show(s.said('Now try sixty'));
    s.math('n^2 = 52', { x: 1320, y: 410, size: 42 }).show(s.said('n squared equals fifty-two'));
    s.math('n \\approx \\danger{7.2}', { x: 1320, y: 490, size: 42 }).show(
      s.said('about seven point two'),
    );
    s.text('60 is not a term', { x: 1320, y: 580, size: 36, color: 'danger' }).show(
      s.said('so sixty is not a term'),
    );
    // Number line from 50 to 80, 30 px a unit.
    const X = (v) => 510 + (v - 50) * 30;
    const at = s.said('It falls between');
    const nl = s.group();
    s.line(X(50), 740, X(80), 740, { parent: nl, color: 'ink', width: 3 });
    [50, 60, 70, 80].forEach((v) => {
      s.line(X(v), 730, X(v), 750, { parent: nl, color: 'muted', width: 2 });
      s.text(String(v), { parent: nl, x: X(v), y: 785, size: 28, color: 'muted' });
    });
    nl.show(at);
    [
      [57, '57: 7th term'],
      [72, '72: 8th term'],
    ].forEach(([v, label]) => {
      s.dot(X(v), 740, { r: 9, color: 'success' }).show(at + 0.4);
      s.text(label, { x: X(v), y: 690, size: 30, color: 'success' }).show(at + 0.4);
    });
    s.dot(X(60), 740, { r: 9, color: 'danger' }).show(at + 0.8);
  },

  // Scene 7: Back to the mosaic
  (s) => {
    s.text('Back to the mosaic', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    s.math('n^2 + 8 = 233', { x: 960, y: 270, size: 46 }).show(s.said('She solves'));
    s.math('n^2 = 225', { x: 960, y: 360, size: 46 }).show(
      s.said('so n squared equals two hundred and twenty-five'),
    );
    s.math('n = \\success{15}', { x: 960, y: 450, size: 46 }).show(s.said('is fifteen'));
    const all = s.said('So pattern fifteen uses every single tile');
    s.math('\\text{Pattern } 15:\\ 15^2 + 8 = 233', { x: 940, y: 570, size: 44 }).show(all);
    tick(s, 1270, 570, all + 0.5);
    s.math('\\text{Youssef: pattern } 6,\\ 6^2 + 8 = 44 \\text{ tiles}', {
      x: 960,
      y: 700,
      size: 38,
      color: 'muted',
    }).show(s.said('still building pattern six'));
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['Second differences all the same: quadratic.', 'when the second differences'],
      ['$n^2 +$ a number: compare with the square numbers.', 'To find n squared plus'],
      ['A term only when $n$ is a positive whole number.', 'A number is a term only'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      const y = 230 + i * 110;
      s.dot(214, y, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 240, y, anchor: 'left', size: 36 }).show(at, 0.3);
    });
    const turn = s.said('Here is your challenge');
    list.hide(turn - 0.4, 0.3);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 330, w: 1300, h: 220, radius: 28, color: 'line', stroke: 2 });
    s.text('Your turn: find the nth term of 6, 9, 14, 21, 30, …', {
      parent: card,
      x: 960,
      y: 295,
      size: 36,
    });
    s.text('Is 150 a term?', { parent: card, x: 960, y: 360, size: 36 });
    card.show(turn, 0.4);
    s.compassArc(1560, 260, 30, s.said('pause the video'), 0.6);
    two(
      s,
      ['n\\text{th term} =', 'n^2 + 5'],
      { x: 960, y: 560, size: 46 },
      s.said('The second differences are all two'),
      s.said('the nth term is n squared plus five'),
    );
    s.math('n^2 = 145,\\ \\text{not a square number}', { x: 960, y: 680, size: 42 }).show(
      s.said('Then n squared equals'),
    );
    const no = s.said('so one hundred and fifty is not a term');
    s.text('150 is not a term', { x: 940, y: 820, size: 40, color: 'success' }).show(no);
    tick(s, 1130, 820, no + 0.4);
  },
]);
