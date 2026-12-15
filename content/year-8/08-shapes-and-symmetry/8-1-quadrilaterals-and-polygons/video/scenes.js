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

// An angle mark at v between the directions to a and b: n thin arcs (equal angles).
const angleArc = (s, v, a, b, n = 1, o = {}) => {
  const ang = (p) => Math.atan2(p[1] - v[1], p[0] - v[0]);
  let a1 = ang(a);
  let a2 = ang(b);
  let d = a2 - a1;
  while (d <= -Math.PI) d += 2 * Math.PI;
  while (d > Math.PI) d -= 2 * Math.PI;
  const parts = [];
  for (let i = 0; i < n; i++) {
    const r = 30 + i * 9;
    const p1 = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
    const p2 = [v[0] + r * Math.cos(a1 + d), v[1] + r * Math.sin(a1 + d)];
    parts.push(`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`);
  }
  return s.path(parts.join(' '), { width: 3, color: 'brassDeep', ...o });
};
// Every side of pts gets n ticks.
const allTicks = (s, pts, n, o) => pts.map((p, i) => ticks(s, p, pts[(i + 1) % pts.length], n, o));
// The four right-angle marks of a rectangle.
const corners = (s, P, o) => P.map((v, i) => corner(s, v, P[(i + 3) % 4], P[(i + 1) % 4], 22, o));
// The lines of symmetry of a regular polygon (vertices V), each a little past the shape.
const symmetryLines = (s, V, o = {}) => {
  const n = V.length;
  const c = centre(V);
  const ends = [];
  for (let k = 0; k < n; k++) {
    const mid = (i) => [
      (V[i % n][0] + V[(i + 1) % n][0]) / 2,
      (V[i % n][1] + V[(i + 1) % n][1]) / 2,
    ];
    // From a vertex to the opposite vertex (n even) or to the middle of the opposite side (n odd).
    if (n % 2) ends.push([V[k], mid(k + (n - 1) / 2)]);
    else if (k < n / 2) ends.push([V[k], V[k + n / 2]], [mid(k), mid(k + n / 2)]);
  }
  return ends.map(([a, b]) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    void c;
    return s.line(a[0] - u[0] * 22, a[1] - u[1] * 22, b[0] + u[0] * 22, b[1] + u[1] * 22, {
      color: 'brassDeep',
      width: 3,
      dash: '12 9',
      ...o,
    });
  });
};

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Quadrilaterals and polygons', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    s.text('Rana', { x: 700, y: 300, font: 'jost', size: 48, color: 'skyDeep' }).show(0);
    s.text('Tarek', { x: 1220, y: 300, font: 'jost', size: 48, color: 'brassDeep' }).show(0);
    s.box({
      x: 960,
      y: 450,
      w: 1000,
      h: 100,
      label: 'Clue 1: four sides, four right angles',
      math: false,
      size: 42,
      color: 'skyDeep',
      textColor: 'ink',
    }).show(s.said("Rana's first clue"));
    const shout = s.said('Tarek shouts square');
    const sq = shape(s, rect(960, 650, 150, 150), { fill: 'tile' }).pop(shout);
    s.text('Tarek: square!', {
      x: 1080,
      y: 650,
      anchor: 'left',
      font: 'jost',
      size: 42,
      color: 'brassDeep',
    }).show(shout + 0.3);
    s.cross(sq, s.said('tells him he is wrong'));
    const q = s
      .text('Which clues prove a square?', { x: 960, y: 860, font: 'jost', size: 48 })
      .show(s.said('which clues prove'));
    s.underline(q).draw(s.said('a square.') + 0.2, 0.6);
  },

  // Scene 2: Naming polygons
  (s) => {
    s.text('Polygons', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const rows = s.group();
    const names = [
      ['Three sides make', 'triangle'],
      ['four make a', 'quadrilateral'],
      ['pentagon', 'pentagon'],
      ['hexagon', 'hexagon'],
      ['heptagon', 'heptagon'],
      ['octagon', 'octagon'],
      ['nonagon', 'nonagon'],
      ['decagon', 'decagon'],
    ];
    names.forEach(([words, name], i) => {
      const n = i + 3;
      const x = [600, 840, 1080, 1320][i % 4];
      const y = i < 4 ? 280 : 540;
      const at = s.said(words);
      const pts = n === 4 ? rect(x, y, 120, 120) : regular(x, y + (n === 3 ? 12 : 0), 78, n);
      shape(s, pts, { parent: rows, fill: 'tile' }).pop(at);
      s.text(name, { parent: rows, x, y: y + 120, size: 30 }).show(at + 0.2);
      s.text(n + ' sides', { parent: rows, x, y: y + 158, size: 28, color: 'muted' }).show(
        at + 0.2,
      );
    });
    s.text('11 sides: hendecagon', { parent: rows, x: 760, y: 800, size: 32 }).show(
      s.said('hendecagon'),
    );
    s.text('12 sides: dodecagon', { parent: rows, x: 1160, y: 800, size: 32 }).show(
      s.said('dodecagon'),
    );
    const reg = s.said('A polygon is regular');
    rows.hide(reg - 0.4, 0.4);
    s.text('Regular: all sides equal and all angles equal', {
      x: 960,
      y: 250,
      font: 'jost',
      size: 42,
    }).show(reg);
    const ball = s.said('classic football');
    shape(s, regular(600, 500, 120, 5), { fill: 'successSoft', color: 'success' }).pop(ball);
    s.text('regular pentagon', { x: 600, y: 680, size: 30, color: 'success' }).show(ball + 0.2);
    shape(s, regular(960, 500, 120, 6), { fill: 'successSoft', color: 'success' }).pop(ball + 0.6);
    s.text('regular hexagon', { x: 960, y: 680, size: 30, color: 'success' }).show(ball + 0.8);
    const rh = s.said('A rhombus that is not');
    const R = [
      [1330, 400],
      [1430, 500],
      [1330, 600],
      [1230, 500],
    ].map(([x, y], i) => (i % 2 ? [x + (i === 1 ? 40 : -40), y] : [x, y]));
    shape(s, R, { fill: 'dangerSoft', color: 'danger' }).pop(rh);
    allTicks(s, R, 1).forEach((t) => t.show(rh + 0.3));
    s.text('not regular', { x: 1330, y: 680, size: 30, color: 'danger' }).show(
      s.said('because its angles'),
    );
  },

  // Scene 3: Symmetry of regular polygons
  (s) => {
    s.text('Symmetry', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const left = s.group();
    const V = regular(620, 470, 180, 5);
    const C = centre(V);
    shape(s, V, { parent: left, fill: 'tile' }).show(0);
    const five = s.said('five of them');
    symmetryLines(s, V, { parent: left }).forEach((l, k) => l.draw(five + k * 0.25, 0.4));
    s.text('5 lines of symmetry', { parent: left, x: 620, y: 700, size: 32 }).show(five + 1.2);
    const turn = s.said('Now turn the pentagon');
    const copy = shape(s, V, {
      parent: left,
      fill: 'none',
      color: 'brass',
      dash: '14 10',
      about: C,
    }).show(turn);
    s.dot(C[0], C[1], { parent: left, r: 8, color: 'brassDeep' }).show(turn);
    const full = s.said('one full turn');
    [turn + 0.8, turn + 1.6, turn + 2.4, full, full + 0.8].forEach((t, k) =>
      copy.rotate(t, 72 * (k + 1), 0.6),
    );
    s.text('order 5', { parent: left, x: 620, y: 755, font: 'jost', size: 36 }).show(
      s.said('for the pentagon it is five'),
    );
    const rule = s.said('For every regular polygon');
    s.text('sides = lines = order', {
      parent: left,
      x: 1320,
      y: 290,
      font: 'jost',
      size: 40,
      color: 'brassDeep',
    }).show(rule);
    const H = regular(1320, 500, 140, 6);
    shape(s, H, { parent: left, fill: 'tile' }).show(rule + 0.3);
    const lines = s.said('the number of lines of symmetry');
    symmetryLines(s, H, { parent: left }).forEach((l, k) => l.draw(lines + k * 0.2, 0.4));
    s.text('6 sides, 6 lines, order 6', { parent: left, x: 1320, y: 700, size: 32 }).show(
      s.said('are all the same'),
    );
    const tarek = s.said('Tarek says');
    left.hide(tarek - 0.3, 0.4);
    const K = [
      [760, 300],
      [850, 390],
      [760, 640],
      [670, 390],
    ];
    shape(s, K, { fill: 'tile', about: [760, 450] }).show(tarek);
    const kc = shape(s, K, {
      fill: 'none',
      color: 'brass',
      dash: '14 10',
      about: [760, 450],
    }).show(tarek);
    kc.rotate(tarek + 0.6, 360, 2.6);
    s.dot(760, 450, { r: 8, color: 'brassDeep' }).show(tarek);
    const zero = s
      .text('Tarek: order 0?', { x: 1240, y: 400, font: 'jost', size: 46, color: 'danger' })
      .show(s.said('has order zero'));
    s.cross(zero, s.said('That last fit'), { r: 60 });
    s.text('lowest order: 1', {
      x: 1240,
      y: 560,
      font: 'jost',
      size: 46,
      color: 'success',
    }).show(s.said('the lowest order is one'));
  },

  // Scene 4: Sides, parallel sides and angles
  (s) => {
    s.text('Sides and angles', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const P = [
      [230, 450],
      [410, 450],
      [450, 310],
      [270, 310],
    ];
    const Rc = rect(750, 380, 240, 140);
    const Rh = [
      [1170, 300],
      [1290, 380],
      [1170, 460],
      [1050, 380],
    ];
    const Sq = rect(1590, 380, 150, 150);
    const panels = [
      ['A parallelogram has', 'parallelogram', 330, P],
      ['A rectangle is', 'rectangle', 750, Rc],
      ['A rhombus has', 'rhombus', 1170, Rh],
      ['A square has', 'square', 1590, Sq],
    ];
    const at = {};
    panels.forEach(([words, name, x, pts]) => {
      at[name] = s.said(words);
      shape(s, pts, { fill: 'tile' }).show(at[name]);
      s.text(name, { x, y: 230, font: 'jost', size: 36 }).show(at[name]);
    });
    const list = (x, t, rows) =>
      rows.forEach((r, i) => s.text(r, { x, y: 540 + i * 46, size: 28 }).show(t + i * 1.2));
    // Parallelogram: both pairs parallel, opposite sides equal, opposite angles equal.
    const pt = s.said('two pairs of parallel sides');
    chevrons(s, P[0], P[1], 1).show(pt);
    chevrons(s, P[3], P[2], 1).show(pt);
    chevrons(s, P[0], P[3], 2, {}, 0.6).show(pt + 0.3);
    chevrons(s, P[1], P[2], 2, {}, 0.6).show(pt + 0.3);
    const ps = s.said('opposite sides equal');
    ticks(s, P[0], P[1], 1, {}).show(ps);
    ticks(s, P[3], P[2], 1, {}).show(ps);
    const pa = s.said('opposite angles equal');
    angleArc(s, P[0], P[1], P[3], 1).show(pa);
    angleArc(s, P[2], P[3], P[1], 1).show(pa);
    angleArc(s, P[1], P[2], P[0], 2).show(pa + 0.3);
    angleArc(s, P[3], P[0], P[2], 2).show(pa + 0.3);
    list(330, pt, ['2 pairs of parallel sides', 'opposite sides equal', 'opposite angles equal']);
    // Rectangle.
    const ra = at.rectangle;
    chevrons(s, Rc[0], Rc[1], 1).show(ra + 0.4);
    chevrons(s, Rc[3], Rc[2], 1).show(ra + 0.4);
    ticks(s, Rc[0], Rc[1], 1).show(ra + 0.6);
    ticks(s, Rc[3], Rc[2], 1).show(ra + 0.6);
    const right = s.said('all right angles');
    corners(s, Rc).forEach((c) => c.show(right));
    list(750, ra, ['2 pairs of parallel sides', 'opposite sides equal', 'all angles 90°']);
    // Rhombus.
    const rb = at.rhombus;
    chevrons(s, Rh[0], Rh[1], 1).show(rb + 0.4);
    chevrons(s, Rh[3], Rh[2], 1).show(rb + 0.4);
    const four = s.said('all four sides are the same length');
    allTicks(s, Rh, 1).forEach((t) => t.show(four));
    list(1170, rb, ['2 pairs of parallel sides', 'all sides equal', 'opposite angles equal']);
    // Square.
    const sa = at.square;
    allTicks(s, Sq, 1).forEach((t) => t.show(sa + 0.4));
    corners(s, Sq).forEach((c) => c.show(s.said('all four angles are right angles')));
    list(1590, sa, ['2 pairs of parallel sides', 'all sides equal', 'all angles 90°']);
  },

  // Scene 5: Kites and trapeziums
  (s) => {
    const kite = s.group({ ox: 480, oy: 410 });
    const K = [
      [480, 260],
      [560, 340],
      [480, 570],
      [400, 340],
    ];
    shape(s, K, { parent: kite, fill: 'tile' }).show(0);
    const name = s.text('kite', { x: 480, y: 650, font: 'jost', size: 38 }).show(0);
    const eq = s.said('two pairs of equal sides');
    ticks(s, K[0], K[1], 1, { parent: kite }).show(eq);
    ticks(s, K[3], K[0], 1, { parent: kite }).show(eq);
    ticks(s, K[1], K[2], 2, { parent: kite }).show(eq + 0.4);
    ticks(s, K[2], K[3], 2, { parent: kite }).show(eq + 0.4);
    const ang = s.said('one pair of equal angles');
    angleArc(s, K[1], K[2], K[0], 1, { parent: kite }).show(ang);
    angleArc(s, K[3], K[0], K[2], 1, { parent: kite }).show(ang);
    const dia = s.said('a diamond');
    kite.rotate(dia, 90, 0.8);
    name.hide(dia, 0.3);
    const dq = s
      .text('diamond?', { x: 480, y: 650, font: 'jost', size: 38, color: 'muted' })
      .show(dia + 0.3);
    const back = s.said('never changes its name');
    kite.rotate(back, 0, 0.8);
    dq.hide(back, 0.3);
    s.text('still a kite', { x: 480, y: 650, font: 'jost', size: 38, color: 'success' }).show(
      back + 0.6,
    );
    const tr = s.said('A trapezium has');
    const T = [
      [840, 500],
      [1100, 500],
      [1040, 340],
      [880, 340],
    ];
    shape(s, T, { fill: 'tile' }).show(tr);
    chevrons(s, T[0], T[1], 1).show(tr + 0.6);
    chevrons(s, T[3], T[2], 1).show(tr + 0.6);
    s.text('trapezium', { x: 970, y: 580, font: 'jost', size: 36 }).show(tr);
    s.text('exactly 1 pair of parallel sides', { x: 970, y: 630, size: 28 }).show(
      s.said('exactly one pair'),
    );
    const iso = s.said('An isosceles trapezium');
    const I = [
      [1310, 500],
      [1570, 500],
      [1500, 340],
      [1380, 340],
    ];
    shape(s, I, { fill: 'tile' }).show(iso);
    chevrons(s, I[0], I[1], 1).show(iso + 0.4);
    chevrons(s, I[3], I[2], 1).show(iso + 0.4);
    s.text('isosceles trapezium', { x: 1440, y: 580, font: 'jost', size: 36 }).show(iso);
    const legs = s.said('other two sides equal');
    ticks(s, I[1], I[2], 1).show(legs);
    ticks(s, I[3], I[0], 1).show(legs);
    s.text('other two sides equal', { x: 1440, y: 630, size: 28 }).show(legs);
    const pairs = s.said('two pairs of equal angles');
    angleArc(s, I[0], I[1], I[3], 1).show(pairs);
    angleArc(s, I[1], I[2], I[0], 1).show(pairs);
    angleArc(s, I[2], I[3], I[1], 2).show(pairs + 0.4);
    angleArc(s, I[3], I[0], I[2], 2).show(pairs + 0.4);
    s.text('2 pairs of equal angles', { x: 1440, y: 676, size: 28 }).show(pairs);
  },

  // Scene 6: The family tree
  (s) => {
    const B = (label, x, y, w = 290) => ({
      x,
      y,
      w,
      item: s.box({ x, y, w, h: 76, label, math: false, size: 38, radius: 14, stroke: 2 }),
    });
    const link = (a, b, t) =>
      s.line(a.x, a.y + 38, b.x, b.y - 38, { color: 'muted', width: 3 }).draw(t, 0.5);
    const Q = B('Quadrilateral', 960, 220);
    Q.item.show(0);
    s.text('the hierarchy (family tree)', { x: 960, y: 120, size: 32, color: 'muted' }).show(
      s.said('called a hierarchy'),
    );
    const tree = s.said('family tree');
    const Ki = B('Kite', 560, 400, 220);
    const Pa = B('Parallelogram', 960, 400);
    const Tr = B('Trapezium', 1360, 400, 250);
    [Ki, Pa, Tr].forEach((b) => {
      b.item.show(tree);
      link(Q, b, tree);
    });
    const Re = B('Rectangle', 1160, 590, 250);
    const rt = s.said('A rectangle is a special');
    Re.item.show(rt);
    const pr = link(Pa, Re, rt);
    const Rh = B('Rhombus', 760, 590, 230);
    const rh = s.said('A rhombus is a special');
    Rh.item.show(rh);
    const pq = link(Pa, Rh, rh);
    const Sq = B('Square', 960, 780, 220);
    const both = s.said('A square is both');
    Sq.item.show(both);
    const s1 = link(Re, Sq, both);
    const s2 = link(Rh, Sq, both);
    const every = s.said('every square is a rectangle');
    [s1, pr].forEach((l) => l.color(every, 'brass'));
    [s2, pq].forEach((l) => l.color(every + 1.2, 'brass'));
    Sq.item.color(every, 'brassDeep');
    link(Ki, Rh, s.said('also a special kite'));
    const Is = B('Isosceles trapezium', 1530, 590, 330);
    const it = s.said('an isosceles trapezium is');
    Is.item.show(it);
    link(Tr, Is, it);
    const up = s.said('It never works upwards');
    ['Never upwards: most', 'rectangles are not squares'].forEach((t, i) =>
      s.text(t, { x: 1530, y: 710 + i * 40, size: 28, color: 'danger' }).show(up),
    );
    const charts = s.said('Some charts count');
    ['Some charts put the', 'parallelogram under the', 'trapezium: follow the chart'].forEach(
      (t, i) => s.text(t, { x: 330, y: 640 + i * 40, size: 28, color: 'muted' }).show(charts),
    );
  },

  // Scene 7: Back in the car
  (s) => {
    s.box({
      x: 960,
      y: 240,
      w: 860,
      h: 90,
      label: 'Clue 1: four sides, four right angles',
      math: false,
      size: 38,
      color: 'skyDeep',
      textColor: 'ink',
    }).show(0);
    s.text('proves: a rectangle', {
      x: 960,
      y: 335,
      font: 'jost',
      size: 40,
      color: 'success',
    }).show(s.said('prove a rectangle'));
    const might = s.said('The shape might be a square');
    const L = rect(700, 520, 400, 150);
    const S = rect(1180, 520, 170, 170);
    const long = shape(s, L, { fill: 'tile' }).show(might);
    corners(s, L).forEach((c) => c.show(might + 0.2));
    shape(s, S, { fill: 'tile' }).show(might + 0.5);
    corners(s, S).forEach((c) => c.show(might + 0.7));
    const sheet = s.said('score sheet');
    long.color(sheet, 'success');
    s.text("Rana's shape", { x: 700, y: 640, size: 32, color: 'success' }).show(sheet);
    const second = s.said('needs a second clue');
    s.box({
      x: 960,
      y: 740,
      w: 640,
      h: 80,
      label: 'Clue 2: four equal sides',
      math: false,
      size: 36,
      color: 'skyDeep',
      textColor: 'ink',
    }).show(second);
    allTicks(s, S, 1).forEach((t) => t.show(s.said('all four sides are equal')));
    const rh = s.said('Four equal sides on their own');
    const R = [
      [1560, 430],
      [1640, 520],
      [1560, 610],
      [1480, 520],
    ];
    shape(s, R, { fill: 'tile' }).show(rh);
    allTicks(s, R, 1).forEach((t) => t.show(rh + 0.3));
    s.text('only a rhombus', { x: 1560, y: 660, size: 30, color: 'muted' }).show(
      s.said('only prove a rhombus'),
    );
    const fin = s
      .text('Clue 1 + Clue 2: a square', {
        x: 960,
        y: 860,
        font: 'jost',
        size: 44,
        color: 'success',
      })
      .show(s.said('the most exact name'));
    s.boxAround(fin, { pad: 14, radius: 14 }).draw(s.said('really prove'), 0.6);
  },

  // Scene 8: Recap and your turn
  (s) => {
    const recap = s.group();
    [
      ['To recap', 'Regular polygon: equal sides and equal angles'],
      ['as many lines of symmetry', 'n sides: n lines of symmetry, order n'],
      ['Describe a quadrilateral', 'Quadrilateral: sides, parallel sides, angles'],
      ['use the family tree', 'Family tree: the most exact name'],
    ].forEach(([words, t], i) => {
      const at = s.said(words);
      s.text(t, { parent: recap, x: 300, y: 250 + i * 110, anchor: 'left', size: 38 }).show(at);
      s.line(300, 300 + i * 110, 1500, 300 + i * 110, {
        parent: recap,
        color: 'line',
        width: 2,
      }).draw(at, 0.5);
    });
    const turn = s.said('Now your turn');
    recap.hide(turn - 0.3, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 330, w: 1200, h: 240, radius: 20, color: 'brass', stroke: 3 });
    s.text("Your turn: Rana's next shape", {
      parent: card,
      x: 960,
      y: 260,
      font: 'jost',
      size: 44,
    });
    s.text('Clue 1: exactly one pair of parallel sides', {
      parent: card,
      x: 960,
      y: 335,
      size: 36,
    });
    s.text('Clue 2: the other two sides are equal', { parent: card, x: 960, y: 395, size: 36 });
    card.show(turn, 0.3);
    const shout = s
      .text('Tarek: square!', { x: 960, y: 520, font: 'jost', size: 42, color: 'brassDeep' })
      .show(s.said('Tarek shouts square again'));
    const pause = s.group();
    s.line(950, 625, 950, 665, { parent: pause, color: 'muted', width: 6 });
    s.line(970, 625, 970, 665, { parent: pause, color: 'muted', width: 6 });
    const at = s.said('Pause the video');
    pause.show(at, 0.3);
    const arc = s.compassArc(960, 645, 46, at, 0.6);
    const out = s.said('so Tarek is out again');
    s.cross(shout, out, { r: 40 });
    const one = s.said('One pair makes a trapezium');
    pause.hide(one - 0.3, 0.3);
    arc.group.hide(one - 0.3, 0.3);
    const I = [
      [620, 740],
      [900, 740],
      [830, 610],
      [690, 610],
    ];
    shape(s, I, { fill: 'tile' }).show(one);
    chevrons(s, I[0], I[1], 1).show(one + 0.3);
    chevrons(s, I[3], I[2], 1).show(one + 0.3);
    const iso = s.said('make it an isosceles trapezium');
    ticks(s, I[1], I[2], 1).show(iso);
    ticks(s, I[3], I[0], 1).show(iso);
    s.text('isosceles trapezium', {
      x: 1260,
      y: 675,
      font: 'jost',
      size: 46,
      color: 'success',
    }).show(iso + 0.4);
  },
]);
