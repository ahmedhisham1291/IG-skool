/* Scenes for "3D shapes" (Year 8, lesson 8.4): Hoda's riddle and her brother Mostafa. One function
 * per scene of script.md; a step that goes with words takes its time from them (s.said), so it
 * appears when the voice says them.
 * Solids are drawn from a small 3D model seen from the front, a little from the right and from
 * above (an orthographic view). Rendered by tooling/lesson-video. */
/* global lessonVideo */

// ---------- a small 3D kit ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mean = (pts) => [0, 1, 2].map((k) => pts.reduce((t, p) => t + p[k], 0) / pts.length);
const normal = (pts) =>
  pts.reduce(
    (n, p, i) => {
      const c = cross(p, pts[(i + 1) % pts.length]);
      return [n[0] + c[0], n[1] + c[1], n[2] + c[2]];
    },
    [0, 0, 0],
  );
// Turns every face so that its normal points away from the middle of the solid.
function orient(v, f) {
  const c = mean(v);
  const faces = f.map((face) => {
    const pts = face.map((i) => v[i]);
    return dot3(normal(pts), sub(mean(pts), c)) < 0 ? [...face].reverse() : face;
  });
  return { v, f: faces };
}
// A box w by h by d standing on the ground; vertex i has x = bit 2, y = bit 1, z = bit 0.
function box(w, h, d) {
  const v = [];
  for (const x of [0, 1])
    for (const y of [0, 1]) for (const z of [0, 1]) v.push([x * w, y * h, z * d]);
  return orient(v, [
    [1, 5, 7, 3],
    [0, 2, 6, 4],
    [2, 3, 7, 6],
    [0, 4, 5, 1],
    [4, 6, 7, 5],
    [0, 1, 3, 2],
  ]);
}
// A triangular prism lying along z: faces 0 and 1 are the triangle ends.
function triPrism(side, len) {
  const hgt = (side * Math.sqrt(3)) / 2;
  const tri = [
    [0, 0],
    [side, 0],
    [side / 2, hgt],
  ];
  const v = [...tri.map(([x, y]) => [x, y, len]), ...tri.map(([x, y]) => [x, y, 0])];
  return orient(v, [
    [0, 1, 2],
    [3, 4, 5],
    [0, 1, 4, 3],
    [1, 2, 5, 4],
    [2, 0, 3, 5],
  ]);
}
// A square-based pyramid: vertex 4 is the apex.
function pyramid(side, h) {
  const v = [
    [0, 0, 0],
    [side, 0, 0],
    [side, 0, side],
    [0, 0, side],
    [side / 2, h, side / 2],
  ];
  return orient(v, [
    [0, 1, 2, 3],
    [0, 1, 4],
    [1, 2, 4],
    [2, 3, 4],
    [3, 0, 4],
  ]);
}
// Projects a solid with its middle at (cx, cy) on the canvas.
function view(solid, cx, cy, scale, yaw = -0.55, pitch = 0.42) {
  const c = mean(solid.v);
  const cyw = Math.cos(yaw);
  const syw = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const rot = (p) => {
    const [x, y, z] = sub(p, c);
    const x1 = x * cyw + z * syw;
    const z1 = -x * syw + z * cyw;
    return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
  };
  const r = solid.v.map(rot);
  const P = r.map(([x, y]) => [Math.round(cx + x * scale), Math.round(cy - y * scale)]);
  const vis = solid.f.map((face) => normal(face.map((i) => r[i]))[2] > 1e-6);
  const edges = new Map();
  solid.f.forEach((face, fi) =>
    face.forEach((a, k) => {
      const b = face[(k + 1) % face.length];
      const key = Math.min(a, b) + '-' + Math.max(a, b);
      const e = edges.get(key) || { a, b, vis: false };
      e.vis = e.vis || vis[fi];
      edges.set(key, e);
    }),
  );
  return { P, vis, edges: [...edges.values()], at: (p) => rot(p), scale, cx, cy };
}
const pathOf = (pts) => 'M ' + pts.map((p) => p.join(' ')).join(' L ') + ' Z';
// Draws a solid in a group: visible faces filled, hidden edges dashed. Returns the face items.
function drawSolid(s, solid, cx, cy, scale, o = {}) {
  const g = o.group || s.group();
  const pv = view(solid, cx, cy, scale, o.yaw, o.pitch);
  const faces = solid.f.map((face, i) =>
    pv.vis[i]
      ? s.path(pathOf(face.map((k) => pv.P[k])), { parent: g, fill: o.fill || 'surface', width: 3 })
      : null,
  );
  if (o.hidden !== false)
    for (const e of pv.edges)
      if (!e.vis)
        s.line(pv.P[e.a][0], pv.P[e.a][1], pv.P[e.b][0], pv.P[e.b][1], {
          parent: g,
          color: 'muted',
          width: 2,
          dash: '10 9',
        });
  return { g, pv, faces };
}
const proj = (pv, p) => {
  const q = pv.at(p);
  return [Math.round(pv.cx + q[0] * pv.scale), Math.round(pv.cy - q[1] * pv.scale)];
};

