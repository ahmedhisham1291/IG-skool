/* Scenes for "Calculating the surface area of triangular prisms, pyramids and cylinders"
 * (Year 8, lesson 15.5). One function per scene of script.md; a step that goes with words takes
 * its time from them (s.said), so it appears when the voice says them. Every solid is projected
 * from its true 3D coordinates and every net is drawn to scale from its lengths.
 * Rendered by tooling/lesson-video. */
/* global lessonVideo */

const R1 = (x) => Math.round(x * 10) / 10;

/** An orthographic view: turn by yaw about the vertical axis, then tilt the camera down by pitch. */
const view = (yawDeg, pitchDeg) => {
  const a = (yawDeg * Math.PI) / 180;
  const p = (pitchDeg * Math.PI) / 180;
  const [ca, sa, cp, sp] = [Math.cos(a), Math.sin(a), Math.cos(p), Math.sin(p)];
  return {
    proj: (v) => [v[0] * ca + v[2] * sa, v[1] * cp - (-v[0] * sa + v[2] * ca) * sp],
    eye: [-cp * sa, sp, cp * ca],
    cp,
    sp,
  };
};

/** Screen points of 3D points, at u px per cm, with the solid's box centred on (cx, cy). */
const fitter = (verts, V, u, cx, cy) => {
  const P = verts.map(V.proj);
  const xs = P.map((p) => p[0]);
  const ys = P.map((p) => p[1]);
  const ox = cx - (u * (Math.min(...xs) + Math.max(...xs))) / 2;
  const oy = cy + (u * (Math.min(...ys) + Math.max(...ys))) / 2;
  return (v) => {
    const q = V.proj(v);
    return [R1(ox + u * q[0]), R1(oy - u * q[1])];
  };
};

/** Draws a convex solid: faces seen from the camera in ink, hidden edges dashed. */
const solid = (s, verts, faces, V, u, cx, cy, fillOf = () => 'surface') => {
  const at = fitter(verts, V, u, cx, cy);
  const P = verts.map(at);
  const c = [0, 1, 2].map((k) => verts.reduce((t, v) => t + v[k], 0) / verts.length);
  const seen = new Set();
  const key = (i, j) => `${Math.min(i, j)}-${Math.max(i, j)}`;
  const items = [];
  const faceItems = [];
  faces.forEach((f, fi) => {
    const [A, B, D] = [verts[f[0]], verts[f[1]], verts[f[2]]];
    const e1 = [0, 1, 2].map((k) => B[k] - A[k]);
    const e2 = [0, 1, 2].map((k) => D[k] - A[k]);
    const n = [
      e1[1] * e2[2] - e1[2] * e2[1],
      e1[2] * e2[0] - e1[0] * e2[2],
      e1[0] * e2[1] - e1[1] * e2[0],
    ];
    const m = [0, 1, 2].map((k) => f.reduce((t, i) => t + verts[i][k], 0) / f.length);
    const out = n.reduce((t, x, k) => t + x * (m[k] - c[k]), 0);
    const look = n.reduce((t, x, k) => t + x * V.eye[k], 0) * Math.sign(out);
    if (look <= 1e-9) return;
    f.forEach((i, k) => seen.add(key(i, f[(k + 1) % f.length])));
    const d = `M ${f.map((i) => P[i].join(' ')).join(' L ')} Z`;
    const it = s.path(d, { fill: fillOf(fi), width: 4, layer: 'under' });
    items.push(it);
    faceItems.push(it);
  });
  faces.forEach((f) =>
    f.forEach((i, k) => {
      const j = f[(k + 1) % f.length];
      if (seen.has(key(i, j))) return;
      seen.add(key(i, j));
      items.push(
        s.line(...P[i], ...P[j], { color: 'muted', width: 3, dash: '12 10', layer: 'under' }),
      );
    }),
  );
  const box = {
    x: Math.min(...P.map((p) => p[0])),
    x2: Math.max(...P.map((p) => p[0])),
    y: Math.min(...P.map((p) => p[1])),
    y2: Math.max(...P.map((p) => p[1])),
  };
  return { P, at, box, items, faceItems, show: (t) => items.forEach((it) => it.show(t, 0.4)) };
};

