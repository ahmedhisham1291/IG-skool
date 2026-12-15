/* Scenes for "Constructions: part 1" (Year 8, lesson 5.6). One function per scene of script.md;
 * a step that goes with words takes its time from them (s.said), so it appears when the voice
 * says them. Every point is computed from its centre, radius or angle, so each drawing is true
 * to its labels (lengths at 60 px per centimetre). Rendered by tooling/lesson-video. */
/* global lessonVideo */
const CM = 60;
const rad = (d) => (d * Math.PI) / 180;
const pt = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
// A point at distance r from c in the direction d degrees above the horizontal.
const at = (c, r, d) => [c[0] + r * Math.cos(rad(d)), c[1] - r * Math.sin(rad(d))];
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
// The two points where circles (c1, r1) and (c2, r2) cross; the first is above the line c1c2.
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
const seg = (s, p, q, o = {}) => s.line(p[0], p[1], q[0], q[1], { width: 4, ...o });
const label = (s, t, p, o = {}) => s.math(t, { x: p[0], y: p[1], size: 48, ...o });
const title = (s, t) => s.text(t, { x: 960, y: 96, font: 'jost', size: 56 }).show(0, 0.3);
// n short marks across the middle of pq: equal marks show equal lengths.
const ticks = (s, p, q, n, o = {}) => {
  const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
  const v = [-u[1], u[0]];
  const g = s.group(o);
  for (let i = 0; i < n; i += 1) {
    const k = (i - (n - 1) / 2) * 10;
    const c = [m[0] + u[0] * k, m[1] + u[1] * k];
    s.line(c[0] - v[0] * 14, c[1] - v[1] * 14, c[0] + v[0] * 14, c[1] + v[1] * 14, {
      parent: g,
      color: 'brassDeep',
      width: 3,
    });
  }
  return g;
};
// A right-angle mark at f, along the unit directions u and v.
const square = (s, f, u, v, k = 26) =>
  s.path(
    `M ${f[0] + u[0] * k} ${f[1] + u[1] * k} L ${f[0] + (u[0] + v[0]) * k} ${f[1] + (u[1] + v[1]) * k} L ${f[0] + v[0] * k} ${f[1] + v[1] * k}`,
    { color: 'brassDeep', width: 3 },
  );
// A small angle arc at c from direction d0 to d1 (degrees above the horizontal, d0 < d1).
const angleArc = (s, c, r, d0, d1) => {
  const p = at(c, r, d0);
  const q = at(c, r, d1);
  return s.path(`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 0 ${q[0]} ${q[1]}`, {
    color: 'brassDeep',
    width: 3,
  });
};