// A regular tetrahedron (triangular-based pyramid) standing on its base: vertex 3 is the apex.
function tetra(side) {
  const h = (side * Math.sqrt(3)) / 2;
  const v = [
    [0, 0, 0],
    [side, 0, 0],
    [side / 2, 0, h],
    [side / 2, side * Math.sqrt(2 / 3), h / 3],
  ];
  return orient(v, [
    [0, 1, 2],
    [0, 1, 3],
    [1, 2, 3],
    [2, 0, 3],
  ]);
}
// A prism standing on a regular n-gon end of circumradius r, height h.
function polyPrism(n, r, h) {
  const v = [];
  for (const y of [0, h])
    for (let k = 0; k < n; k++) {
      const a = (2 * Math.PI * k) / n;
      v.push([r * Math.cos(a), y, r * Math.sin(a)]);
    }
  const f = [[...Array(n).keys()], [...Array(n).keys()].map((k) => k + n)];
  for (let k = 0; k < n; k++) f.push([k, (k + 1) % n, ((k + 1) % n) + n, k + n]);
  return orient(v, f);
}
// An upright cylinder drawn flat: top ellipse at y0, height h. Returns its group and both ends.
function cylinder(s, x, y0, rx, ry, h, o = {}) {
  const g = o.group || s.group();
  s.path(
    `M ${x - rx} ${y0} L ${x - rx} ${y0 + h} A ${rx} ${ry} 0 0 0 ${x + rx} ${y0 + h} L ${x + rx} ${y0}`,
    { parent: g, fill: o.fill || 'surface', width: 3, color: o.color },
  );
  const bottom = s.path(`M ${x - rx} ${y0 + h} A ${rx} ${ry} 0 0 1 ${x + rx} ${y0 + h}`, {
    parent: g,
    color: 'muted',
    width: 2,
    dash: '10 9',
  });
  const top = s.ellipse(x, y0, rx, ry, {
    parent: g,
    fill: o.fill || 'surface',
    width: 3,
    color: o.color,
  });
  return { g, top, bottom };
}
// A plane through a solid, drawn as a light quadrilateral under the solid's edges.
const planeOf = (s, pv, pts, o = {}) =>
  s.path(pathOf(pts.map((q) => proj(pv, q))), {
    parent: o.parent,
    fill: o.fill || '#F6EEDD',
    color: o.color || 'brassDeep',
    width: 3,
    allow: 'a plane of symmetry is drawn through the solid',
  });
const strike = (s, item, o = {}) => {
  const b = s.bounds(item);
  return s.line(b.x - 8, b.cy, b.x2 + 8, b.cy, {
    parent: o.parent,
    color: 'danger',
    width: 5,
    allow: 'a strike-through over a wrong count',
  });
};