/** A triangular prism with end triangle tri (points in cm), running back by L. */
const prismSolid = (s, tri, L, V, u, cx, cy, fillOf) => {
  const v = [...tri.map((p) => [p[0], p[1], 0]), ...tri.map((p) => [p[0], p[1], -L])];
  const faces = [
    [0, 1, 2],
    [3, 4, 5],
    [0, 1, 4, 3],
    [1, 2, 5, 4],
    [2, 0, 3, 5],
  ];
  return solid(s, v, faces, V, u, cx, cy, fillOf);
};

/** A pyramid on a regular n-sided base of side a with slant height l; one base edge at the front. */
const pyramidSolid = (s, n, a, l, V, u, cx, cy, fillOf) => {
  const ri = a / (2 * Math.tan(Math.PI / n));
  const R = a / (2 * Math.sin(Math.PI / n));
  const H = Math.sqrt(l * l - ri * ri);
  const v = [];
  for (let k = 0; k < n; k += 1) {
    const t = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * k) / n;
    v.push([R * Math.cos(t), 0, -R * Math.sin(t)]);
  }
  v.push([0, H, 0]);
  const faces = [Array.from({ length: n }, (_, k) => k)];
  for (let k = 0; k < n; k += 1) faces.push([k, (k + 1) % n, n]);
  return { ...solid(s, v, faces, V, u, cx, cy, fillOf), H, ri };
};

/** A cylinder of radius r and height h standing on its base, at u px per cm, centred on (cx, cy). */
const cylinder = (s, r, h, pitch, u, cx, cy, lid = 'tile') => {
  const V = view(0, pitch);
  const rx = R1(r * u);
  const ry = R1(r * V.sp * u);
  const H = R1(h * V.cp * u);
  const ty = cy - H / 2;
  const by = cy + H / 2;
  const side = s.path(
    `M ${cx - rx} ${ty} L ${cx - rx} ${by} A ${rx} ${ry} 0 0 0 ${cx + rx} ${by} L ${cx + rx} ${ty}`,
    { fill: 'surface', width: 4, layer: 'under' },
  );
  const back = s.path(`M ${cx - rx} ${by} A ${rx} ${ry} 0 0 1 ${cx + rx} ${by}`, {
    color: 'muted',
    width: 3,
    dash: '12 10',
    layer: 'under',
  });
  const top = s.ellipse(cx, ty, rx, ry, { fill: lid, width: 4, layer: 'under' });
  return { rx, ry, ty, by, items: [side, back, top], top };
};

/** The net of a triangular prism with a 6, 8, 10 cm right-angled end and length 12 cm. */
const prismNet = (s, u, x0, top) => {
  const xs = [x0, x0 + 6 * u, x0 + 14 * u, x0 + 24 * u];
  const bot = top + 12 * u;
  const rects = [0, 1, 2].map((i) =>
    s.path(`M ${xs[i]} ${top} H ${xs[i + 1]} V ${bot} H ${xs[i]} Z`, {
      fill: 'surface',
      width: 4,
      layer: 'under',
    }),
  );
  // the right angle sits at the left end of the 8 cm rectangle, next to the 6 cm rectangle
  const tris = [
    s.path(`M ${xs[1]} ${top} L ${xs[2]} ${top} L ${xs[1]} ${top - 6 * u} Z`, {
      fill: 'surface',
      width: 4,
      layer: 'under',
    }),
    s.path(`M ${xs[1]} ${bot} L ${xs[2]} ${bot} L ${xs[1]} ${bot + 6 * u} Z`, {
      fill: 'surface',
      width: 4,
      layer: 'under',
    }),
  ];
  return { xs, top, bot, rects, tris };
};

