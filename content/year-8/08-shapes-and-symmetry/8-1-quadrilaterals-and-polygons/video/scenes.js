/* Scenes for "Quadrilaterals and polygons" (Year 8, lesson 8.1). One function per scene of
 * script.md; a step that goes with words takes its time from them (s.said), so it appears when
 * the voice says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */

// A closed path through the points, as an SVG path string.
const closed = (pts) => 'M ' + pts.map((p) => p[0] + ' ' + p[1]).join(' L ') + ' Z';
const centre = (pts) => [
  pts.reduce((a, p) => a + p[0], 0) / pts.length,
  pts.reduce((a, p) => a + p[1], 0) / pts.length,
];
// A polygon drawn with a 4 px ink stroke; it turns about its centre.
const shape = (s, pts, o = {}) => {
  const [ox, oy] = o.about || centre(pts);
  return s.path(closed(pts), { width: 4, fill: 'surface', ox, oy, ...o });
};
// The n vertices of a regular polygon, the first at the top.
const regular = (cx, cy, r, n) =>
  Array.from({ length: n }, (_, k) => [
    cx + r * Math.sin((2 * Math.PI * k) / n),
    cy - r * Math.cos((2 * Math.PI * k) / n),
  ]);
// n short ticks across the middle of side a-b: equal sides.
const ticks = (s, a, b, n, o = {}) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const d = [];
  for (let i = 0; i < n; i++) {
    const off = (i - (n - 1) / 2) * 12;
    const c = [m[0] + u[0] * off, m[1] + u[1] * off];
    d.push(`M ${c[0] - u[1] * 14} ${c[1] + u[0] * 14} L ${c[0] + u[1] * 14} ${c[1] - u[0] * 14}`);
  }
  return s.path(d.join(' '), { width: 4, ...o });
};
// n chevrons pointing along side a-b, a third of the way along: parallel sides.
const chevrons = (s, a, b, n, o = {}, at = 0.32) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const d = [];
  for (let i = 0; i < n; i++) {
    const t = L * at + i * 16;
    const p = [a[0] + u[0] * t, a[1] + u[1] * t];
    const k = 13;
    d.push(
      `M ${p[0] - u[0] * k - u[1] * k} ${p[1] - u[1] * k + u[0] * k} L ${p[0]} ${p[1]} L ${p[0] - u[0] * k + u[1] * k} ${p[1] - u[1] * k - u[0] * k}`,
    );
  }
  return s.path(d.join(' '), { width: 4, color: 'skyDeep', ...o });
};
// A right-angle mark at v between the directions to a and b.
const corner = (s, v, a, b, size = 26, o = {}) => {
  const unit = (p) => {
    const L = Math.hypot(p[0] - v[0], p[1] - v[1]);
    return [(p[0] - v[0]) / L, (p[1] - v[1]) / L];
  };
  const ua = unit(a);
  const ub = unit(b);
  const p1 = [v[0] + ua[0] * size, v[1] + ua[1] * size];
  const p2 = [p1[0] + ub[0] * size, p1[1] + ub[1] * size];
  const p3 = [v[0] + ub[0] * size, v[1] + ub[1] * size];
  return s.path(`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`, {
    width: 3,
    color: 'muted',
    ...o,
  });
};
const rect = (cx, cy, w, h) => [
  [cx - w / 2, cy - h / 2],
  [cx + w / 2, cy - h / 2],
  [cx + w / 2, cy + h / 2],
  [cx - w / 2, cy + h / 2],
];

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Quadrilaterals and polygons', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    const tiles = [
      ['says square', rect(480, 470, 200, 200), 'square?', 480],
      [
        'says rhombus',
        [
          [840, 350],
          [925, 470],
          [840, 590],
          [755, 470],
        ],
        'rhombus?',
        840,
      ],
      [
        'says kite',
        [
          [1200, 360],
          [1280, 430],
          [1200, 600],
          [1120, 430],
        ],
        'kite?',
        1200,
      ],
      ['some tiles look', rect(1530, 470, 240, 150), 'rectangle?', 1530],
    ];
    tiles.forEach(([words, pts, name, x]) => {
      const at = s.said(words);
      shape(s, pts, { fill: 'tile' }).pop(at);
      s.text(name, { x, y: 660, size: 34, color: 'muted' }).show(at + 0.3);
    });
    const q = s
      .text('Rhombus or square? Kite or rhombus?', { x: 960, y: 820, font: 'jost', size: 44 })
      .show(s.said('How can you tell'));
    s.underline(q).draw(s.said('the clues that prove'), 0.6);
  },

  // Scene 2: Naming polygons
  (s) => {
    s.text('Polygons', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const rows = s.group();
    const names = [
      ['Three sides make', 'triangle'],
      ['Four make a', 'quadrilateral'],
      ['the pentagon', 'pentagon'],
      ['the hexagon', 'hexagon'],
      ['the heptagon', 'heptagon'],
      ['the octagon', 'octagon'],
      ['the nonagon', 'nonagon'],
      ['the decagon', 'decagon'],
    ];
    names.forEach(([words, name], i) => {
      const n = i + 3;
      const x = [600, 840, 1080, 1320][i % 4];
      const y = i < 4 ? 290 : 560;
      const at = s.said(words);
      const pts = n === 4 ? rect(x, y, 120, 120) : regular(x, y + (n === 3 ? 12 : 0), 80, n);
      shape(s, pts, { parent: rows, fill: 'tile' }).pop(at);
      s.text(name, { parent: rows, x, y: y + 125, size: 32 }).show(at + 0.2);
      s.text(n + ' sides', { parent: rows, x, y: y + 165, size: 28, color: 'muted' }).show(
        at + 0.2,
      );
    });
    const reg = s.said('A polygon is regular');
    rows.hide(reg - 0.4, 0.4);
    shape(s, regular(680, 440, 140, 6), { fill: 'successSoft', color: 'success' }).show(reg);
    s.text('regular', { x: 680, y: 640, font: 'jost', size: 40, color: 'success' }).show(reg);
    const irr = [
      [1240, 300],
      [1400, 370],
      [1370, 560],
      [1240, 580],
      [1090, 520],
      [1120, 360],
    ];
    const bad = s.said('the polygon is irregular');
    shape(s, irr, { fill: 'dangerSoft', color: 'danger' }).show(bad - 0.6);
    s.text('irregular', { x: 1240, y: 640, font: 'jost', size: 40, color: 'danger' }).show(bad);
    s.text('Regular: equal sides and equal angles', {
      x: 960,
      y: 740,
      font: 'jost',
      size: 40,
    }).show(s.said('all its sides are equal'));
  },

  // Scene 3: Marks and the angle sum
  (s) => {
    const marks = s.group();
    const P = [
      [520, 520],
      [860, 520],
      [930, 320],
      [590, 320],
    ];
    shape(s, P, { parent: marks }).show(0);
    const L = [
      [1200, 300],
      [1200, 520],
      [1420, 520],
    ];
    s.path(`M ${L[0][0]} ${L[0][1]} L ${L[1][0]} ${L[1][1]} L ${L[2][0]} ${L[2][1]}`, {
      parent: marks,
      width: 4,
    }).show(0);
    const tk = s.said('small ticks show');
    ticks(s, P[0], P[1], 1, { parent: marks }).show(tk);
    ticks(s, P[3], P[2], 1, { parent: marks }).show(tk);
    ticks(s, P[1], P[2], 2, { parent: marks }).show(tk + 0.3);
    ticks(s, P[0], P[3], 2, { parent: marks }).show(tk + 0.3);
    s.text('equal sides', { parent: marks, x: 720, y: 600, size: 34 }).show(tk + 0.5);
    const ar = s.said('Matching arrows');
    chevrons(s, P[0], P[1], 1, { parent: marks }).show(ar);
    chevrons(s, P[3], P[2], 1, { parent: marks }).show(ar);
    chevrons(s, P[0], P[3], 2, { parent: marks }, 0.78).show(ar + 0.3);
    chevrons(s, P[1], P[2], 2, { parent: marks }, 0.78).show(ar + 0.3);
    s.text('parallel sides', { parent: marks, x: 720, y: 660, size: 34, color: 'skyDeep' }).show(
      ar + 0.5,
    );
    const sq = s.said('A small square');
    corner(s, L[1], L[0], L[2], 36, { parent: marks }).show(sq);
    s.text('right angle', { parent: marks, x: 1310, y: 600, size: 34 }).show(sq + 0.3);

    const diag = s.said('Now draw a diagonal');
    marks.hide(diag - 0.4, 0.4);
    const A = [600, 620];
    const B = [1180, 680];
    const C = [1340, 300];
    const D = [760, 240];
    const two = s.said('two triangles');
    s.path(closed([A, B, C]), { fill: 'successSoft', stroke: null }).show(two);
    s.path(closed([A, C, D]), { fill: 'tile', stroke: null }).show(two + 0.3);
    shape(s, [A, B, C, D], { fill: 'none' }).show(diag);
    s.line(A[0], A[1], C[0], C[1], { color: 'brass', width: 4, dash: '16 12' }).draw(
      diag + 0.5,
      0.8,
    );
    [
      ['A', 565, 640],
      ['B', 1210, 715],
      ['C', 1380, 290],
      ['D', 735, 205],
    ].forEach(([t, x, y]) => s.text(t, { x, y, font: 'jost', size: 40 }).show(diag));
    const deg = s.said('one hundred and eighty');
    s.text('180°', { x: 1040, y: 540, font: 'jost', size: 44, color: 'success' }).show(deg);
    s.text('180°', { x: 900, y: 380, font: 'jost', size: 44, color: 'skyDeep' }).show(deg + 0.3);
    const sum = s.text(['180° + 180°', '= 360°'], { x: 960, y: 860, font: 'jost', size: 56 });
    sum.part(0).show(s.said('So the four angles'));
    const total = s.said('three hundred and sixty');
    sum.part(1).show(total);
    s.boxAround(sum, { color: 'line', pad: 20, radius: 20 }).show(total + 0.3);
  },

  // Scene 4: The parallelogram family
  (s) => {
    shape(s, [
      [830, 270],
      [1050, 270],
      [1090, 170],
      [870, 170],
    ]).show(0);
    s.text('parallelogram', { x: 960, y: 320, size: 34 }).show(0);
    const rightAngles = s.said('four right angles');
    s.arrow('M 880 345 L 700 440').draw(rightAngles, 0.5);
    s.text('four right angles', { x: 740, y: 360, anchor: 'right', size: 30, color: 'muted' }).show(
      rightAngles,
    );
    const rectangle = s.said('it becomes a rectangle');
    shape(s, rect(600, 520, 240, 130)).show(rectangle);
    s.text('rectangle', { x: 600, y: 630, size: 34 }).show(rectangle);
    const equalSides = s.said('all four sides equal');
    s.arrow('M 1040 345 L 1220 440').draw(equalSides, 0.5);
    s.text('four equal sides', { x: 1180, y: 360, anchor: 'left', size: 30, color: 'muted' }).show(
      equalSides,
    );
    const rhombus = s.said('it becomes a rhombus');
    shape(s, [
      [1320, 430],
      [1420, 520],
      [1320, 610],
      [1220, 520],
    ]).show(rhombus);
    s.text('rhombus', { x: 1320, y: 660, size: 34 }).show(rhombus);
    const both = s.said('Do both');
    s.arrow('M 690 665 L 875 740').draw(both, 0.5);
    s.arrow('M 1230 695 L 1045 745').draw(both, 0.5);
    const square = shape(s, rect(960, 760, 140, 140)).show(s.said('you get a square'));
    const name = s.text('square', { x: 960, y: 880, size: 34 }).show(s.said('you get a square'));
    const every = s.said('every square is a rectangle');
    square.color(every, 'brass').pulse(every + 0.3, 1.08);
    s.boxAround([square, name], { pad: 18, radius: 20 }).draw(s.said('most exact name'), 0.6);
  },

  // Scene 5: Kites, trapeziums and diagonals
  (s) => {
    const row = s.group();
    const K = [
      [520, 280],
      [600, 350],
      [520, 540],
      [440, 350],
    ];
    shape(s, K, { parent: row }).show(0);
    ticks(s, K[0], K[1], 1, { parent: row }).show(s.said('two pairs of equal sides'));
    ticks(s, K[3], K[0], 1, { parent: row }).show(s.said('two pairs of equal sides'));
    ticks(s, K[1], K[2], 2, { parent: row }).show(s.said('each pair sits'));
    ticks(s, K[2], K[3], 2, { parent: row }).show(s.said('each pair sits'));
    s.text('kite', { parent: row, x: 520, y: 600, size: 34 }).show(0);
    const trap = s.said('A trapezium has');
    const T = [
      [840, 480],
      [1080, 480],
      [1030, 320],
      [900, 320],
    ];
    shape(s, T, { parent: row }).show(trap);
    chevrons(s, T[0], T[1], 1, { parent: row }).show(trap + 0.8);
    chevrons(s, T[3], T[2], 1, { parent: row }).show(trap + 0.8);
    s.text('trapezium', { parent: row, x: 960, y: 600, size: 34 }).show(trap);
    const iso = s.said('it is an isosceles trapezium');
    const I = [
      [1280, 480],
      [1520, 480],
      [1460, 320],
      [1340, 320],
    ];
    shape(s, I, { parent: row }).show(iso);
    chevrons(s, I[0], I[1], 1, { parent: row }).show(iso);
    chevrons(s, I[3], I[2], 1, { parent: row }).show(iso);
    ticks(s, I[1], I[2], 1, { parent: row }).show(iso + 0.3);
    ticks(s, I[3], I[0], 1, { parent: row }).show(iso + 0.3);
    s.text('isosceles trapezium', { parent: row, x: 1400, y: 600, size: 34 }).show(iso);

    const clues = s.said('The diagonals are');
    row.hide(clues - 0.4, 0.4);
    const shapes = [
      ['In a rectangle', rect(480, 400, 220, 130), ['equal'], false],
      [
        'In a rhombus',
        [
          [800, 290],
          [890, 400],
          [800, 510],
          [710, 400],
        ],
        ['cut in half', 'at right angles'],
        true,
      ],
      [
        'In a kite',
        [
          [1120, 290],
          [1200, 360],
          [1120, 520],
          [1040, 360],
        ],
        ['at right angles', 'one cut in half'],
        true,
      ],
      ['In a square', rect(1440, 400, 180, 180), ['all three'], true],
    ];
    shapes.forEach(([words, P, caption, right], i) => {
      const x = [480, 800, 1120, 1440][i];
      const at = s.said(words);
      shape(s, P).show(clues);
      s.line(P[0][0], P[0][1], P[2][0], P[2][1], { color: 'skyDeep', width: 4 }).draw(at, 0.5);
      s.line(P[1][0], P[1][1], P[3][0], P[3][1], { color: 'skyDeep', width: 4 }).draw(
        at + 0.3,
        0.5,
      );
      if (right) {
        const d1 = [P[2][0] - P[0][0], P[2][1] - P[0][1]];
        const d2 = [P[3][0] - P[1][0], P[3][1] - P[1][1]];
        const den = d1[0] * d2[1] - d1[1] * d2[0];
        const t = ((P[1][0] - P[0][0]) * d2[1] - (P[1][1] - P[0][1]) * d2[0]) / den;
        const X = [P[0][0] + d1[0] * t, P[0][1] + d1[1] * t];
        corner(s, X, P[0], P[1], 20, { color: 'brassDeep' }).show(at + 0.8);
      }
      caption.forEach((c, j) =>
        s.text(c, { x, y: 600 + j * 45, size: 30 }).show(at + 0.6 + j * 0.8),
      );
    });
  },

  // Scene 6: Symmetry
  (s) => {
    const fold = s.group();
    shape(s, rect(520, 400, 260, 150), { parent: fold }).show(0);
    const kite = [
      [960, 280],
      [1040, 350],
      [960, 540],
      [880, 350],
    ];
    shape(s, kite, { parent: fold }).show(0);
    const para = [
      [1270, 470],
      [1470, 470],
      [1530, 330],
      [1330, 330],
    ];
    shape(s, para, { parent: fold }).show(0);
    const dash = { parent: fold, color: 'brassDeep', width: 4, dash: '14 10' };
    const two = s.said('A rectangle has two');
    s.line(520, 290, 520, 510, dash).show(two);
    s.line(360, 400, 680, 400, dash).show(two + 0.4);
    s.text('2 lines', { parent: fold, x: 520, y: 600, size: 34 }).show(two + 0.6);
    const one = s.said('A kite has one');
    s.line(960, 250, 960, 570, dash).show(one);
    s.text('1 line', { parent: fold, x: 960, y: 600, size: 34 }).show(one + 0.4);
    const none = s.said('A parallelogram has none');
    s.text('no lines', { parent: fold, x: 1400, y: 600, size: 34 }).show(none + 0.4);

    const turn = s.said('Now turn a shape');
    fold.hide(turn - 0.4, 0.4);
    const spin = s.group();
    const P = [
      [570, 500],
      [770, 500],
      [830, 360],
      [630, 360],
    ];
    shape(s, P, { parent: spin, fill: 'tile' }).show(turn);
    const copy = shape(s, P, { parent: spin, fill: 'none', color: 'brass', dash: '14 10' }).show(
      turn,
    );
    const count = s.said('Count how many times');
    copy.rotate(count, 180, 1.4).rotate(count + 2.2, 360, 1.4);
    s.dot(700, 430, { parent: spin, r: 8, color: 'brassDeep' }).show(turn);
    s.text('order 2', { parent: spin, x: 700, y: 620, font: 'jost', size: 40 }).show(
      s.said('order is two'),
    );
    const K = [
      [1240, 310],
      [1320, 380],
      [1240, 570],
      [1160, 380],
    ];
    shape(s, K, { parent: spin, fill: 'tile', about: [1240, 440] }).show(turn);
    const kcopy = shape(s, K, {
      parent: spin,
      fill: 'none',
      color: 'brass',
      dash: '14 10',
      about: [1240, 440],
    }).show(turn);
    kcopy.rotate(s.said('A kite fits'), 360, 2.4);
    s.dot(1240, 440, { parent: spin, r: 8, color: 'brassDeep' }).show(turn);
    s.text('order 1', { parent: spin, x: 1240, y: 640, font: 'jost', size: 40 }).show(
      s.said('order is one'),
    );

    const reg = s.said('A regular polygon has');
    spin.hide(reg - 0.4, 0.4);
    const H = regular(960, 430, 190, 6);
    const hexWords = s.said('A regular hexagon');
    shape(s, H, { fill: 'tile' }).show(reg);
    for (let k = 0; k < 3; k++) {
      const a = H[k];
      const b = H[k + 3];
      const u = [(b[0] - a[0]) / 380, (b[1] - a[1]) / 380];
      s.line(a[0] - u[0] * 24, a[1] - u[1] * 24, b[0] + u[0] * 24, b[1] + u[1] * 24, {
        color: 'brassDeep',
        width: 4,
        dash: '14 10',
      }).show(hexWords + k * 0.3);
      const m1 = [(H[k][0] + H[k + 1][0]) / 2, (H[k][1] + H[k + 1][1]) / 2];
      const m2 = [(H[k + 3][0] + H[(k + 4) % 6][0]) / 2, (H[k + 3][1] + H[(k + 4) % 6][1]) / 2];
      const L = Math.hypot(m2[0] - m1[0], m2[1] - m1[1]);
      const w = [(m2[0] - m1[0]) / L, (m2[1] - m1[1]) / L];
      s.line(m1[0] - w[0] * 24, m1[1] - w[1] * 24, m2[0] + w[0] * 24, m2[1] + w[1] * 24, {
        color: 'brassDeep',
        width: 4,
        dash: '14 10',
      }).show(hexWords + 0.9 + k * 0.3);
    }
    s.text('6 lines, order 6', { x: 960, y: 700, font: 'jost', size: 44 }).show(
      s.said('six lines'),
    );
  },

  // Scene 7: Worked example on a grid
  (s) => {
    const g = (x, y) => [560 + x * 100, 860 - y * 100];
    for (let x = 0; x <= 7; x++) {
      s.line(g(x, 0)[0], 860, g(x, 5)[0], 360, { color: 'line', width: 2 }).show(0);
      s.text(String(x), { x: g(x, 0)[0], y: 900, size: 28, color: 'muted' }).show(0);
    }
    for (let y = 0; y <= 5; y++) {
      s.line(560, g(0, y)[1], 1260, g(0, y)[1], { color: 'line', width: 2 }).show(0);
      if (y) s.text(String(y), { x: 532, y: g(0, y)[1], size: 28, color: 'muted' }).show(0);
    }
    s.text('Name the shape', { x: 1600, y: 300, font: 'jost', size: 44 }).show(0);
    const A = g(1, 1);
    const B = g(5, 1);
    const C = g(6, 4);
    const D = g(2, 4);
    const fill = s.path(closed([A, B, C, D]), { fill: 'tile', stroke: null });
    const list = s.group();
    const pts = [
      ['Plot A at', A, 'A', [610, 810], 'A(1, 1)'],
      ['B at five', B, 'B', [1110, 810], 'B(5, 1)'],
      ['C at six', C, 'C', [1210, 410], 'C(6, 4)'],
      ['And D at', D, 'D', [710, 410], 'D(2, 4)'],
    ];
    pts.forEach(([words, p, name, l, coords], i) => {
      const at = s.said(words);
      s.dot(p[0], p[1], { r: 11 }).pop(at);
      s.text(name, { x: l[0], y: l[1], font: 'jost', size: 40 }).show(at);
      s.text(coords, { parent: list, x: 1330, y: 400 + i * 70, anchor: 'left', size: 36 }).show(at);
    });
    const moves = s.said('Now count the moves');
    list.hide(moves, 0.3);
    const side = (p, q) => s.line(p[0], p[1], q[0], q[1], { width: 4 }).draw(moves, 0.8);
    const AB = side(A, B);
    const BC = side(B, C);
    const CD = side(D, C);
    const DA = side(A, D);
    const rows = [
      ['A B goes four', 'AB: 4 right', [AB], 'skyDeep'],
      ['so does D C', 'DC: 4 right', [CD], 'skyDeep'],
      ['A D goes one', 'AD: 1 right, 3 up', [DA], 'brassDeep'],
      ['so does B C', 'BC: 1 right, 3 up', [BC], 'brassDeep'],
    ];
    rows.forEach(([words, t, lines, c], i) => {
      const at = s.said(words);
      lines.forEach((l) => l.color(at, c));
      s.text(t, { x: 1330, y: 400 + i * 70, anchor: 'left', size: 34, color: c }).show(at);
    });
    const name = s.said('a parallelogram');
    fill.show(name);
    const answer = s.text('parallelogram', { x: 1560, y: 680, font: 'jost', size: 44 }).show(name);
    s.boxAround(answer, { pad: 16, radius: 16 }).draw(name + 0.3, 0.6);
    const notes = s.text(['no right angle,', 'AD < 4'], {
      x: 1560,
      y: 750,
      size: 28,
      color: 'muted',
    });
    notes.part(0).show(s.said('There is no right angle'));
    notes.part(1).show(s.said('A D is shorter'));
    answer.pulse(s.said('Its exact name'), 1.08);
  },

  // Scene 8: Common mistakes and summary
  (s) => {
    s.text('Watch out', { x: 960, y: 140, font: 'jost', size: 56 }).show(0);
    const watch = s.group();
    const rows = [
      ['A rhombus that is not a square', 'A rhombus that is not a square is not regular.'],
      ['A square standing', 'A square on its corner is still a square.'],
      ['And the lowest order', 'The lowest order of rotational symmetry is 1.'],
    ];
    rows.forEach(([words, t], i) => {
      s.text(t, { parent: watch, x: 260, y: 300 + i * 120, anchor: 'left', size: 38 }).show(
        s.said(words),
      );
    });
    shape(
      s,
      [
        [1400, 255],
        [1470, 300],
        [1400, 345],
        [1330, 300],
      ],
      { parent: watch, fill: 'tile' },
    ).show(s.said('A rhombus that is not a square') + 0.4);
    shape(s, regular(1400, 420, 50, 4), { parent: watch, fill: 'tile' }).show(
      s.said('A square standing') + 0.4,
    );
    s.text('order 1, not 0', {
      parent: watch,
      x: 1400,
      y: 540,
      font: 'jost',
      size: 38,
      color: 'brassDeep',
    }).show(s.said('not zero'));

    const recap = s.said('Name a polygon by');
    watch.hide(recap - 0.5, 0.4);
    const list = s.group();
    [
      ['Name a polygon by', 'Name a polygon by its number of sides.'],
      ['add up to three hundred', 'The angles of a quadrilateral add up to 360°.'],
      ['diagonals and symmetry', 'Sides, angles, diagonals, symmetry: the most exact name.'],
    ].forEach(([words, t], i) => {
      const at = s.said(words);
      s.text(t, { parent: list, x: 260, y: 300 + i * 110, anchor: 'left', size: 38 }).show(at);
      s.line(260, 355 + i * 110, 1500, 355 + i * 110, {
        parent: list,
        color: 'line',
        width: 2,
        layer: 'under',
      }).draw(at, 0.5);
    });
    const turn = s.said('Now your turn');
    list.hide(turn - 0.3, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 520, w: 1240, h: 240, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: one pair of parallel sides and one line of symmetry.', {
      parent: card,
      x: 960,
      y: 480,
      font: 'jost',
      size: 44,
    });
    s.text('Which quadrilateral is it?', { parent: card, x: 960, y: 570, font: 'jost', size: 44 });
    card.show(turn, 0.3);
    const pause = s.group();
    s.line(950, 800, 950, 836, { parent: pause, color: 'muted', width: 6 });
    s.line(970, 800, 970, 836, { parent: pause, color: 'muted', width: 6 });
    const at = s.said('Pause the video');
    pause.show(at, 0.3);
    s.compassArc(960, 818, 40, at, 0.6);
  },
]);
