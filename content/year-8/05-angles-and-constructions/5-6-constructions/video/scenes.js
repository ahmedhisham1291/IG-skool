/* Scenes for "Constructions" (Year 8, lesson 5.6). One function per scene of script.md; a step
 * that goes with words takes its time from them (s.said), so it appears when the voice says them.
 * Rendered by tooling/lesson-video. */
/* global lessonVideo */
const pt = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const toward = (c, t) => Math.atan2(t[1] - c[1], t[0] - c[0]);
const arcD = (c, r, a0, a1) => {
  const p = pt(c, r, a0);
  const q = pt(c, r, a1);
  return `M ${p[0].toFixed(1)} ${p[1].toFixed(1)} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
};
// A compass arc centred at c through the point t, spanning `span` radians each side of t.
const arcAt = (s, c, r, t, span = 0.3, o = {}) =>
  s.path(arcD(c, r, toward(c, t) - span, toward(c, t) + span), {
    color: 'skyDeep',
    width: 4,
    ...o,
  });
const meet = (c1, r1, c2, r2) => {
  const d = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]);
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(r1 * r1 - a * a);
  const e = [(c2[0] - c1[0]) / d, (c2[1] - c1[1]) / d];
  const m = [c1[0] + a * e[0], c1[1] + a * e[1]];
  return [
    [m[0] + h * e[1], m[1] - h * e[0]],
    [m[0] - h * e[1], m[1] + h * e[0]],
  ];
};
const label = (s, t, x, y, o = {}) => s.math(t, { x, y, size: 52, ...o });
const title = (s, t) => s.text(t, { x: 960, y: 96, font: 'jost', size: 56 }).show(0, 0.3);
const note = (s, t, y, o = {}) =>
  s.math(t, { x: 1440, y, size: 44, anchor: 'left', color: 'muted', ...o });
// A right-angle mark at f, along the unit directions u and v.
const square = (s, f, u, v, k = 28) =>
  s.path(
    `M ${f[0] + u[0] * k} ${f[1] + u[1] * k} L ${f[0] + (u[0] + v[0]) * k} ${f[1] + (u[1] + v[1]) * k} L ${f[0] + v[0] * k} ${f[1] + v[1] * k}`,
    { color: 'brassDeep', width: 3 },
  );
const tick = (s, x, y, o = {}) =>
  s.line(x, y - 16, x, y + 16, { color: 'brassDeep', width: 3, ...o });

lessonVideo([
  // Scene 1: Hook
  (s) => {
    title(s, 'A path between two palm trees');
    const trees = [
      [700, 560],
      [1220, 560],
    ];
    trees.forEach(([x, y]) => {
      s.circle(x, y, 44, { color: 'success', width: 4, fill: 'successSoft' }).show(0, 0.3);
      s.text('palm tree', { x, y: y + 90, size: 32, color: 'muted' }).show(0, 0.3);
    });
    const same = s.said('the same distance from both trees');
    s.dashed(960, 240, 960, 860, same, 1.2);
    s.line(960, 380, 736, 540, { color: 'skyDeep', width: 3 }).draw(same + 1.2, 0.5);
    s.line(960, 380, 1184, 540, { color: 'skyDeep', width: 3 }).draw(same + 1.2, 0.5);
    s.text('equal', { x: 1090, y: 420, size: 32, color: 'skyDeep' }).show(same + 1.7);
    const right = s.said('at a right angle');
    s.line(744, 560, 1176, 560, { width: 3 }).draw(right, 0.6);
    square(s, [960, 560], [1, 0], [0, -1]).draw(right + 0.6, 0.3);
    s.text('Only a ruler and compasses', { x: 960, y: 960, size: 40 }).show(s.said('only a ruler'));
    s.text('Five constructions, and why they work', {
      x: 960,
      y: 180,
      size: 36,
      color: 'brassDeep',
    }).show(s.said('Today we learn five constructions'));
  },

  // Scene 2: The perpendicular bisector
  (s) => {
    title(s, 'The perpendicular bisector');
    const A = [600, 540];
    const B = [1160, 540];
    const r = 380;
    const [P, Q] = meet(A, r, B, r);
    s.line(A[0], A[1], B[0], B[1], { width: 4 }).show(0, 0.3);
    s.dot(A[0], A[1]).show(0);
    s.dot(B[0], B[1]).show(0);
    label(s, 'A', 556, 540).show(0);
    label(s, 'B', 1204, 540).show(0);
    const demo = s.group();
    const fixed = s.said('They keep a distance fixed');
    s.circle(A[0], A[1], 300, { parent: demo, color: 'line', width: 3 }).draw(fixed, 1.2);
    const every = s.said('Every point on an arc');
    [-2.2, -1.1].forEach((a, i) => {
      const p = pt(A, 300, a);
      s.line(A[0], A[1], p[0], p[1], { parent: demo, color: 'skyDeep', width: 3 }).draw(
        every + i * 0.4,
        0.4,
      );
      s.dot(p[0], p[1], { parent: demo, color: 'skyDeep' }).pop(every + 0.4 + i * 0.4);
    });
    demo.hide(s.said('Start with a line segment'), 0.4);
    note(s, '\\text{width} > \\tfrac{1}{2}AB', 320).show(s.said('more than half of A B'));
    const fromA = s.said('With the point on A');
    arcAt(s, A, r, P).draw(fromA + 0.6, 0.6);
    arcAt(s, A, r, Q).draw(fromA + 1.6, 0.6);
    const fromB = s.said('Put the point on B');
    arcAt(s, B, r, P).draw(fromB + 0.4, 0.6);
    arcAt(s, B, r, Q).draw(fromB + 1.4, 0.6);
    const cross = s.said('They cross at P and Q');
    s.dot(P[0], P[1], { color: 'skyDeep' }).pop(cross + 0.4);
    s.dot(Q[0], Q[1], { color: 'skyDeep' }).pop(cross + 0.8);
    label(s, 'P', 940, 300).show(cross + 0.4);
    label(s, 'Q', 940, 780).show(cross + 0.8);
    s.line(880, 230, 880, 850, { color: 'brassDeep', width: 4 }).draw(s.said('Join P to Q'), 0.8);
    const half = s.said('in half at the midpoint');
    s.dot(880, 540, { color: 'skyDeep' }).pop(half);
    tick(s, 740, 540).show(half + 0.4);
    tick(s, 1020, 540).show(half + 0.4);
    label(s, 'M', 838, 592).show(half + 0.8);
    note(s, 'AM = MB', 460).show(half + 0.8);
    const right = s.said('meets A B at a right angle');
    square(s, [880, 540], [1, 0], [0, -1]).draw(right + 0.6, 0.3);
    note(s, '\\text{angle at } M = 90^\\circ', 600).show(right + 0.6);
  },

  // Scene 3: The angle bisector
  (s) => {
    title(s, 'The angle bisector');
    const O = [600, 780];
    const ua = [1, 0];
    const th = (70 * Math.PI) / 180;
    const ub = [Math.cos(th), -Math.sin(th)];
    const r1 = 300;
    const r2 = 260;
    const X = [O[0] + r1 * ua[0], O[1]];
    const Y = [O[0] + r1 * ub[0], O[1] + r1 * ub[1]];
    const C = meet(X, r2, Y, r2).sort((p, q) => p[1] - q[1])[0];
    s.line(O[0], O[1], 1300, 780, { width: 4 }).show(0, 0.3);
    s.line(O[0], O[1], O[0] + 620 * ub[0], O[1] + 620 * ub[1], { width: 4 }).show(0, 0.3);
    s.dot(O[0], O[1]).show(0);
    label(s, 'O', 572, 820).show(0);
    label(s, 'A', 1340, 780).show(0);
    label(s, 'B', 850, 190).show(0);
    const first = s.said('draw an arc that crosses both arms');
    s.path(arcD(O, r1, -th - 0.12, 0.12), { color: 'skyDeep', width: 4 }).draw(first, 0.8);
    s.dot(X[0], X[1], { color: 'skyDeep' }).pop(first + 0.8);
    s.dot(Y[0], Y[1], { color: 'skyDeep' }).pop(first + 0.8);
    label(s, 'X', 945, 828).show(s.said('at X and Y'));
    label(s, 'Y', 640, 545).show(s.said('at X and Y') + 0.3);
    arcAt(s, X, r2, C).draw(s.said('Then draw an arc from X'), 0.6);
    arcAt(s, Y, r2, C).draw(s.said('draw an arc from Y'), 0.6);
    const cross = s.said('The two arcs cross at C');
    s.dot(C[0], C[1], { color: 'skyDeep' }).pop(cross + 0.5);
    label(s, 'C', 920, 466).show(cross + 0.5);
    const u = [(C[0] - O[0]) / 440, (C[1] - O[1]) / 440];
    s.line(O[0], O[1], O[0] + 800 * u[0], O[1] + 800 * u[1], {
      color: 'brassDeep',
      width: 4,
    }).draw(s.said('Join O to C'), 0.8);
    const equal = s.said('two equal angles');
    s.path(arcD(O, 110, -th, -th / 2), { color: 'brassDeep', width: 3 }).draw(equal, 0.4);
    s.path(arcD(O, 130, -th / 2, 0), { color: 'brassDeep', width: 3 }).draw(equal + 0.4, 0.4);
    note(s, '\\angle AOB = 70^\\circ', 360).show(s.said('is seventy degrees'));
    note(s, '70^\\circ \\div 2 = 35^\\circ', 450).show(s.said('each half is'));
  },

  // Scene 4: Triangles
  (s) => {
    title(s, 'A triangle from three sides');
    const A = [600, 700];
    const B = [1160, 700];
    const [C] = meet(A, 400, B, 480);
    s.text('7 cm, 5 cm, 6 cm', { x: 960, y: 190, size: 40, color: 'muted' }).show(0, 0.3);
    const base = s.said('Draw the longest side');
    s.line(A[0], A[1], B[0], B[1], { width: 4 }).draw(base, 0.8);
    s.dot(A[0], A[1]).pop(base);
    s.dot(B[0], B[1]).pop(base + 0.8);
    label(s, 'A', 556, 700).show(base);
    label(s, 'B', 1204, 700).show(base + 0.8);
    s.text('7 cm', { x: 880, y: 752, size: 36, color: 'muted' }).show(base + 0.8);
    arcAt(s, A, 400, C, 0.35).draw(s.said('draw an arc from A'), 0.6);
    arcAt(s, B, 480, C, 0.3).draw(s.said('draw an arc from B'), 0.6);
    const corner = s.said('The third corner');
    s.dot(C[0], C[1], { color: 'skyDeep' }).pop(corner + 0.6);
    label(s, 'C', 817, 312).show(corner + 0.6);
    const join = s.said('Join it to A and B');
    s.line(A[0], A[1], C[0], C[1], { color: 'brassDeep', width: 4 }).draw(join, 0.5);
    s.line(B[0], B[1], C[0], C[1], { color: 'brassDeep', width: 4 }).draw(join + 0.4, 0.5);
    s.text('5 cm', { x: 640, y: 510, size: 36, color: 'muted' }).show(join + 0.5);
    s.text('6 cm', { x: 1080, y: 510, size: 36, color: 'muted' }).show(join + 0.9);
    note(s, '5 + 6 = 11 > 7', 330, { color: 'success' }).show(s.said('Five plus six is eleven'));
    note(s, '3 + 4 = 7 < 8', 450, { color: 'danger' }).show(
      s.said('Three plus four is only seven'),
    );
    s.text('No triangle', { x: 1440, y: 520, size: 36, anchor: 'left', color: 'danger' }).show(
      s.said('those arcs never meet'),
    );
    s.text('An angle: use a protractor', { x: 960, y: 880, size: 40 }).show(
      s.said('Use a protractor for it'),
    );
  },

  // Scene 5: The perpendicular from a point
  (s) => {
    title(s, 'The perpendicular from a point');
    const P = [900, 300];
    const A = [900 - Math.sqrt(380 * 380 - 260 * 260), 560];
    const B = [900 + Math.sqrt(380 * 380 - 260 * 260), 560];
    const Q = meet(A, 330, B, 330).sort((p, q) => q[1] - p[1])[0];
    s.line(540, 560, 1380, 560, { width: 4 }).show(0, 0.3);
    s.dot(P[0], P[1]).show(0);
    label(s, 'P', 948, 290).show(0);
    const twice = s.said('draw an arc that cuts the line twice');
    arcAt(s, P, 380, A, 0.18).draw(twice, 0.4);
    arcAt(s, P, 380, B, 0.18).draw(twice + 0.5, 0.4);
    const ab = s.said('at A and B');
    s.dot(A[0], A[1], { color: 'skyDeep' }).pop(ab);
    s.dot(B[0], B[1], { color: 'skyDeep' }).pop(ab + 0.3);
    label(s, 'A', 580, 610).show(ab);
    label(s, 'B', 1220, 610).show(ab + 0.3);
    note(s, 'PA = PB', 330).show(ab + 0.6);
    const below = s.said('below the line');
    arcAt(s, A, 330, Q, 0.3).draw(below - 0.6, 0.5);
    arcAt(s, B, 330, Q, 0.3).draw(below, 0.5);
    const cross = s.said('They cross at Q');
    s.dot(Q[0], Q[1], { color: 'skyDeep' }).pop(cross + 0.4);
    label(s, 'Q', 968, 745).show(cross + 0.4);
    s.line(900, 250, 900, 800, { color: 'brassDeep', width: 4 }).draw(s.said('Join P to Q'), 0.8);
    const foot = s.said('It meets the line at F');
    s.dot(900, 560, { color: 'skyDeep' }).pop(foot + 0.6);
    label(s, 'F', 856, 606).show(foot + 0.6);
    square(s, [900, 560], [1, 0], [0, -1]).draw(s.said('at a right angle', 2), 0.3);
    const shortest = s.said('is the shortest distance');
    note(s, 'PF\\ \\text{is shortest}', 450).show(shortest);
    s.line(900, 300, 1100, 560, { color: 'danger', width: 3, dash: '12 10' }).draw(
      shortest + 0.8,
      0.6,
    );
  },

  // Scene 6: The perpendicular at a point
  (s) => {
    title(s, 'The perpendicular at a point');
    const P = [900, 700];
    const A = [680, 700];
    const B = [1120, 700];
    const Q = meet(A, 380, B, 380).sort((p, q) => p[1] - q[1])[0];
    s.line(540, 700, 1380, 700, { width: 4 }).show(0, 0.3);
    s.dot(P[0], P[1]).show(0);
    label(s, 'P', 860, 750).show(0);
    const sides = s.said('draw arcs on both sides');
    s.path(arcD(P, 220, Math.PI - 0.22, Math.PI + 0.22), { color: 'skyDeep', width: 4 }).draw(
      sides,
      0.4,
    );
    s.path(arcD(P, 220, -0.22, 0.22), { color: 'skyDeep', width: 4 }).draw(sides + 0.5, 0.4);
    const ab = s.said('at A and B');
    s.dot(A[0], A[1], { color: 'skyDeep' }).pop(ab);
    s.dot(B[0], B[1], { color: 'skyDeep' }).pop(ab + 0.3);
    label(s, 'A', 636, 750).show(ab);
    label(s, 'B', 1164, 750).show(ab + 0.3);
    const equal = s.said('Now P A equals P B');
    tick(s, 790, 700).show(equal);
    tick(s, 1010, 700).show(equal);
    note(s, 'PA = PB', 330).show(equal);
    const above = s.said('above the line');
    arcAt(s, A, 380, Q, 0.28).draw(above - 0.6, 0.5);
    arcAt(s, B, 380, Q, 0.28).draw(above, 0.5);
    const cross = s.said('They cross at Q');
    s.dot(Q[0], Q[1], { color: 'skyDeep' }).pop(cross + 0.4);
    label(s, 'Q', 990, 395).show(cross + 0.4);
    s.line(900, 330, 900, 760, { color: 'brassDeep', width: 4 }).draw(s.said('Join P to Q'), 0.8);
    const perp = s.said('It is perpendicular to the line');
    square(s, [900, 700], [1, 0], [0, -1]).draw(perp + 0.4, 0.3);
    note(s, '\\text{angle at } P = 90^\\circ', 450).show(perp + 0.4);
  },

  // Scene 7: Why they work
  (s) => {
    title(s, 'Why they work');
    const R = [
      [700, 260],
      [860, 520],
      [700, 780],
      [540, 520],
    ];
    const K = [
      [1200, 260],
      [1340, 400],
      [1200, 780],
      [1060, 400],
    ];
    const poly = (ps) => `M ${ps.map((p) => p.join(' ')).join(' L ')} Z`;
    s.text('Equal arcs give equal sides', { x: 960, y: 180, size: 40, color: 'skyDeep' }).show(
      s.said('Equal arcs give equal sides'),
    );
    const four = s.said('all four sides are one compass width');
    s.path(poly(R), { color: 'ink', width: 4, fill: 'tile' }).draw(four, 1);
    const mids = (ps) =>
      ps.map((p, i) => [(p[0] + ps[(i + 1) % 4][0]) / 2, (p[1] + ps[(i + 1) % 4][1]) / 2]);
    mids(R).forEach(([x, y]) => s.dot(x, y, { r: 7, color: 'brassDeep' }).pop(four + 1));
    s.text('rhombus', { x: 700, y: 840, size: 40 }).show(s.said('So the shape is a rhombus'));
    const diag = s.said('The diagonals of a rhombus');
    s.line(700, 260, 700, 780, { color: 'brassDeep', width: 3 }).draw(diag, 0.6);
    s.line(540, 520, 860, 520, { color: 'brassDeep', width: 3 }).draw(diag + 0.6, 0.6);
    square(s, [700, 520], [1, 0], [0, -1], 24).draw(s.said('at right angles.'), 0.3);
    const pairs = s.said('two equal pairs');
    s.path(poly(K), { color: 'ink', width: 4, fill: 'tile' }).draw(pairs, 1);
    mids(K).forEach(([x, y], i) =>
      s.dot(x, y, { r: 7, color: i === 0 || i === 3 ? 'brassDeep' : 'skyDeep' }).pop(pairs + 1),
    );
    s.text('kite', { x: 1200, y: 840, size: 40 }).show(s.said('So the shape is a kite'));
    const sym = s.said('symmetrical about one diagonal');
    s.line(1200, 260, 1200, 780, { color: 'brassDeep', width: 3 }).draw(sym, 0.6);
    const half = s.said('cuts the angle at the top in half');
    s.path(arcD([1200, 260], 60, Math.PI / 4, Math.PI / 2), { color: 'brassDeep', width: 3 }).draw(
      half,
      0.4,
    );
    s.path(arcD([1200, 260], 76, Math.PI / 2, (3 * Math.PI) / 4), {
      color: 'brassDeep',
      width: 3,
    }).draw(half + 0.4, 0.4);
    s.line(1060, 400, 1340, 400, { color: 'brassDeep', width: 3 }).draw(
      s.said('makes a kite too'),
      0.6,
    );
  },

  // Scene 8: Mistakes and summary
  (s) => {
    title(s, 'Watch out');
    const rows = [
      ['Compasses too narrow: width more than half', 'compasses that are too narrow'],
      ['Same width for the two matching arcs', 'changing the width'],
      ['Construct, do not measure; leave the arcs', 'measuring instead of constructing'],
    ];
    rows.forEach(([t, words], i) => {
      const at = s.said(words);
      s.text(String(i + 1), {
        x: 600,
        y: 260 + i * 110,
        size: 48,
        font: 'jost',
        color: 'brassDeep',
      }).show(at);
      s.text(t, { x: 650, y: 260 + i * 110, size: 38, anchor: 'left' }).show(at);
    });
    const box = s.text('Equal arcs give equal lengths', {
      x: 960,
      y: 680,
      size: 48,
      font: 'jost',
    });
    box.show(s.said('Equal arcs give equal lengths'));
    s.boxAround(box, { color: 'line', pad: 24, radius: 20 }).show(
      s.said('Equal arcs give equal lengths'),
    );
    s.text('Rhombuses and kites do the rest', { x: 960, y: 780, size: 38, color: 'muted' }).show(
      s.said('rhombuses and kites do the rest'),
    );
    s.compassArc(960, 900, 50, s.said('build each one yourself'), 0.8);
  },
]);
