/* Scenes for "3D shapes" (Year 8, lesson 8.4). One function per scene of script.md; a step that
 * goes with words takes its time from them (s.said), so it appears when the voice says them.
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

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('3D shapes', { x: 960, y: 140, font: 'jost', size: 72 }).show(0);
    const items = [
      [box(2.4, 1.4, 1.6), 360, 'cuboid', 'A box of kahk'],
      [null, 720, 'cylinder', 'A tin of ful'],
      [null, 1020, 'cone', 'An ice-cream'],
      [null, 1290, 'sphere', 'a football'],
      [pyramid(2, 1.7), 1600, 'pyramid', 'And the pyramids'],
    ];
    for (const [solid, x, label, words] of items) {
      const at = s.said(words);
      const g = s.group();
      if (solid) drawSolid(s, solid, x, 470, 80, { group: g });
      else if (label === 'cylinder') {
        s.path(`M ${x - 80} 400 L ${x - 80} 540 A 80 24 0 0 0 ${x + 80} 540 L ${x + 80} 400`, {
          parent: g,
          fill: 'surface',
          width: 3,
        });
        s.ellipse(x, 400, 80, 24, { parent: g, fill: 'tile', width: 3 });
      } else if (label === 'cone') {
        s.path(`M ${x - 80} 560 L ${x} 380 L ${x + 80} 560 A 80 24 0 0 1 ${x - 80} 560 Z`, {
          parent: g,
          fill: 'surface',
          width: 3,
        });
      } else {
        s.circle(x, 470, 90, { parent: g, fill: 'surface', width: 3 });
        s.path(`M ${x - 90} 470 A 90 26 0 0 0 ${x + 90} 470`, { parent: g, width: 2 });
      }
      g.show(at, 0.4);
      s.text(label, { x, y: 660, size: 40, color: 'muted' }).show(at + 0.4);
    }
    s.text('length, width and height', { x: 960, y: 800, size: 40, color: 'muted' }).show(
      s.said('a shape with length'),
    );
  },

  // Scene 2: Faces, edges and vertices
  (s) => {
    const cube = box(2, 2, 2);
    const { pv, faces } = drawSolid(s, cube, 700, 520, 130);
    const P = pv.P;
    faces[0].color(s.said('A face is a flat'), 'tile', 0.4, 'fill');
    s.text('Faces: 6', { x: 1200, y: 360, font: 'jost', size: 56, anchor: 'left' }).show(
      s.said('A cube has six faces'),
    );
    const vis = (a, b) =>
      pv.edges.find((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a)).vis;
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
    ['Four round the top', 'Four round the bottom', 'And four going up'].forEach((words, gi) => {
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
    s.text('Edges: 12', { x: 1200, y: 480, font: 'jost', size: 56, anchor: 'left' }).show(
      s.said('twelve edges'),
    );
    const top = s.said('four on the top');
    const bottom = s.said('four on the bottom');
    [2, 3, 7, 6].forEach((i, k) =>
      s.dot(P[i][0], P[i][1], { r: 12, color: 'brassDeep' }).pop(top + k * 0.15),
    );
    [0, 1, 5, 4].forEach((i, k) =>
      s.dot(P[i][0], P[i][1], { r: 12, color: 'brassDeep' }).pop(bottom + k * 0.15),
    );
    s.text('Vertices: 8', { x: 1200, y: 600, font: 'jost', size: 56, anchor: 'left' }).show(
      s.said('eight vertices'),
    );
  },

  // Scene 3: Prisms
  (s) => {
    const prism = triPrism(2.2, 3);
    const { faces } = drawSolid(s, prism, 640, 470, 110, { yaw: -0.75, pitch: 0.38 });
    const ends = s.said('Its two ends');
    faces.forEach((f, i) => {
      if (f && i < 2) f.color(ends, 'tile', 0.4, 'fill');
    });
    s.text('Triangular prism', { x: 640, y: 210, font: 'jost', size: 56 }).show(
      s.said('so it is a triangular prism'),
    );
    [
      ['5 faces', 'so five faces'],
      ['9 edges', 'nine edges'],
      ['6 vertices', 'six vertices'],
    ].forEach(([t, words], i) =>
      s.text(t, { x: 1240, y: 340 + i * 100, size: 52, anchor: 'left' }).show(s.said(words)),
    );
    const rule = s.math(['F = n + 2,', '\\; E = 3n,', '\\; V = 2n'], { x: 960, y: 820, size: 60 });
    rule.part(0).show(s.said('n plus two faces'));
    rule.part(1).show(s.said('three n edges'));
    rule.part(2).show(s.said('two n vertices'));
    s.boxAround(rule, { color: 'line', pad: 24, radius: 20 }).show(s.said('For any prism'));
  },

  // Scene 4: Pyramids and curved solids
  (s) => {
    const first = s.group();
    const pyr = pyramid(2.4, 2.2);
    const { pv } = drawSolid(s, pyr, 640, 470, 120, { group: first, yaw: -0.4, pitch: 0.3 });
    const apex = pv.P[4];
    const apexAt = s.said('called the apex');
    s.dot(apex[0], apex[1], { parent: first, r: 12, color: 'skyDeep' }).pop(apexAt);
    s.text('apex', {
      parent: first,
      x: apex[0] + 30,
      y: apex[1] - 20,
      size: 40,
      color: 'skyDeep',
      anchor: 'left',
    }).show(apexAt + 0.2);
    [
      ['5 faces', 'five faces'],
      ['8 edges', 'eight edges'],
      ['5 vertices', 'and five vertices'],
    ].forEach(([t, words], i) =>
      s
        .text(t, { parent: first, x: 1240, y: 360 + i * 100, size: 52, anchor: 'left' })
        .show(s.said(words)),
    );
    const rule = s.math(['F = n + 1,', '\\; E = 2n,', '\\; V = n + 1'], {
      parent: first,
      x: 960,
      y: 820,
      size: 60,
    });
    rule.part(0).show(s.said('n plus one faces'));
    rule.part(1).show(s.said('two n edges'));
    rule.part(2).show(s.said('n plus one vertices'));
    s.boxAround(rule, { parent: first, color: 'line', pad: 24, radius: 20 }).show(
      s.said('For a base with'),
    );
    const curved = s.said('Some solids have curved');
    first.hide(curved - 0.2, 0.4);
    const cyl = s.said('A cylinder has');
    const cyg = s.group();
    s.path('M 380 360 L 380 560 A 100 30 0 0 0 580 560 L 580 360', {
      parent: cyg,
      fill: 'surface',
      width: 3,
    });
    s.path('M 380 560 A 100 30 0 0 1 580 560', {
      parent: cyg,
      color: 'muted',
      width: 2,
      dash: '10 9',
    });
    s.ellipse(480, 360, 100, 30, { parent: cyg, fill: 'tile', width: 3 });
    cyg.show(cyl, 0.4);
    s.text('2 flat faces', { x: 480, y: 680, size: 40 }).show(s.said('two flat circle faces'));
    s.text('1 curved surface', { x: 480, y: 740, size: 36, color: 'muted' }).show(
      s.said('and one curved surface'),
    );
    const cone = s.said('A cone has');
    const cog = s.group();
    s.path('M 860 580 L 960 340 L 1060 580 A 100 30 0 0 1 860 580 Z', {
      parent: cog,
      fill: 'surface',
      width: 3,
    });
    s.path('M 860 580 A 100 30 0 0 1 1060 580', {
      parent: cog,
      color: 'muted',
      width: 2,
      dash: '10 9',
    });
    cog.show(cone, 0.4);
    s.text('1 flat face', { x: 960, y: 680, size: 40 }).show(s.said('one flat circle face'));
    s.text('and an apex', { x: 960, y: 740, size: 36, color: 'muted' }).show(s.said('and an apex'));
    const sph = s.said('A sphere has');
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
    s.text('1 curved surface', { x: 1440, y: 680, size: 40 }).show(
      s.said('just one curved surface'),
    );
  },

  // Scene 5: A pattern
  (s) => {
    s.math('F + V - E', { x: 960, y: 220, size: 80 }).show(0);
    const rows = [
      ['cube', '6 + 8 - 12', 'For the cube'],
      ['triangular prism', '5 + 6 - 9', 'For the triangular prism'],
      ['square-based pyramid', '5 + 5 - 8', 'For the square-based pyramid'],
    ];
    rows.forEach(([name, sum, words], i) => {
      const y = 380 + i * 120;
      const at = s.said(words);
      s.text(name, { x: 560, y, size: 44, anchor: 'left', color: 'muted' }).show(at);
      s.math(sum, { x: 1060, y, size: 60, anchor: 'left' }).show(at + 0.6);
      s.math('= 2', { x: 1370, y, size: 60, anchor: 'left' }).show(s.said('is two', i + 1));
    });
    const rule = s.math('F + V - E = 2', { x: 960, y: 820, size: 72 });
    const at = s.said('Faces plus vertices minus edges');
    rule.show(at);
    s.boxAround(rule, { color: 'brass', pad: 24, radius: 20 }).show(at + 0.3);
    s.text('for solids with flat faces and no holes', {
      x: 960,
      y: 925,
      size: 34,
      color: 'muted',
    }).show(s.said('It works for every solid'));
  },

  // Scene 6: Nets
  (s) => {
    s.text('Nets of a cube', { x: 960, y: 160, font: 'jost', size: 64 }).show(0);
    const sq = 100;
    const square = (x, y, o = {}) =>
      s.rect(x - sq / 2, y - sq / 2, sq, sq, {
        fill: o.fill || 'surface',
        width: 3,
        color: o.color,
        // Under the text layer, so that the letters A and B show inside the squares.
        layer: 'under',
      });
    // The good net: a row of four, one square above the second, one below the third.
    const goodAt = s.said('Here is a row of four');
    const gx = [410, 510, 610, 710];
    const good = [...gx.map((x) => square(x, 470)), square(gx[1], 370), square(gx[2], 570)];
    good.forEach((g, i) => g.show(goodAt + i * 0.15, 0.25));
    const folds = s.said('Fold it');
    const cube = drawSolid(s, box(1, 1, 1), 520, 790, 70);
    cube.g.show(folds + 0.6, 0.4);
    s.path('M 640 780 l 18 18 l 34 -38', { color: 'success', width: 6 }).draw(
      s.said('closes up into a'),
      0.5,
    );
    s.text('folds into a cube', {
      x: 720,
      y: 790,
      size: 36,
      color: 'success',
      anchor: 'left',
    }).show(s.said('closes up into a') + 0.4);
    // The shape that fails: both extra squares above the row.
    const badAt = s.said('In this shape');
    const bx = [1210, 1310, 1410, 1510];
    const bad = [
      ...bx.map((x) => square(x, 520)),
      square(bx[0], 420, { fill: 'dangerSoft', color: 'danger' }),
      square(bx[2], 420, { fill: 'dangerSoft', color: 'danger' }),
    ];
    bad.forEach((g, i) => g.show(badAt + i * 0.15, 0.25));
    const open = s.said('the bottom is left open');
    s.line(1190, 640, 1230, 680, { color: 'danger', width: 6 }).draw(open, 0.3);
    s.line(1230, 640, 1190, 680, { color: 'danger', width: 6 }).draw(open + 0.2, 0.3);
    s.text('not a net', { x: 1260, y: 660, size: 36, color: 'danger', anchor: 'left' }).show(
      open + 0.4,
    );
    // The rule: one square between them makes opposite faces.
    const rule = s.said('two squares with one square between');
    s.text('A', { x: gx[1], y: 470, size: 48, font: 'jost', color: 'brassDeep' }).show(rule);
    s.text('B', { x: gx[3], y: 470, size: 48, font: 'jost', color: 'brassDeep' }).show(rule + 0.2);
    const opp = s.said('become opposite faces');
    s.bracket(gx[1], gx[3], 285, {}).draw(opp, 0.5);
    s.text('opposite faces', { x: gx[2], y: 250, size: 36, color: 'brassDeep' }).show(opp + 0.3);
  },

  // Scene 7: Plan and elevations
  (s) => {
    // Four cubes: three in a row and one on top of the left cube.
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
    const pv = view(all, 520, 500, 120);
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
    s.arrow('M 560 770 L 560 712', { color: 'muted', width: 3 }).show(0);
    s.text('front', { x: 590, y: 745, size: 32, color: 'muted', anchor: 'left' }).show(0);
    const g = 70;
    const grid = (x0, y0, cols, rows, cells, label, words, labelWords) => {
      const lab = s.said(labelWords);
      const lines = s.group();
      for (let i = 0; i <= cols; i++)
        s.line(x0 + i * g, y0, x0 + i * g, y0 + rows * g, {
          parent: lines,
          color: 'line',
          width: 2,
        });
      for (let j = 0; j <= rows; j++)
        s.line(x0, y0 + j * g, x0 + cols * g, y0 + j * g, {
          parent: lines,
          color: 'line',
          width: 2,
        });
      lines.show(lab, 0.3);
      s.text(label, { x: x0 + (cols * g) / 2, y: y0 + rows * g + 40, size: 38 }).show(lab);
      const at = s.said(words);
      cells.forEach(([c, r], i) =>
        s
          .rect(x0 + c * g, y0 + r * g, g, g, { fill: 'tile', color: 'skyDeep', width: 4 })
          .show(at + i * 0.25, 0.25),
      );
    };
    grid(
      1010,
      210,
      5,
      2,
      [
        [1, 0],
        [2, 0],
        [3, 0],
      ],
      'plan',
      'three squares in a row',
      'The plan is the view',
    );
    grid(
      860,
      500,
      5,
      3,
      [
        [1, 1],
        [1, 2],
        [2, 2],
        [3, 2],
      ],
      'front elevation',
      'an L',
      'The front elevation is',
    );
    grid(
      1320,
      500,
      3,
      3,
      [
        [1, 1],
        [1, 2],
      ],
      'side elevation',
      'just two squares',
      'The side elevation is',
    );
  },

  // Scene 8: Symmetry and summary
  (s) => {
    const pic = s.group();
    const cub = box(4, 1.8, 2.4);
    // The planes are made first, so that the cuboid's edges are drawn over them.
    const pv = view(cub, 960, 430, 110);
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
    ['across its length', 'across its width', 'across its height'].forEach((words, i) => {
      const at = s.said(words);
      const p = s.path(pathOf(planes[i].map((q) => proj(pv, q))), {
        parent: pic,
        fill: '#F6EEDD',
        color: 'brassDeep',
        width: 3,
        allow: 'a plane of symmetry is drawn through the solid',
      });
      p.show(at, 0.3);
      if (i < 2) p.fade(s.said(['across its width', 'across its height'][i]) - 0.2, 0.25, 0.3);
    });
    drawSolid(s, cub, 960, 430, 110, { group: pic, fill: 'none' });
    s.text('Cuboid, 3 different lengths: 3 planes', { parent: pic, x: 960, y: 700, size: 48 }).show(
      s.said('A cuboid with three different lengths'),
    );
    s.text('Cube: 9 planes', { parent: pic, x: 960, y: 780, size: 48 }).show(
      s.said('A cube has nine'),
    );
    const sum = s.said('So, to sum up');
    pic.hide(sum - 0.3, 0.4);
    const lines = [
      ['Count faces, edges and vertices in groups', 'Count faces, edges'],
      ['Prism: $n + 2$, $3n$, $2n$. Pyramid: $n + 1$, $2n$, $n + 1$', 'Use the rules for prisms'],
      ['Check: $F + V - E = 2$', 'and check with faces'],
    ];
    lines.forEach(([t, words], i) =>
      s.text(t, { x: 560, y: 300 + i * 120, size: 44, anchor: 'left' }).show(s.said(words)),
    );
    const turn = s.said('Now pause the video');
    const card = s.group();
    s.box({ parent: card, x: 960, y: 780, w: 860, h: 140, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: try the lab', { parent: card, x: 910, y: 780, font: 'jost', size: 56 });
    card.show(turn, 0.3);
    s.compassArc(1300, 780, 34, turn + 0.4, 0.6);
  },
]);