const TRI = [
  [0, 0],
  [8, 0],
  [0, 6],
];
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Eid presents', { x: 960, y: 250, size: 40, color: 'muted' }).show(0, 0.4);
    const prism = prismSolid(s, TRI, 12, view(35, 32), 28, 480, 520);
    prism.show(s.said('One box is a triangular prism'));
    const pyr = pyramidSolid(s, 4, 6, 5, view(-30, 24), 50, 960, 540);
    pyr.show(s.said('One is a pyramid'));
    const cyl = cylinder(s, 3, 8, 22, 36, 1440, 520, 'surface');
    const tube = s.said('a cylinder');
    cyl.items.forEach((it) => it.show(tube, 0.4));
    const cover = s.said('The paper must cover every face');
    [...prism.faceItems, ...pyr.faceItems].forEach((it, i) =>
      it.color(cover + i * 0.15, 'tile', 0.4, 'fill'),
    );
    cyl.items[0].color(cover + 1.2, 'tile', 0.4, 'fill');
    cyl.top.color(cover + 1.2, 'tile', 0.4, 'fill');
    s.text('surface area = the total area of all the faces', {
      x: 960,
      y: 820,
      size: 44,
      color: 'brassDeep',
    }).show(s.said('The total area of all the faces'));
    s.text('Surface area', { x: 960, y: 160, size: 64, font: 'jost' }).show(
      s.said('is called the surface area'),
    );
  },

  // Scene 2: Nets
  (s) => {
    s.text('Nets', { x: 960, y: 160, size: 64, font: 'jost' }).show(0, 0.4);
    const V = view(35, 32);
    const here = s.said('Here is a triangular prism');
    const pr = prismSolid(s, TRI, 12, V, 30, 470, 480, (i) => (i === 0 ? 'tile' : 'surface'));
    pr.show(here);
    s.text('length 12 cm', { x: 470, y: pr.box.y2 + 50, size: 36, color: 'brassDeep' }).show(
      s.said('twelve centimetres long'),
    );
    s.text('ends: 6, 8 and 10 cm', { x: 470, y: pr.box.y2 + 100, size: 36, color: 'skyDeep' }).show(
      s.said('with sides six'),
    );
    const net = prismNet(s, 20, 1060, 400);
    const unfold = s.said('Unfold it');
    [...net.rects, ...net.tris].forEach((it, i) => it.draw(unfold + i * 0.3, 0.8));
    const tri = s.said('two triangles');
    net.tris.forEach((it) => it.color(tri, 'tile', 0.4, 'fill'));
    const rect = s.said('three rectangles');
    ['6 \\times 12', '8 \\times 12', '10 \\times 12'].forEach((t, i) =>
      s.math(t, { x: (net.xs[i] + net.xs[i + 1]) / 2, y: 520, size: 34 }).show(rect + i * 0.3),
    );
    s.text('5 faces', { x: 960, y: 880, size: 48, font: 'jost', color: 'brassDeep' }).show(
      s.said('Five faces in all'),
    );
  },

  // Scene 3: Surface area of a triangular prism
  (s) => {
    const net = prismNet(s, 14, 140, 456);
    [...net.rects, ...net.tris].forEach((it) => it.show(0, 0.4));
    net.tris.forEach((it) => it.color(0, 'tile', 0.01, 'fill'));
    ['6', '8', '10'].forEach((t, i) =>
      s.math(t, { x: (net.xs[i] + net.xs[i + 1]) / 2, y: 540, size: 34 }).show(0, 0.4),
    );
    s.math('12', { x: 510, y: 540, size: 34, color: 'brassDeep' }).show(0, 0.4);
    const tri = s.math(['\\tfrac{1}{2} \\times 8 \\times 6', '= 24', ',\\; 2 \\times 24', '= 48'], {
      x: 1100,
      y: 280,
      size: 54,
    });
    tri.part(0).show(s.said('Each triangle is a half'));
    tri.part(1).show(s.said('That is twenty-four'));
    tri.part(2).show(s.said('Two triangles make'));
    tri.part(3).show(s.said('forty-eight'));
    const rec = s.math(
      ['6 \\times 12 + 8 \\times 12 + 10 \\times 12', '= 72 + 96 + 120', '= 288'],
      { x: 1100, y: 420, size: 46 },
    );
    rec.part(0).show(s.said('The rectangles are'));
    rec.part(1).show(s.said('That is seventy-two'));
    rec.part(2).show(s.said('Together'));
    const per = s.math(['\\text{perimeter } 6 + 8 + 10', '= 24', ',\\; 24 \\times 12', '= 288'], {
      x: 1100,
      y: 580,
      size: 46,
      color: 'muted',
    });
    per.part(0).show(s.said('A quicker way'));
    per.part(1).show(s.said('the triangle is twenty-four'));
    per.part(2).show(s.said('Twenty-four times twelve'));
    per.part(3).show(s.said('is also two hundred'));
    const sum = s.math(['48 + 288', '= 336 \\text{ cm}^2'], {
      x: 1100,
      y: 760,
      size: 64,
      colors: [null, 'brassDeep'],
    });
    sum.part(0).show(s.said('Add the parts'));
    sum.part(1).show(s.said('three hundred and thirty-six'));
  },

  // Scene 4: Square-based pyramids
  (s) => {
    const V = view(-30, 24);
    const py = pyramidSolid(s, 4, 6, 5, V, 52, 470, 420);
    py.show(0);
    const apex = py.at([0, py.H, 0]);
    const front = py.at([0, 0, py.ri]);
    const centre = py.at([0, 0, 0]);
    const slant = s.said('Its height is the slant height');
    s.line(...apex, ...front, { color: 'brassDeep', width: 6 }).draw(slant, 0.8);
    s.text('slant height 5 cm', { x: 470, y: 700, size: 36, color: 'brassDeep' }).show(slant + 0.6);
    const vert = s.said('It is not the vertical height');
    s.line(...apex, ...centre, { color: 'muted', width: 3, dash: '12 10' }).show(vert, 0.4);
    const k1 = py.at([0, 0.5, 0]);
    const k2 = py.at([0, 0.5, 0.5]);
    const k3 = py.at([0, 0, 0.5]);
    s.path(`M ${k1.join(' ')} L ${k2.join(' ')} L ${k3.join(' ')}`, {
      color: 'muted',
      width: 3,
    }).show(vert, 0.4);
    s.line(...centre, ...front, { color: 'muted', width: 3, dash: '12 10' }).show(vert, 0.4);
    s.text('vertical height 4 cm', { x: 470, y: 750, size: 36, color: 'muted' }).show(vert + 0.4);
    const fl = py.at([-3, 0, py.ri]);
    const fr = py.at([3, 0, py.ri]);
    s.text('base 6 cm', {
      x: (fl[0] + fr[0]) / 2,
      y: py.box.y2 + 40,
      size: 34,
      color: 'skyDeep',
    }).show(s.said('Take a base of six'));
    const base = s.math(['\\text{base } 6 \\times 6', '= 36'], { x: 1250, y: 300, size: 54 });
    base.part(0).show(s.said('The base is thirty-six'));
    base.part(1).show(s.said('thirty-six'));
    const each = s.math(['\\tfrac{1}{2} \\times 6 \\times 5', '= 15'], {
      x: 1250,
      y: 440,
      size: 54,
    });
    each.part(0).show(s.said('Each triangle is a half'));
    each.part(1).show(s.said('which is fifteen'));
    const four = s.math(['4 \\times 15', '= 60'], { x: 1250, y: 580, size: 54 });
    four.part(0).show(s.said('Four triangles make sixty'));
    four.part(1).show(s.said('sixty'));
    const tot = s.math(['36 + 60', '= 96 \\text{ cm}^2'], {
      x: 1250,
      y: 740,
      size: 64,
      colors: [null, 'brassDeep'],
    });
    tot.part(0).show(s.said('The surface area is ninety-six') - 0.5);
    tot.part(1).show(s.said('ninety-six square centimetres'));
  },

  // Scene 5: Triangle-based pyramids
  (s) => {
    s.text('Triangle-based pyramid', { x: 960, y: 160, size: 56, font: 'jost' }).show(0, 0.4);
    const u = 16;
    const [cx, cy] = [440, 450];
    const R = (10 / Math.sqrt(3)) * u;
    const B = [-90, 30, 150].map((d) => [
      R1(cx + R * Math.cos((d * Math.PI) / 180)),
      R1(cy + R * Math.sin((d * Math.PI) / 180)),
    ]);
    const here = s.said('Here is its net');
    const sides = [
      [0, 1],
      [1, 2],
      [2, 0],
    ].map(([i, j]) => {
      const m = mid(B[i], B[j]);
      const dx = m[0] - cx;
      const dy = m[1] - cy;
      const dl = Math.hypot(dx, dy);
      const tip = [R1(m[0] + (dx / dl) * 12 * u), R1(m[1] + (dy / dl) * 12 * u)];
      s.path(`M ${B[i].join(' ')} L ${B[j].join(' ')} L ${tip.join(' ')} Z`, {
        fill: 'surface',
        width: 4,
        layer: 'under',
      }).show(here, 0.4);
      return { m, tip };
    });
    s.path(`M ${B.map((p) => p.join(' ')).join(' L ')} Z`, {
      fill: 'tile',
      width: 4,
      layer: 'under',
    }).show(here, 0.4);
    const bh = s.said('a height of eight point seven');
    const bm = mid(B[1], B[2]);
    s.line(...B[0], ...bm, { color: 'skyDeep', width: 3, dash: '10 8', layer: 'under' }).show(
      bh,
      0.4,
    );
    s.text('blue: base 10 cm, height 8.7 cm', {
      x: 440,
      y: 230,
      size: 32,
      color: 'skyDeep',
    }).show(bh + 0.3);
    const ar = s.math(['\\tfrac{1}{2} \\times 10 \\times 8.7', '= 43.5'], {
      x: 1250,
      y: 330,
      size: 54,
    });
    ar.part(0).show(s.said('Its area is a half'));
    ar.part(1).show(s.said('That is forty-three point five'));
    const sl = s.said('Each sloping face has slant height');
    const f0 = sides[0];
    s.line(...f0.m, ...f0.tip, { color: 'brassDeep', width: 4, dash: '12 8', layer: 'under' }).show(
      sl,
      0.4,
    );
    s.text('brass: slant height 12 cm', {
      x: 440,
      y: 272,
      size: 32,
      color: 'brassDeep',
    }).show(sl + 0.3);
    const fc = s.math(['\\tfrac{1}{2} \\times 10 \\times 12', '= 60'], {
      x: 1250,
      y: 470,
      size: 54,
    });
    fc.part(0).show(s.said('So each one is a half'));
    fc.part(1).show(s.said('which is sixty'));
    const three = s.math(['3 \\times 60', '= 180'], { x: 1250, y: 610, size: 54 });
    three.part(0).show(s.said('Three of them make'));
    three.part(1).show(s.said('one hundred and eighty'));
    const tot = s.math(['43.5 + 180', '= 223.5 \\text{ cm}^2'], {
      x: 1250,
      y: 770,
      size: 60,
      colors: [null, 'brassDeep'],
    });
    tot.part(0).show(s.said('The total is'));
    tot.part(1).show(s.said('two hundred and twenty-three point five'));
  },

  // Scene 6: The net of a cylinder
  (s) => {
    const cyl = cylinder(s, 3, 8, 22, 30, 380, 500);
    cyl.items.forEach((it) => it.show(0, 0.4));
    const u = 24;
    const W = R1(2 * Math.PI * 3 * u);
    const [nx, top] = [1150, 404];
    const left = R1(nx - W / 2);
    const bot = top + 8 * u;
    const R = 3 * u;
    const net = s.said('two circles and a rectangle');
    const rect = s.rect(left, top, W, 8 * u, { fill: 'surface', width: 4, layer: 'under' });
    rect.draw(net, 0.8);
    s.circle(nx, top - R, R, { fill: 'tile', width: 4, layer: 'under' }).draw(net + 0.4, 0.6);
    s.circle(nx, bot + R, R, { fill: 'tile', width: 4, layer: 'under' }).draw(net + 0.6, 0.6);
    rect.color(s.said('The label is the rectangle'), 'tile', 0.4, 'fill');
    s.text('h', {
      x: left - 40,
      y: (top + bot) / 2,
      size: 44,
      color: 'skyDeep',
      font: 'jost',
    }).show(s.said('height of the tin'));
    s.ellipse(380, cyl.ty, cyl.rx + 14, cyl.ry + 10, { color: 'brass', width: 5 }).draw(
      s.said('Its width goes once round'),
      1.2,
    );
    const wid = s.said('the circumference');
    const ay = bot - 30;
    s.arrow(`M ${nx} ${ay} H ${left + W - 10}`, { color: 'brassDeep', width: 3 }).draw(wid, 0.5);
    s.arrow(`M ${nx} ${ay} H ${left + 10}`, { color: 'brassDeep', width: 3 }).draw(wid, 0.5);
    s.math('2\\pi r', { x: nx, y: ay - 36, size: 40, color: 'brassDeep' }).show(wid + 0.3);
    const circ = s.said('The two circles give');
    s.math('\\pi r^2', { x: nx + R + 70, y: top - R, size: 40 }).show(circ);
    s.math('\\pi r^2', { x: nx + R + 70, y: bot + R, size: 40 }).show(circ);
    s.math('\\text{2 circles: } 2\\pi r^2', { x: 1640, y: 500, size: 40 }).show(circ + 0.6);
    s.math('2\\pi r \\times h', { x: nx, y: top + 50, size: 44 }).show(
      s.said('The rectangle gives'),
    );
    const sa = s.math('\\text{surface area} = 2\\pi r^2 + 2\\pi rh', {
      x: 960,
      y: 890,
      size: 56,
    });
    const end = s.said('So the surface area of a cylinder');
    sa.show(end);
    s.boxAround(sa, { color: 'brass' }).draw(end + 0.6, 0.6);
  },

  // Scene 7: Cylinders, closed and open
  (s) => {
    const cyl = cylinder(s, 3, 8, 22, 30, 400, 520);
    cyl.items.forEach((it) => it.show(0, 0.4));
    s.line(400, cyl.ty, 400 + cyl.rx, cyl.ty, { color: 'brassDeep', width: 5 }).show(0, 0.4);
    s.text('3 cm', {
      x: 400 + cyl.rx / 2,
      y: cyl.ty - cyl.ry - 30,
      size: 32,
      color: 'brassDeep',
    }).show(0, 0.4);
    s.text('8 cm', { x: 400 + cyl.rx + 70, y: 520, size: 32, color: 'skyDeep' }).show(0, 0.4);
    const c1 = s.math(['2 \\times \\pi \\times 3^2', '= 18\\pi'], { x: 1150, y: 260, size: 52 });
    c1.part(0).show(s.said('The two circles are'));
    c1.part(1).show(s.said('That is eighteen pi'));
    const c2 = s.math(['2 \\times \\pi \\times 3 \\times 8', '= 48\\pi'], {
      x: 1150,
      y: 380,
      size: 52,
    });
    c2.part(0).show(s.said('The curved surface is'));
    c2.part(1).show(s.said('That is forty-eight pi'));
    const c3 = s.math(['18\\pi + 48\\pi', '= 66\\pi \\text{ cm}^2'], { x: 1150, y: 500, size: 56 });
    c3.part(0).show(s.said('Add them'));
    c3.part(1).show(s.said('sixty-six pi square'));
    s.text('exact: in terms of π', { x: 980, y: 600, size: 34, color: 'muted' }).show(
      s.said('That is the exact answer'),
    );
    s.math('\\approx 207.3 \\text{ cm}^2', { x: 1400, y: 600, size: 52, color: 'brassDeep' }).show(
      s.said('two hundred and seven point three'),
    );
    const cup = s.said('Now a cup of the same size');
    cyl.top.color(cup, 'surface', 0.4, 'fill');
    s.text('no lid', { x: 400, y: cyl.ty - cyl.ry - 80, size: 34, color: 'danger' }).show(cup);
    const c4 = s.math(['9\\pi + 48\\pi', '= 57\\pi', '\\approx 179.1 \\text{ cm}^2'], {
      x: 1150,
      y: 710,
      size: 56,
      colors: [null, null, 'brassDeep'],
    });
    c4.part(0).show(s.said('only one circle'));
    c4.part(1).show(s.said('fifty-seven pi'));
    c4.part(2).show(s.said('one hundred and seventy-nine'));
  },

  // Scene 8: Mistakes and summary
  (s) => {
    const head = s.text('Watch out', { x: 960, y: 170, size: 64, font: 'jost' }).show(0, 0.4);
    const sum = s.said('To sum up');
    const rows = [
      ['sloping face: slant height, not vertical height', 'Use the slant height'],
      ['radius = diameter ÷ 2', 'Halve a diameter'],
      ['a cup has no lid: one circle', 'count only the faces'],
    ];
    rows.forEach(([t, w], i) => {
      s.text(t, { x: 960, y: 330 + 120 * i, size: 44 })
        .show(s.said(w))
        .hide(sum, 0.4);
    });
    head.hide(sum, 0.3);
    s.text('Summary', { x: 960, y: 170, size: 64, font: 'jost' }).show(sum + 0.3);
    s.text('surface area = all the faces added', { x: 960, y: 330, size: 44 }).show(
      s.said('Surface area is the total'),
    );
    s.text('draw the net, find each area', { x: 960, y: 450, size: 44 }).show(s.said('Use a net'));
    s.math('2\\pi r^2 + 2\\pi rh', { x: 960, y: 580, size: 60 }).show(
      s.said('A cylinder has a surface area'),
    );
    s.text('units: cm² or m²', { x: 960, y: 720, size: 48, color: 'brassDeep' }).show(
      s.said('square centimetres'),
    );
  },
]);