lessonVideo([
  // Scene 1: Hook: Hoda's riddle
  (s) => {
    s.text('3D shapes', { x: 960, y: 150, font: 'jost', size: 64 }).show(0);
    s.text("Hoda's riddle: one thing in the kitchen", {
      x: 960,
      y: 230,
      size: 38,
      color: 'muted',
    }).show(0);
    s.text('scale 1 : 5', { x: 960, y: 310, font: 'jost', size: 44, color: 'brassDeep' }).show(
      s.said('a scale of one to five'),
    );
    const above = s.said('From above');
    s.circle(520, 520, 80, { fill: 'surface', width: 4 }).show(above, 0.3);
    s.text('from above', { x: 520, y: 700, size: 36, color: 'muted' }).show(above + 0.3);
    const front = s.said('From the front');
    s.rect(880, 400, 160, 240, { fill: 'surface', width: 4 }).show(front, 0.3);
    s.text('2 cm', { x: 960, y: 672, size: 30 }).show(s.said('two centimetres wide'));
    s.text('3 cm', { x: 1060, y: 520, size: 30, anchor: 'left' }).show(
      s.said('three centimetres tall'),
    );
    s.text('from the front', { x: 960, y: 720, size: 36, color: 'muted' }).show(front + 0.3);
    const side = s.said('From the side');
    s.rect(1320, 400, 160, 240, { fill: 'surface', width: 4 }).show(side, 0.3);
    s.text('from the side', { x: 1400, y: 720, size: 36, color: 'muted' }).show(side + 0.3);
    s.text('Mostafa: a pizza!', { x: 900, y: 830, font: 'jost', size: 52, color: 'danger' }).show(
      s.said('it is a pizza'),
    );
    s.text('?', { x: 1180, y: 830, font: 'jost', size: 80, color: 'brassDeep' }).pop(
      s.said('what it really is'),
    );
  },

  // Scene 2: Faces, edges and vertices
  (s) => {
    const cube = box(2, 2, 2);
    const { pv, faces } = drawSolid(s, cube, 700, 520, 130);
    const P = pv.P;
    faces[0].color(s.said('a face is a flat surface'), 'tile', 0.4, 'fill');
    const vis = (a, b) =>
      pv.edges.find((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a)).vis;
    const mostafa = s.text('Mostafa: 3 faces', {
      x: 1200,
      y: 300,
      size: 44,
      color: 'danger',
      anchor: 'left',
    });
    mostafa.show(s.said('says it has three faces'));
    const hidden = s.said('count the hidden faces');
    strike(s, mostafa).draw(hidden, 0.4);
    s.text('Faces: 6', { x: 1200, y: 400, font: 'jost', size: 56, anchor: 'left' }).show(
      s.said('a cube has six faces'),
    );
    const groups = [
      [
        [2, 3],
        [3, 7],
        [7, 6],
        [6, 2],
      ],
      [
        [0, 1],
        [1, 5],
        [5, 4],
        [4, 0],
      ],
      [
        [0, 2],
        [1, 3],
        [4, 6],
        [5, 7],
      ],
    ];
    ['four round the top', 'four round the bottom', 'four going up'].forEach((words, gi) => {
      const at = s.said(words);
      for (const [a, b] of groups[gi]) {
        const shown = vis(a, b);
        const ln = s.line(P[a][0], P[a][1], P[b][0], P[b][1], {
          color: 'brass',
          width: shown ? 7 : 4,
          dash: shown ? undefined : '10 9',
        });
        if (shown) ln.draw(at, 0.5);
        else ln.show(at, 0.3);
      }
    });
    s.text('Edges: 12', { x: 1200, y: 520, font: 'jost', size: 56, anchor: 'left' }).show(
      s.said('so twelve edges'),
    );
    const top = s.said('four corners on top');
    const under = s.said('four underneath');
    [2, 3, 7, 6].forEach((i, k) =>
      s.dot(P[i][0], P[i][1], { r: 12, color: 'brassDeep' }).pop(top + k * 0.15),
    );
    [0, 1, 5, 4].forEach((i, k) =>
      s.dot(P[i][0], P[i][1], { r: 12, color: 'brassDeep' }).pop(under + k * 0.15),
    );
    s.text('Vertices: 8', { x: 1200, y: 640, font: 'jost', size: 56, anchor: 'left' }).show(
      s.said('a cube has eight vertices'),
    );
  },

  // Scene 3: A pattern: F + V - E = 2
  (s) => {
    const cols = [980, 1130, 1280, 1480];
    ['$F$', '$V$', '$E$', '$F + V$'].forEach((h, i) =>
      s.text(h, { x: cols[i], y: 250, size: 44, color: 'muted' }).show(0),
    );
    const rows = [
      ['cube', [6, 8, 12], null, 0],
      ['triangular prism', [5, 6, 9], 'A triangular prism has', 1],
      ['tetrahedron', [4, 4, 6], 'A tetrahedron', 2],
    ];
    const sumAt = s.said('Add the faces and the vertices');
    const moreAt = s.said('two more than the edges');
    rows.forEach(([name, n, words, i]) => {
      const y = 360 + i * 140;
      const at = words ? s.said(words) : 0;
      const g = s.group();
      const solid = i === 0 ? box(1, 1, 1) : i === 1 ? triPrism(1.1, 1.4) : tetra(1.3);
      drawSolid(s, solid, 300, y, 62, { group: g });
      s.text(name, { parent: g, x: 400, y, size: 38, anchor: 'left' });
      n.forEach((v, k) => s.text(String(v), { parent: g, x: cols[k], y, font: 'jost', size: 48 }));
      g.show(at, 0.4);
      s.text(String(n[0] + n[1]), {
        x: cols[3] - 40,
        y,
        font: 'jost',
        size: 48,
        color: 'brassDeep',
      }).show(sumAt + i * 0.4);
      s.math(`= ${n[2]} + 2`, { x: cols[3] + 90, y, size: 40, color: 'success' }).show(
        moreAt + i * 0.3,
      );
    });
    s.text('triangular-based pyramid', {
      x: 400,
      y: 698,
      size: 30,
      color: 'muted',
      anchor: 'left',
    }).show(s.said('triangular-based pyramid'));
    const rule = s.math('F + V - E = 2', { x: 960, y: 830, size: 64 });
    const at = s.said('faces plus vertices minus edges');
    rule.show(at);
    s.boxAround(rule, { color: 'brass', pad: 22, radius: 20 }).show(at + 0.3);
    s.text('for solids with flat faces and no holes', {
      x: 960,
      y: 930,
      size: 34,
      color: 'muted',
    }).show(s.said('flat faces and no holes'));
  },

  // Scene 4: Curved surfaces
  (s) => {
    const tin = cylinder(s, 480, 330, 110, 32, 230);
    tin.g.show(0);
    const flat = s.said('two flat faces');
    tin.top.color(flat, 'tile', 0.4, 'fill');
    s.text('2 flat faces', { x: 480, y: 670, size: 40 }).show(flat);
    s.text('curved surface: not a face', { x: 480, y: 730, size: 34, color: 'muted' }).show(
      s.said('a curved surface is not a face'),
    );
    const m = s.text('Mostafa: 3 faces', { x: 480, y: 220, size: 40, color: 'danger' });
    m.show(s.said('Mostafa counts it anyway'));
    strike(s, m).draw(s.said('a tin has three faces') + 0.8, 0.4);
    const cone = s.said('A cone has one flat face');
    const cog = s.group();
    s.path('M 900 600 L 1000 340 L 1100 600 A 100 30 0 0 1 900 600 Z', {
      parent: cog,
      fill: 'surface',
      width: 3,
    });
    s.path('M 900 600 A 100 30 0 0 1 1100 600', {
      parent: cog,
      color: 'muted',
      width: 2,
      dash: '10 9',
    });
    cog.show(cone, 0.4);
    s.text('1 flat face', { x: 1000, y: 690, size: 40 }).show(cone + 0.3);
    const sph = s.said('a sphere has no flat faces');
    const sg = s.group();
    s.circle(1440, 470, 120, { parent: sg, fill: 'surface', width: 3 });
    s.path('M 1320 470 A 120 34 0 0 0 1560 470', { parent: sg, width: 2 });
    s.path('M 1320 470 A 120 34 0 0 1 1560 470', {
      parent: sg,
      color: 'muted',
      width: 2,
      dash: '10 9',
    });
    sg.show(sph, 0.4);
    s.text('no flat faces', { x: 1440, y: 690, size: 40 }).show(sph + 0.3);
    const only = s.said('The formula is only for');
    const line = s.text('$F + V - E = 2$: only for solids whose faces are all flat', {
      x: 960,
      y: 850,
      size: 40,
    });
    line.show(only);
    s.boxAround(line, { color: 'brass', pad: 18, radius: 16 }).show(only + 0.3);
  },

  // Scene 5: Plan and elevations
  (s) => {
    const cubes = [
      [0, 0, 0],
      [1, 0, 0],
      [2, 0, 0],
      [0, 1, 0],
    ];
    const has = (x, y, z) => cubes.some((c) => c[0] === x && c[1] === y && c[2] === z);
    const all = { v: [], f: [] };
    for (const c of cubes)
      for (const p of box(1, 1, 1).v) all.v.push([p[0] + c[0], p[1] + c[1], p[2] + c[2]]);
    const pv = view(all, 520, 480, 120);
    const faces = [];
    for (const [x, y, z] of cubes) {
      const add = (n, pts) => {
        if (has(x + n[0], y + n[1], z + n[2])) return;
        const q = pts.map(([a, b, c]) => proj(pv, [x + a, y + b, z + c]));
        const depth = mean(pts.map(([a, b, c]) => pv.at([x + a, y + b, z + c])))[2];
        faces.push({ q, depth });
      };
      add(
        [0, 0, 1],
        [
          [0, 0, 1],
          [1, 0, 1],
          [1, 1, 1],
          [0, 1, 1],
        ],
      );
      add(
        [0, 1, 0],
        [
          [0, 1, 1],
          [1, 1, 1],
          [1, 1, 0],
          [0, 1, 0],
        ],
      );
      add(
        [1, 0, 0],
        [
          [1, 0, 1],
          [1, 0, 0],
          [1, 1, 0],
          [1, 1, 1],
        ],
      );
    }
    faces.sort((a, b) => a.depth - b.depth);
    for (const f of faces) s.path(pathOf(f.q), { fill: 'surface', width: 3 }).show(0);
    s.arrow('M 560 750 L 560 692', { color: 'muted', width: 3 }).show(0);
    s.text('front', { x: 590, y: 725, size: 32, color: 'muted', anchor: 'left' }).show(0);
    const g = 70;
    const grid = (x0, y0, c0, r0, cells, label, other, words, labelWords) => {
      const lab = s.said(labelWords);
      const lines = s.group();
      for (let i = 0; i <= c0; i++)
        s.line(x0 + i * g, y0, x0 + i * g, y0 + r0 * g, { parent: lines, color: 'line', width: 2 });
      for (let j = 0; j <= r0; j++)
        s.line(x0, y0 + j * g, x0 + c0 * g, y0 + j * g, { parent: lines, color: 'line', width: 2 });
      lines.show(lab, 0.3);
      const cx = x0 + (c0 * g) / 2;
      s.text(label, { x: cx, y: y0 + r0 * g + 34, size: 36 }).show(lab);
      s.text(other, { x: cx, y: y0 + r0 * g + 74, size: 30, color: 'muted' }).show(
        s.said(other) + 0.1,
      );
      const at = s.said(words);
      cells.forEach(([c, r], i) =>
        s
          .rect(x0 + c * g, y0 + r * g, g, g, { fill: 'tile', color: 'skyDeep', width: 4 })
          .show(at + i * 0.25, 0.25),
      );
    };
    grid(
      1010,
      220,
      5,
      2,
      [
        [1, 0],
        [2, 0],
        [3, 0],
      ],
      'plan',
      'top view',
      'three squares in a row',
      'The view from directly above',
    );
    grid(
      860,
      470,
      5,
      3,
      [
        [1, 1],
        [1, 2],
        [2, 2],
        [3, 2],
      ],
      'front elevation',
      'front view',
      'an L shape',
      'The view from the front',
    );
    grid(
      1300,
      470,
      3,
      3,
      [
        [1, 1],
        [1, 2],
      ],
      'side elevation',
      'side view',
      'two squares',
      'The view from the side',
    );
  },

  // Scene 6: Drawing to scale, and the riddle solved
  (s) => {
    const first = s.group();
    s.text('Drawing to scale', { parent: first, x: 960, y: 150, font: 'jost', size: 60 }).show(0);
    const scaleAt = s.said('A scale of one to five');
    s.text('1 : 5 means 1 cm on the drawing stands for 5 cm in real life', {
      parent: first,
      x: 960,
      y: 240,
      size: 36,
      color: 'brassDeep',
    }).show(scaleAt);
    const crateAt = s.said('A juice crate');
    const crate = box(4, 2.5, 3);
    const cg = s.group({ parent: first });
    const { pv } = drawSolid(s, crate, 470, 520, 62, { group: cg });
    cg.show(crateAt, 0.4);
    const mid = (a, b) => {
      const p = proj(pv, a);
      const q = proj(pv, b);
      return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    };
    const L = mid([0, 0, 3], [4, 0, 3]);
    const W = mid([4, 0, 3], [4, 0, 0]);
    const H = mid([0, 0, 3], [0, 2.5, 3]);
    const maxY = Math.max(...pv.P.map((p) => p[1]));
    const maxX = Math.max(...pv.P.map((p) => p[0]));
    s.text('40 cm', { parent: first, x: L[0], y: maxY + 32, size: 32 }).show(
      s.said('forty centimetres long'),
    );
    s.text('30 cm', { parent: first, x: maxX + 16, y: W[1] + 16, size: 32, anchor: 'left' }).show(
      s.said('thirty wide'),
    );
    s.text('25 cm', { parent: first, x: H[0] - 24, y: H[1], size: 32, anchor: 'right' }).show(
      s.said('twenty-five high'),
    );
    const div = s.math(['40 \\div 5 = 8,', '\\; 30 \\div 5 = 6,', '\\; 25 \\div 5 = 5'], {
      parent: first,
      x: 960,
      y: 800,
      size: 44,
    });
    div.part(0).show(s.said('Its plan is eight'));
    div.part(1).show(s.said('Its plan is eight') + 0.6);
    div.part(2).show(s.said('front view is eight by five'));
    const planAt = s.said('Its plan is eight');
    s.rect(900, 330, 320, 240, { parent: first, fill: 'tile', color: 'skyDeep', width: 4 }).show(
      planAt,
      0.3,
    );
    s.text('plan: 8 cm by 6 cm', { parent: first, x: 1060, y: 620, size: 34 }).show(planAt + 0.3);
    const fvAt = s.said('front view is eight by five');
    s.rect(1300, 370, 320, 200, { parent: first, fill: 'tile', color: 'skyDeep', width: 4 }).show(
      fvAt,
      0.3,
    );
    s.text('front view: 8 cm by 5 cm', { parent: first, x: 1460, y: 620, size: 34 }).show(
      fvAt + 0.3,
    );
    const back = s.said('Back to the riddle');
    first.hide(back - 0.2, 0.4);
    s.rect(340, 370, 160, 240, { fill: 'surface', width: 4 }).show(back + 0.3, 0.3);
    s.text('2 cm', { x: 420, y: 645, size: 30 }).show(back + 0.5);
    s.text('3 cm', { x: 520, y: 490, size: 30, anchor: 'left' }).show(back + 0.5);
    s.text("Hoda's drawing", { x: 420, y: 330, size: 32, color: 'muted' }).show(back + 0.3);
    const real = s.said('so the real thing is ten');
    s.math('\\times 5', { x: 680, y: 490, size: 48, color: 'brassDeep' }).show(real);
    const tin = cylinder(s, 960, 330, 100, 28, 300);
    tin.g.show(real, 0.4);
    s.text('10 cm across', { x: 960, y: 715, size: 32 }).show(real + 0.3);
    s.text('15 cm tall', { x: 1080, y: 480, size: 32, anchor: 'left' }).show(
      s.said('and fifteen tall'),
    );
    s.text('the tea tin', { x: 960, y: 790, font: 'jost', size: 48, color: 'success' }).show(
      s.said('It is the tea tin'),
    );
    const pizza = s.said("Mostafa's pizza");
    const pz = cylinder(s, 1440, 330, 100, 28, 300, { fill: 'dangerSoft', color: 'danger' });
    pz.g.show(pizza, 0.4);
    s.text('pizza, 15 cm thick', { x: 1440, y: 708, size: 32, color: 'danger' }).show(pizza + 0.3);
    s.text('a tower!', { x: 1440, y: 756, font: 'jost', size: 40, color: 'danger' }).show(
      s.said('that is a tower'),
    );
  },

  // Scene 7: Planes of symmetry
  (s) => {
    s.text('Planes of symmetry', { x: 960, y: 150, font: 'jost', size: 60 }).show(0);
    const pic = s.group();
    const cub = box(4, 1.8, 2.4);
    const pv = view(cub, 960, 440, 105);
    const planes = [
      [
        [2, 0, 0],
        [2, 0, 2.4],
        [2, 1.8, 2.4],
        [2, 1.8, 0],
      ],
      [
        [0, 0, 1.2],
        [4, 0, 1.2],
        [4, 1.8, 1.2],
        [0, 1.8, 1.2],
      ],
      [
        [0, 0.9, 0],
        [4, 0.9, 0],
        [4, 0.9, 2.4],
        [0, 0.9, 2.4],
      ],
    ];
    const three = s.said('two vertical and one horizontal');
    planes.forEach((pts, i) => {
      const p = planeOf(s, pv, pts, { parent: pic });
      p.show(three + i * 0.7, 0.3);
      if (i < 2) p.fade(three + (i + 1) * 0.7 - 0.1, 0.25, 0.3);
      else p.hide(s.said('Mostafa slices a cuboid diagonally') - 0.2, 0.3);
    });
    const diag = planeOf(
      s,
      pv,
      [
        [0, 0, 2.4],
        [4, 0, 2.4],
        [4, 1.8, 0],
        [0, 1.8, 0],
      ],
      { parent: pic, fill: 'dangerSoft', color: 'danger' },
    );
    const slice = s.said('Mostafa slices a cuboid diagonally');
    const cuboidGroup = s.group({ parent: pic });
    drawSolid(s, cub, 960, 440, 105, { group: cuboidGroup, fill: 'none' });
    cuboidGroup.show(s.said('A plane of symmetry cuts'), 0.4);
    const t1 = s.text('3 different lengths: 3 planes', { parent: pic, x: 960, y: 700, size: 44 });
    t1.show(s.said('A cuboid with three different lengths'));
    const t2 = s.text('2 vertical, 1 horizontal', {
      parent: pic,
      x: 960,
      y: 770,
      size: 38,
      color: 'muted',
    });
    t2.show(three);
    t1.hide(slice - 0.2, 0.3);
    t2.hide(slice - 0.2, 0.3);
    diag.show(slice + 0.3, 0.3);
    const notAt = s.said('not mirror images');
    s.text('same shape, not mirror images: not a plane of symmetry', {
      parent: pic,
      x: 960,
      y: 730,
      size: 38,
      color: 'danger',
    }).show(notAt);
    const cubeAt = s.said('A cube has three planes');
    pic.hide(cubeAt - 0.2, 0.4);
    const cube = box(2, 2, 2);
    const cpv = view(cube, 640, 460, 120);
    planeOf(s, cpv, [
      [0, 0, 2],
      [2, 0, 2],
      [2, 2, 0],
      [0, 2, 0],
    ]).show(s.said('six diagonal planes'), 0.3);
    drawSolid(s, cube, 640, 460, 120, { fill: 'none' }).g.show(cubeAt, 0.4);
    s.text('3 like the cuboid', { x: 1100, y: 360, size: 44, anchor: 'left' }).show(cubeAt + 0.3);
    s.text('+ 6 diagonal planes', { x: 1100, y: 460, size: 44, anchor: 'left' }).show(
      s.said('six diagonal planes'),
    );
    s.text('= 9 planes', {
      x: 1100,
      y: 560,
      font: 'jost',
      size: 56,
      anchor: 'left',
      color: 'success',
    }).show(s.said('so nine in all'));
  },

  // Scene 8: A shortcut for prisms, and your turn
  (s) => {
    s.text('Prism with regular polygon ends (not a cube)', { x: 960, y: 170, size: 40 }).show(0);
    const rule = s.text('planes = lines of symmetry of the end + 1', {
      x: 960,
      y: 255,
      font: 'jost',
      size: 46,
      color: 'brassDeep',
    });
    rule.show(s.said('Count the lines of symmetry'));
    const turn = s.said('Your challenge');
    const card = s.group();
    s.box({ parent: card, x: 960, y: 400, w: 1040, h: 130, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: a prism with regular 7-sided ends.', {
      parent: card,
      x: 920,
      y: 380,
      size: 38,
    });
    s.text('How many planes of symmetry?', {
      parent: card,
      x: 920,
      y: 428,
      size: 34,
      color: 'muted',
    });
    card.show(turn, 0.3);
    const prism7 = polyPrism(7, 1, 1.6);
    drawSolid(s, prism7, 420, 650, 95, { pitch: 0.35 }).g.show(turn + 0.4, 0.4);
    s.compassArc(1420, 400, 30, s.said('Pause the video'), 0.6);
    const lines = s.said('A regular seven-sided shape');
    // A regular heptagon with a vertex at the top; each line of symmetry joins a vertex to the
    // midpoint of the opposite side.
    const R = 112;
    const cx = 1000;
    const cy = 650;
    const ang = (k) => -Math.PI / 2 + (2 * Math.PI * k) / 7;
    const pts = [...Array(7).keys()].map((k) => [
      cx + R * Math.cos(ang(k)),
      cy + R * Math.sin(ang(k)),
    ]);
    s.path(pathOf(pts.map((p) => p.map(Math.round))), { fill: 'tile', width: 3 }).show(lines, 0.3);
    const apothem = R * Math.cos(Math.PI / 7);
    for (let k = 0; k < 7; k++) {
      const a = ang(k);
      s.line(
        Math.round(cx + R * Math.cos(a)),
        Math.round(cy + R * Math.sin(a)),
        Math.round(cx - apothem * Math.cos(a)),
        Math.round(cy - apothem * Math.sin(a)),
        { color: 'brassDeep', width: 3, dash: '8 7' },
      ).draw(lines + 0.3 + k * 0.2, 0.3);
    }
    s.math('7 + 1', { x: 1300, y: 650, size: 64, anchor: 'left' }).show(
      s.said('one more plane cuts across'),
    );
    s.math('= 8', { x: 1460, y: 650, size: 64, anchor: 'left', color: 'success' }).show(
      s.said('the answer is eight'),
    );
    s.text('Now try the lab', { x: 960, y: 860, font: 'jost', size: 44 }).show(
      s.said('Now try the lab'),
    );
  },
]);