lessonVideo([
  // Scene 1: Hook
  (s) => {
    title(s, 'Constructions');
    const A = [640, 560];
    const B = [1280, 560];
    const M = [960, 560];
    const house = (p, name, words) => {
      const t = s.said(words);
      s.box({ x: p[0], y: p[1], w: 90, h: 80, radius: 10, stroke: 3, fill: 'surface' }).show(t);
      s.text(name, { x: p[0], y: p[1] + 80, size: 34 }).show(t);
    };
    house(A, "Malak's house", 'Malak lives');
    house(B, "Seif's house", 'Seif lives');
    const same = s.said('the same distance');
    s.dot(M[0], M[1], { color: 'skyDeep', r: 9 }).show(same);
    seg(s, [A[0] + 45, A[1]], [M[0] - 10, M[1]], { color: 'skyDeep', width: 3 }).draw(same, 0.5);
    seg(s, [M[0] + 10, M[1]], [B[0] - 45, B[1]], { color: 'skyDeep', width: 3 }).draw(same, 0.5);
    s.text('halfway', { x: 960, y: 510, size: 32, color: 'skyDeep' }).show(s.said('Halfway'));
    const more = s.said('there are lots more');
    [300, 400, 720, 820].forEach((y, i) =>
      s.text('?', { x: 960, y, font: 'jost', size: 64, color: 'brassDeep' }).show(more + i * 0.2),
    );
  },

  // Scene 2: The perpendicular bisector
  (s) => {
    title(s, 'The perpendicular bisector');
    const A = [600, 560];
    const B = [1240, 560];
    const r = 400;
    const [P, Q] = meet(A, r, B, r);
    const M = [(A[0] + B[0]) / 2, A[1]];
    seg(s, A, B).show(0);
    s.dot(A[0], A[1]).show(0);
    s.dot(B[0], B[1]).show(0);
    label(s, 'A', [A[0] - 40, A[1] + 30]).show(0);
    label(s, 'B', [B[0] + 40, B[1] + 30]).show(0);
    s.text('compass width: more than half of AB', {
      x: 960,
      y: 190,
      size: 34,
      color: 'muted',
    }).show(s.said('more than half of A B'));
    const fromA = s.said('With the point on A');
    arcAt(s, A, r, P, 0.28).draw(fromA, 0.5);
    arcAt(s, A, r, Q, 0.28).draw(fromA + 0.6, 0.5);
    const fromB = s.said('do the same from B');
    arcAt(s, B, r, P, 0.28).draw(fromB, 0.5);
    arcAt(s, B, r, Q, 0.28).draw(fromB + 0.6, 0.5);
    const cross = s.said('The arcs cross at two points');
    [P, Q].forEach((p) => s.dot(p[0], p[1], { color: 'skyDeep', r: 9 }).show(cross));
    label(s, 'P', [P[0] + 56, P[1]]).show(cross);
    label(s, 'Q', [Q[0] + 56, Q[1]]).show(cross);
    seg(s, [P[0], P[1] - 60], [Q[0], Q[1] + 40], { color: 'brassDeep' }).draw(
      s.said('Join them'),
      0.6,
    );
    const half = s.said('cuts A B in half at a right angle');
    ticks(s, A, M, 1).show(half);
    ticks(s, M, B, 1).show(half);
    square(s, M, [1, 0], [0, -1]).draw(half + 0.3, 0.3);
    label(s, 'M', [M[0] - 34, M[1] + 36]).show(half);
  },

  // Scene 3: The angle bisector
  (s) => {
    title(s, 'The angle bisector');
    const O = [640, 760];
    const r = 300;
    const X = at(O, r, 0);
    const Y = at(O, r, 70);
    const [C] = meet(X, 260, Y, 260).sort((a, b) => b[0] - a[0]);
    seg(s, O, at(O, 700, 0)).show(0);
    seg(s, O, at(O, 600, 70)).show(0);
    label(s, 'O', [O[0] - 36, O[1] + 20]).show(0);
    const first = s.said('Draw an arc that crosses both arms');
    s.path(arcD(O, r, -rad(74), -rad(2)), { color: 'skyDeep', width: 4 }).draw(first, 0.6);
    [X, Y].forEach((p) => s.dot(p[0], p[1], { color: 'skyDeep', r: 8 }).show(first + 0.6));
    label(s, 'X', [X[0] + 34, X[1] + 44]).show(first + 0.6);
    label(s, 'Y', [Y[0] - 60, Y[1] + 14]).show(first + 0.6);
    const two = s.said('draw an arc inside the angle');
    arcAt(s, X, 260, C, 0.3).draw(two, 0.5);
    arcAt(s, Y, 260, C, 0.3).draw(two + 0.6, 0.5);
    const seif = s.said('Seif changed his compasses');
    const wrong = s.group();
    seg(s, O, at(O, 560, 52), { parent: wrong, color: 'danger', width: 3, dash: '10 10' });
    s.text('Seif: two widths, wrong line', {
      parent: wrong,
      x: 1300,
      y: 330,
      size: 34,
      color: 'danger',
    });
    wrong.show(seif);
    const join = s.said('Join O to the point');
    wrong.hide(join - 0.3, 0.3);
    s.dot(C[0], C[1], { color: 'skyDeep', r: 8 }).show(join);
    label(s, 'C', [C[0] - 30, C[1] - 64]).show(join);
    seg(s, O, at(O, 640, 35), { color: 'brassDeep' }).draw(join, 0.6);
    const eq = s.said('two equal angles');
    angleArc(s, O, 120, 0, 35).draw(eq, 0.3);
    angleArc(s, O, 140, 35, 70).draw(eq, 0.3);
    s.text('35°', { x: 820, y: 715, size: 32, color: 'brassDeep' }).show(eq);
    s.text('35°', { x: 760, y: 610, size: 32, color: 'brassDeep' }).show(eq);
  },

  // Scene 4: Three sides
  (s) => {
    title(s, 'Side, side, side');
    const A = [400, 700];
    const B = [A[0] + 8 * CM, 700];
    const [C] = meet(A, 6 * CM, B, 5 * CM);
    const longest = s.said('Draw the longest side');
    seg(s, A, B).draw(longest, 0.5);
    s.text('8 cm', { x: (A[0] + B[0]) / 2, y: 750, size: 32 }).show(longest);
    arcAt(s, A, 6 * CM, C, 0.3).draw(s.said('Open the compasses to six'), 0.5);
    arcAt(s, B, 5 * CM, C, 0.35).draw(s.said('Then five centimetres'), 0.5);
    const corner = s.said('The arcs cross at the third corner');
    s.dot(C[0], C[1], { color: 'skyDeep', r: 8 }).show(corner);
    const join = s.said('Join it to both ends');
    seg(s, A, C).draw(join, 0.4);
    seg(s, B, C).draw(join, 0.4);
    s.text('6 cm', { x: (A[0] + C[0]) / 2 - 50, y: (A[1] + C[1]) / 2, size: 32 }).show(join);
    s.text('5 cm', { x: (B[0] + C[0]) / 2 + 50, y: (B[1] + C[1]) / 2, size: 32 }).show(join);
    // Three, four and eight: arcs of 3 cm and 4 cm on a side of 8 cm cannot meet.
    const L = [1040, 700];
    const R = [L[0] + 8 * CM, 700];
    const t = s.said('Try three, four and eight');
    seg(s, L, R).draw(t, 0.5);
    s.text('8 cm', { x: (L[0] + R[0]) / 2, y: 750, size: 32 }).show(t);
    s.path(arcD(L, 3 * CM, -rad(90), 0), { color: 'skyDeep', width: 4 }).draw(t + 0.6, 0.5);
    s.path(arcD(R, 4 * CM, -Math.PI, -rad(90)), { color: 'skyDeep', width: 4 }).draw(t + 1.1, 0.5);
    s.math('3 + 4 < 8', { x: 1280, y: 420, size: 48, color: 'danger' }).show(
      s.said('three plus four is less than eight'),
    );
  },

  // Scene 5: Two sides and the angle between
  (s) => {
    title(s, 'Side, angle, side');
    const A = [640, 760];
    const B = [A[0] + 7 * CM, 760];
    const C = at(A, 5 * CM, 50);
    const ang = s.said('fifty degrees at A');
    seg(s, A, at(A, 8 * CM, 0)).draw(ang, 0.5);
    seg(s, A, at(A, 7 * CM, 50)).draw(ang, 0.5);
    angleArc(s, A, 60, 0, 50).draw(ang + 0.5, 0.3);
    s.text('50°', { x: A[0] + 100, y: A[1] - 36, size: 30, color: 'brassDeep' }).show(ang + 0.5);
    label(s, 'A', [A[0] - 36, A[1] + 20]).show(ang);
    const b = s.said('seven centimetres');
    s.dot(B[0], B[1], { color: 'skyDeep', r: 8 }).show(b);
    label(s, 'B', [B[0], B[1] + 44]).show(b);
    s.text('7 cm', { x: A[0] + 3.5 * CM, y: 800, size: 30 }).show(b);
    const c = s.said('five centimetres along the other arm');
    s.dot(C[0], C[1], { color: 'skyDeep', r: 8 }).show(c);
    label(s, 'C', [C[0] - 36, C[1] - 20]).show(c);
    s.text('5 cm', { x: (A[0] + C[0]) / 2 - 50, y: (A[1] + C[1]) / 2, size: 30 }).show(c);
    seg(s, B, C, { color: 'brassDeep' }).draw(s.said('Join B to C'), 0.5);
    s.text('The angle must be between the two sides', {
      x: 1300,
      y: 420,
      size: 34,
      color: 'skyDeep',
    }).show(s.said('the angle must be between'));
  },

  // Scene 6: Two angles and the side between
  (s) => {
    title(s, 'Angle, side, angle');
    const P = [560, 760];
    const Q = [P[0] + 9 * CM, 760];
    // R is where the ray from P at 40 degrees meets the ray from Q at 115 degrees.
    const tP =
      (Q[0] - P[0]) /
      (Math.cos(rad(40)) - Math.cos(rad(115)) * (Math.sin(rad(40)) / Math.sin(rad(115))));
    const R = at(P, tP, 40);
    const side = s.said('nine centimetres');
    seg(s, P, Q).draw(side, 0.5);
    s.text('9 cm', { x: (P[0] + Q[0]) / 2, y: 805, size: 30 }).show(side);
    label(s, 'P', [P[0] - 36, P[1] + 20]).show(side);
    label(s, 'Q', [Q[0] + 36, Q[1] + 20]).show(side);
    const a = s.said('forty degrees');
    seg(s, P, at(P, tP + 60, 40)).draw(a, 0.5);
    angleArc(s, P, 70, 0, 40).draw(a + 0.5, 0.3);
    s.text('40°', { x: P[0] + 110, y: P[1] - 30, size: 30, color: 'brassDeep' }).show(a + 0.5);
    const b = s.said('sixty-five degrees');
    seg(s, Q, at(Q, Math.hypot(R[0] - Q[0], R[1] - Q[1]) + 60, 115)).draw(b, 0.5);
    angleArc(s, Q, 60, 115, 180).draw(b + 0.5, 0.3);
    s.text('65°', { x: Q[0] - 92, y: Q[1] - 50, size: 30, color: 'brassDeep' }).show(b + 0.5);
    const r = s.said('Where the two arms cross');
    s.dot(R[0], R[1], { color: 'skyDeep', r: 9 }).show(r);
    label(s, 'R', [R[0] + 55, R[1] + 25]).show(r);
    s.text('75°', { x: R[0], y: R[1] + 70, size: 30, color: 'brassDeep' }).show(
      s.said('the third angle is seventy-five degrees'),
    );
    s.text('Leave your construction lines', { x: 1340, y: 420, size: 34, color: 'skyDeep' }).show(
      s.said('leave your construction lines'),
    );
  },

  // Scene 7: Why they work
  (s) => {
    title(s, 'Why they work');
    const A = [520, 520];
    const B = [860, 520];
    const [P, Q] = meet(A, 230, B, 230);
    const marks = [];
    const rh = s.group();
    [
      [A, P],
      [P, B],
      [B, Q],
      [Q, A],
    ].forEach(([p, q]) => seg(s, p, q, { parent: rh, width: 3 }));
    seg(s, A, B, { parent: rh, color: 'muted', width: 2 });
    seg(s, P, Q, { parent: rh, color: 'brassDeep', width: 3 });
    label(s, 'A', [A[0] - 34, A[1]], { parent: rh });
    label(s, 'B', [B[0] + 34, B[1]], { parent: rh });
    label(s, 'P', [P[0], P[1] - 40], { parent: rh });
    label(s, 'Q', [Q[0], Q[1] + 44], { parent: rh });
    rh.show(0);
    const eq = s.said('the four sides of A P B Q are equal');
    [
      [A, P],
      [P, B],
      [B, Q],
      [Q, A],
    ].forEach(([p, q]) => marks.push(ticks(s, p, q, 1).show(eq)));
    marks.push(
      s
        .text('rhombus', { x: 690, y: 815, size: 34, color: 'skyDeep' })
        .show(s.said('It is a rhombus')),
    );
    marks.push(square(s, [690, 520], [1, 0], [0, -1]).draw(s.said('at right angles'), 0.3));
    const O = [1060, 620];
    const X = at(O, 260, 35);
    const Y = at(O, 260, -35);
    const [C] = meet(X, 200, Y, 200).sort((a, b) => b[0] - a[0]);
    const kite = s.group();
    [
      [O, X],
      [X, C],
      [C, Y],
      [Y, O],
    ].forEach(([p, q]) => seg(s, p, q, { parent: kite, width: 3 }));
    label(s, 'O', [O[0] - 36, O[1]], { parent: kite });
    label(s, 'X', [X[0], X[1] - 40], { parent: kite });
    label(s, 'Y', [Y[0], Y[1] + 44], { parent: kite });
    label(s, 'C', [C[0] + 36, C[1]], { parent: kite });
    kite.show(s.said('For the angle bisector'));
    marks.push(ticks(s, O, X, 1).show(s.said('O X equals O Y')));
    marks.push(ticks(s, O, Y, 1).show(s.said('O X equals O Y')));
    marks.push(ticks(s, X, C, 2).show(s.said('X C equals Y C')));
    marks.push(ticks(s, Y, C, 2).show(s.said('X C equals Y C')));
    marks.push(
      s
        .text('kite', { x: 1480, y: 500, size: 34, color: 'skyDeep' })
        .show(s.said('That shape is a kite')),
    );
    marks.push(
      seg(s, O, C, { color: 'brassDeep', width: 3 }).draw(s.said('line of symmetry'), 0.5),
    );
    const gone = s.said('Here is a surprise') - 0.3;
    [rh, kite, ...marks].forEach((g) => g.hide(gone, 0.3));
    const tri = [
      [700, 760],
      [1220, 760],
      [880, 380],
    ];
    const tr = s.group();
    tri.forEach((p, i) => seg(s, p, tri[(i + 1) % 3], { parent: tr, width: 3 }));
    tr.show(s.said('Here is a surprise'));
    // Circumcentre: the point the same distance from all three corners.
    const [a, b, c] = tri;
    const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
    const sq = (p) => p[0] * p[0] + p[1] * p[1];
    const U = [
      (sq(a) * (b[1] - c[1]) + sq(b) * (c[1] - a[1]) + sq(c) * (a[1] - b[1])) / d,
      (sq(a) * (c[0] - b[0]) + sq(b) * (a[0] - c[0]) + sq(c) * (b[0] - a[0])) / d,
    ];
    const meetAt = s.said('The three bisectors meet at one point');
    tri.forEach((p, i) => {
      const q = tri[(i + 1) % 3];
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const len = Math.hypot(U[0] - m[0], U[1] - m[1]);
      const u = [(U[0] - m[0]) / len, (U[1] - m[1]) / len];
      seg(s, [m[0] - u[0] * 40, m[1] - u[1] * 40], [U[0] + u[0] * 40, U[1] + u[1] * 40], {
        color: 'brassDeep',
        width: 3,
      }).draw(meetAt + i * 0.3, 0.5);
    });
    s.dot(U[0], U[1], { color: 'skyDeep', r: 10 }).show(meetAt + 1);
    s.text('one point!', { x: 1400, y: 470, size: 36, color: 'skyDeep' }).show(meetAt + 1);
  },

  // Scene 8: Recap and your turn
  (s) => {
    title(s, 'Recap');
    const list = s.group();
    const rows = [
      ['Keep the compass width the same', 'never change the width'],
      ['Bisect a line or an angle with equal arcs', 'Bisect a line or an angle'],
      ['Triangles: SSS, SAS or ASA', 'Build triangles from'],
    ];
    rows.forEach(([t, words], i) => {
      const y = 260 + i * 110;
      const w = s.said(words);
      s.text(t, { parent: list, x: 560, y, anchor: 'left', size: 42 }).show(w);
      s.line(560, y + 46, 1360, y + 46, {
        parent: list,
        color: 'line',
        width: 2,
        layer: 'under',
      }).draw(w, 0.5);
    });
    const turn = s.said('Your turn');
    list.hide(turn - 0.3, 0.4);
    const card = s.group();
    s.box({
      parent: card,
      x: 960,
      y: 340,
      w: 1080,
      h: 190,
      radius: 20,
      color: 'brass',
      stroke: 3,
      fill: 'surface',
    });
    s.text('Your turn: a triangle with sides 5 cm, 6 cm, 12 cm?', {
      parent: card,
      x: 960,
      y: 340,
      font: 'jost',
      size: 44,
    });
    card.show(turn, 0.3);
    s.compassArc(960, 215, 26, s.said('Pause the video'), 0.6);
    const sum = s
      .math('5 + 6 = 11 < 12', { x: 960, y: 520, size: 56, color: 'danger' })
      .show(s.said('Five plus six is eleven'));
    const no = s
      .text('No triangle', { x: 960, y: 600, size: 40, color: 'danger' })
      .show(s.said('which is less than twelve'));
    const spot = s.said('And the meeting spot?');
    [card, sum, no].forEach((g) => g.hide(spot - 0.3, 0.3));
    const A = [700, 700];
    const B = [1220, 700];
    const pg = s.group();
    seg(s, A, B, { parent: pg, color: 'muted', width: 3 });
    seg(s, [960, 300], [960, 860], { parent: pg, color: 'brassDeep' });
    [A, B].forEach((p) =>
      s.box({ parent: pg, x: p[0], y: p[1], w: 70, h: 60, radius: 8, stroke: 3, fill: 'surface' }),
    );
    pg.show(spot, 0.3);
    const every = s.said('Every point on the perpendicular bisector');
    [360, 480, 800].forEach((y, i) => {
      seg(s, [960, y], [A[0] + 35, A[1]], { color: 'skyDeep', width: 2 }).draw(
        every + i * 0.3,
        0.4,
      );
      seg(s, [960, y], [B[0] - 35, B[1]], { color: 'skyDeep', width: 2 }).draw(
        every + i * 0.3,
        0.4,
      );
    });
    s.text('Malak was right', { x: 1400, y: 560, font: 'jost', size: 44, color: 'success' }).show(
      s.said('Malak was right'),
    );
  },
]);
