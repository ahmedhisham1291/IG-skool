/* Scenes for "Constructions: part 2" (Year 8, lesson 5.6, part 2). One function per scene of
 * script.md; a step that goes with words takes its time from them (s.said), so it appears when
 * the voice says them. Every point is computed from its centre, radius or angle, so each drawing
 * is true to its labels (lengths at 50 px per centimetre). Rendered by tooling/lesson-video. */
/* global lessonVideo */
const CM = 50;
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

const hexagon = (c, r, d0 = 0) => [0, 1, 2, 3, 4, 5].map((i) => at(c, r, d0 + i * 60));
const poly = (s, pts, o = {}) =>
  s.path(`M ${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ')} Z`, {
    width: 4,
    ...o,
  });

lessonVideo([
  // Scene 1: Hook
  (s) => {
    title(s, 'Constructions, part 2');
    poly(s, hexagon([960, 500], 220), { color: 'brassDeep', width: 3 }).draw(
      s.said('A regular hexagon'),
      0.8,
    );
    s.text('no protractor', { x: 1300, y: 330, size: 36, color: 'danger' }).show(
      s.said('He left his protractor at school'),
    );
    s.text('90°   60°   30°   45°   hexagon', {
      x: 960,
      y: 790,
      font: 'jost',
      size: 44,
      color: 'skyDeep',
    }).show(s.said('Compasses can make'));
  },

  // Scene 2: The perpendicular from a point
  (s) => {
    title(s, 'The perpendicular from a point');
    const y = 560;
    const P = [960, 300];
    const r = 340;
    const dx = Math.sqrt(r * r - (y - P[1]) ** 2);
    const A = [P[0] - dx, y];
    const B = [P[0] + dx, y];
    const [, Q] = meet(A, 300, B, 300);
    const F = [P[0], y];
    seg(s, [560, y], [1360, y]).show(0);
    s.dot(P[0], P[1]).show(0);
    label(s, 'P', [P[0] + 40, P[1] - 20]).show(0);
    const arc = s.said('Draw an arc that cuts the line twice');
    s.path(arcD(P, r, toward(P, B) - 0.25, toward(P, A) + 0.25), {
      color: 'skyDeep',
      width: 4,
    }).draw(arc, 0.8);
    [A, B].forEach((p) => s.dot(p[0], p[1], { color: 'skyDeep', r: 8 }).show(arc + 0.8));
    label(s, 'A', [A[0] - 20, A[1] + 46]).show(arc + 0.8);
    label(s, 'B', [B[0] + 20, B[1] + 46]).show(arc + 0.8);
    const eq = s.said('Draw equal arcs from A and from B');
    arcAt(s, A, 300, Q, 0.3).draw(eq, 0.5);
    arcAt(s, B, 300, Q, 0.3).draw(eq + 0.6, 0.5);
    const q = s.said('They cross at Q');
    s.dot(Q[0], Q[1], { color: 'skyDeep', r: 8 }).show(q);
    label(s, 'Q', [Q[0] + 50, Q[1]]).show(q);
    seg(s, P, Q, { color: 'brassDeep' }).draw(s.said('Join P to Q'), 0.6);
    square(s, F, [1, 0], [0, -1]).draw(s.said('ninety degrees'), 0.3);
    s.text('PAQB is a kite', { x: 1300, y: 300, size: 34, color: 'skyDeep' }).show(
      s.said('So P A Q B is a kite'),
    );
  },

  // Scene 3: The perpendicular at a point
  (s) => {
    title(s, 'The perpendicular at a point');
    const P = [960, 700];
    const A = [P[0] - 200, P[1]];
    const B = [P[0] + 200, P[1]];
    const [Q] = meet(A, 320, B, 320);
    seg(s, [560, P[1]], [1360, P[1]]).show(0);
    s.dot(P[0], P[1]).show(0);
    label(s, 'P', [P[0] + 34, P[1] + 40]).show(0);
    const both = s.said('Draw arcs from P');
    s.path(arcD(P, 200, -Math.PI - 0.25, -Math.PI + 0.25), { color: 'skyDeep', width: 4 }).draw(
      both,
      0.4,
    );
    s.path(arcD(P, 200, -0.25, 0.25), { color: 'skyDeep', width: 4 }).draw(both + 0.4, 0.4);
    label(s, 'A', [A[0] - 44, A[1] + 50]).show(both + 0.8);
    label(s, 'B', [B[0] + 44, B[1] + 50]).show(both + 0.8);
    const wide = s.said('Draw equal arcs from A and from B above the line');
    arcAt(s, A, 320, Q, 0.3).draw(wide, 0.5);
    arcAt(s, B, 320, Q, 0.3).draw(wide + 0.6, 0.5);
    s.dot(Q[0], Q[1], { color: 'skyDeep', r: 8 }).show(wide + 1.1);
    label(s, 'Q', [Q[0] + 84, Q[1]]).show(wide + 1.1);
    seg(s, P, [Q[0], Q[1] - 60], { color: 'brassDeep' }).draw(
      s.said('Join their crossing point'),
      0.6,
    );
    square(s, P, [1, 0], [0, -1]).draw(s.said('That is a right angle at P'), 0.3);
    s.text('90° + 90° = 180°', { x: 1260, y: 560, size: 34, color: 'skyDeep' }).show(
      s.said('So each one is ninety degrees'),
    );
    s.text('Seif: just guess?', { x: 1300, y: 300, size: 36, color: 'danger' }).show(
      s.said('Seif asks'),
    );
  },

  // Scene 4: The hypotenuse and RHS
  (s) => {
    title(s, 'Right angle, hypotenuse, side');
    const A = [700, 780];
    const B = [A[0] + 6 * CM, A[1]];
    const C = [A[0], A[1] - 8 * CM];
    const side = s.said('Draw the side A B');
    seg(s, A, B).draw(side, 0.5);
    label(s, 'A', [A[0] - 36, A[1]]).show(side);
    label(s, 'B', [B[0] + 36, B[1]]).show(side);
    s.text('6 cm', { x: (A[0] + B[0]) / 2, y: A[1] + 40, size: 30 }).show(side);
    const right = s.said('Construct a right angle at A');
    seg(s, A, [A[0], 300]).draw(right, 0.5);
    square(s, A, [1, 0], [0, -1]).draw(right + 0.5, 0.3);
    const arc = s.said('draw an arc that cuts the upright arm');
    arcAt(s, B, 10 * CM, C, 0.15).draw(arc, 0.6);
    s.dot(C[0], C[1], { color: 'skyDeep', r: 8 }).show(arc + 0.6);
    label(s, 'C', [C[0] - 50, C[1] - 44]).show(arc + 0.6);
    const join = s.said('Join B to C');
    seg(s, B, C, { color: 'brassDeep' }).draw(join, 0.5);
    s.text('hypotenuse 10 cm', { x: 1030, y: 530, size: 32, color: 'brassDeep' }).show(join);
    s.text('AC = 8 cm', { x: 600, y: 580, size: 32 }).show(s.said('It is eight centimetres'));
    s.text('The hypotenuse is the longest side', {
      x: 1300,
      y: 260,
      size: 34,
      color: 'skyDeep',
    }).show(s.said('It is always the longest side'));
  },

  // Scene 5: Sixty and thirty degrees
  (s) => {
    title(s, 'Sixty and thirty degrees');
    const A = [700, 720];
    const B = [1100, 720];
    const [C] = meet(A, 400, B, 400);
    seg(s, A, B).draw(s.said('Draw a line segment'), 0.5);
    label(s, 'A', [A[0] - 36, A[1] + 20]).show(s.said('Draw a line segment'));
    label(s, 'B', [B[0] + 36, B[1] + 20]).show(s.said('Draw a line segment'));
    const arcs = s.said('Draw an arc from A');
    arcAt(s, A, 400, C, 0.25).draw(arcs, 0.5);
    arcAt(s, B, 400, C, 0.25).draw(s.said('and an arc from B'), 0.5);
    const join = s.said('Join C to A and to B');
    seg(s, A, C).draw(join, 0.4);
    seg(s, B, C).draw(join, 0.4);
    label(s, 'C', [C[0], C[1] - 58]).show(join);
    const sixty = s.said('Each of its angles is sixty degrees');
    const a60 = s
      .text('60°', { x: A[0] + 70, y: A[1] - 26, size: 30, color: 'brassDeep' })
      .show(sixty);
    s.text('60°', { x: B[0] - 70, y: B[1] - 26, size: 30, color: 'brassDeep' }).show(sixty);
    s.text('60°', { x: C[0], y: C[1] + 74, size: 30, color: 'brassDeep' }).show(sixty);
    const bis = s.said('Bisect the sixty-degree angle at A');
    a60.hide(bis - 0.3, 0.3);
    seg(s, A, at(A, 520, 30), { color: 'brassDeep' }).draw(bis, 0.6);
    s.text('30°', { x: A[0] + 170, y: A[1] - 44, size: 36, color: 'brassDeep' }).show(
      s.said('you get thirty degrees'),
    );
  },

  // Scene 6: Forty-five and more
  (s) => {
    title(s, 'Forty-five and more');
    const O = [600, 760];
    seg(s, O, at(O, 420, 0)).show(0);
    seg(s, O, at(O, 420, 90)).show(0);
    square(s, O, [1, 0], [0, -1]).show(0);
    const b45 = s.said('then bisect it');
    seg(s, O, at(O, 420, 45), { color: 'brassDeep' }).draw(b45, 0.5);
    s.text('45°', { x: O[0] + 150, y: O[1] - 230, size: 32, color: 'brassDeep' }).show(b45);
    const b22 = s.said('Bisect again');
    seg(s, O, at(O, 420, 22.5), { color: 'skyDeep', width: 3 }).draw(b22, 0.5);
    s.text('22.5°', { x: O[0] + 300, y: O[1] - 60, size: 30, color: 'skyDeep' }).show(b22);
    const V = [1240, 760];
    const two = s.said('Put two sixty-degree angles side by side');
    [0, 60, 120].forEach((d) => seg(s, V, at(V, 300, d)).draw(two, 0.5));
    s.text('60°', { x: V[0] + 110, y: V[1] - 50, size: 30, color: 'brassDeep' }).show(two + 0.5);
    s.text('60°', { x: V[0], y: V[1] - 130, size: 30, color: 'brassDeep' }).show(two + 0.5);
    angleArc(s, V, 50, 0, 120).draw(s.said('one hundred and twenty'), 0.3);
    s.text('60° + 60° = 120°', { x: 1240, y: 450, size: 34, color: 'brassDeep' }).show(
      s.said('one hundred and twenty'),
    );
    s.text('60° + 45° = 105°   half of 30° = 15°', {
      x: 960,
      y: 300,
      size: 36,
      color: 'skyDeep',
    }).show(s.said('Bisect thirty'));
    s.text('Seif: 52°?', { x: 960, y: 380, size: 36, color: 'danger' }).show(
      s.said('He gets fifty-two'),
    );
  },

  // Scene 7: Regular polygons in a circle
  (s) => {
    title(s, 'Polygons in a circle');
    const O = [680, 520];
    const r = 240;
    s.circle(O[0], O[1], r, { width: 3 }).draw(0, 0.6);
    const dia = s.said('Draw a circle and a diameter');
    seg(s, at(O, r, 180), at(O, r, 0), { width: 3 }).draw(dia, 0.5);
    seg(s, at(O, r, 90), at(O, r, 270), { color: 'brassDeep', width: 3 }).draw(
      s.said('Construct the perpendicular bisector'),
      0.5,
    );
    const four = [0, 90, 180, 270].map((d) => at(O, r, d));
    poly(s, four, { color: 'skyDeep', width: 3 }).draw(s.said('you have a square'), 0.6);
    const eight = s.said('you get eight points');
    [45, 135, 225, 315].forEach((d) => {
      seg(s, at(O, r, d), at(O, r, d + 180), { color: 'line', width: 2 }).draw(eight, 0.4);
    });
    poly(
      s,
      [0, 45, 90, 135, 180, 225, 270, 315].map((d) => at(O, r, d)),
      {
        color: 'brassDeep',
        width: 3,
      },
    ).draw(eight + 0.5, 0.6);
    const H = [1260, 520];
    s.circle(H[0], H[1], r, { width: 3 }).show(s.said('For a hexagon'));
    const hex = hexagon(H, r, 90);
    const step = s.said('Step it round the circle');
    hex.forEach((p, i) => {
      const q = hex[(i + 1) % 6];
      arcAt(s, p, r, q, 0.12).draw(step + i * 0.35, 0.3);
    });
    poly(s, hex, { color: 'brassDeep', width: 3 }).draw(s.said('It fits exactly six times'), 0.6);
    s.path(`M ${H[0]} ${H[1]} L ${hex[0][0]} ${hex[0][1]} L ${hex[1][0]} ${hex[1][1]} Z`, {
      fill: 'tile',
      color: 'skyDeep',
      width: 2,
      layer: 'under',
    }).show(s.said('makes an equilateral triangle'));
    s.text('12 points: dodecagon', { x: 1260, y: 830, size: 32, color: 'skyDeep' }).show(
      s.said('a regular dodecagon'),
    );
  },

  // Scene 8: Recap and your turn
  (s) => {
    title(s, 'Recap');
    const list = s.group();
    const rows = [
      ['Bisect a line: a right angle', 'Bisect a line'],
      ['Equilateral triangle: 60°', 'An equilateral triangle gives'],
      ['Bisect an angle to halve it', 'Bisect any angle'],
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
      y: 320,
      w: 900,
      h: 170,
      radius: 20,
      color: 'brass',
      stroke: 3,
      fill: 'surface',
    });
    s.text('Your turn: construct 15°', { parent: card, x: 960, y: 320, font: 'jost', size: 52 });
    card.show(turn, 0.3);
    s.compassArc(960, 205, 26, s.said('Pause the video'), 0.6);
    const chain = s.math(['60^\\circ', '\\to 30^\\circ', '\\to 15^\\circ'], {
      x: 960,
      y: 490,
      size: 60,
      colors: [null, null, 'success'],
    });
    chain.part(0).show(s.said('Construct sixty degrees'));
    chain.part(1).show(s.said('Bisect it to get thirty'));
    chain.part(2).show(s.said('Bisect thirty to get fifteen'));
    const kite = s.said("And Seif's kite?");
    const K = [960, 700];
    const hk = hexagon(K, 120, 90);
    poly(s, hk, { color: 'brassDeep', width: 4, fill: 'tile' }).draw(kite, 0.8);
    s.path(`M ${hk[3][0]} ${hk[3][1]} Q 900 870 1000 900`, { color: 'skyDeep', width: 3 }).draw(
      kite + 0.8,
      0.5,
    );
    s.text('120° in every corner', { x: 1340, y: 640, size: 34, color: 'brassDeep' }).show(
      s.said('every angle is one hundred and twenty degrees'),
    );
    s.text('No protractor needed', { x: 1340, y: 720, size: 34, color: 'success' }).show(
      s.said('No protractor needed'),
    );
  },
]);
