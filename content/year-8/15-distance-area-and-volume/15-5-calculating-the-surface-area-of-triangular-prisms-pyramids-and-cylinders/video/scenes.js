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

const said2 = (s, parts, words, o) => {
  const m = s.math(parts, { size: 48, ...o });
  m.part(0).show(s.said(words[0]));
  m.part(1).show(s.said(words[1]));
  return m;
};
const tick = (s, x, y, t) =>
  s
    .path(`M ${x - 14} ${y} L ${x - 4} ${y + 11} L ${x + 16} ${y - 13}`, {
      color: 'success',
      width: 4,
    })
    .draw(t, 0.3);
const inside = (why) => ({ allow: why });

/** The net of Rodina's prism: rectangles 8, 15 and 17 cm wide and 8 cm long, with the two
 * right-angled triangles (legs 15 and 8) on the 15 cm rectangle, right angle next to the 8 cm one. */
const prismNet = (s, u, x0, top, g) => {
  const xs = [x0, x0 + 8 * u, x0 + 23 * u, x0 + 40 * u];
  const bot = top + 8 * u;
  const p = (d, fill = 'surface') => s.path(d, { parent: g, fill, width: 3, layer: 'under' });
  const rects = [0, 1, 2].map((i) => p(`M ${xs[i]} ${top} H ${xs[i + 1]} V ${bot} H ${xs[i]} Z`));
  const tris = [
    p(`M ${xs[1]} ${top} L ${xs[2]} ${top} L ${xs[1]} ${top - 8 * u} Z`),
    p(`M ${xs[1]} ${bot} L ${xs[2]} ${bot} L ${xs[1]} ${bot + 8 * u} Z`),
  ];
  return { xs, top, bot, rects, tris };
};
const TRI = [
  [0, 0],
  [15, 0],
  [0, 8],
];

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Surface area', { x: 960, y: 140, size: 64, font: 'jost' }).show(0);
    s.line(780, 196, 1140, 196, { color: 'brass', width: 3 }).draw(0.3, 0.6, 'out');
    prismSolid(s, TRI, 8, view(35, 32), 16, 420, 420).show(s.said('a triangular prism'));
    pyramidSolid(s, 4, 10, 13, view(-30, 24), 16, 960, 420).show(s.said('a square-based pyramid'));
    const cyl = cylinder(s, 4, 15, 22, 16, 1440, 420);
    const tube = s.said('a tube with round ends');
    cyl.items.forEach((it) => it.show(tube, 0.4));
    const card = s.said('forty centimetres by thirty-two');
    s.rect(580, 694, 240, 192, { color: 'ink', width: 3 }).show(card, 0.4);
    s.text('40 cm', { x: 700, y: 930, size: 32 }).show(card + 0.3);
    s.text('32 cm', { x: 830, y: 790, size: 32, anchor: 'left' }).show(card + 0.3);
    s.text("Mohab's last box: no bottom", { x: 1280, y: 700, size: 34, color: 'danger' }).show(
      s.said('no bottom'),
    );
    s.text('?', { x: 1280, y: 850, font: 'jost', size: 120, color: 'brassDeep' }).show(
      s.said('really enough card'),
      0.4,
    );
  },

  // Scene 2: Surface area and nets
  (s) => {
    s.text('Surface area and nets', { x: 960, y: 130, size: 60, font: 'jost' }).show(0);
    s.text('surface area = flat faces + any curved surface', {
      x: 960,
      y: 220,
      size: 40,
      color: 'brassDeep',
    }).show(s.said('all its surfaces'));
    const g = s.group();
    const u = 22;
    const net = prismNet(s, u, 520, 470, g);
    g.show(s.said('called a net'), 0.5);
    const [x1, x2] = [net.xs[1], net.xs[2]];
    const top = net.top;
    const tri = s.said('right-angled triangles');
    s.path(`M ${x1} ${top - 22} H ${x1 + 22} V ${top}`, { width: 2.5 }).show(tri);
    s.text('8 cm', { x: x1 - 50, y: top - 4 * u, size: 32 }).show(tri);
    s.text('17 cm', { x: (x1 + x2) / 2 + 60, y: top - 4 * u - 30, size: 32 }).show(tri);
    s.text('15 cm', {
      x: (x1 + x2) / 2,
      y: top + 30,
      size: 30,
      ...inside('a width label inside its rectangle'),
    }).show(tri);
    s.text('8 cm long', {
      x: net.xs[3] + 20,
      y: (top + net.bot) / 2,
      size: 32,
      anchor: 'left',
    }).show(s.said('eight centimetres long'));
    const parts = s.said('two triangles and three rectangles');
    net.tris.forEach((t) => t.color(parts, 'tile', 0.4, 'fill'));
  },

  // Scene 3: The triangular prism
  (s) => {
    const g = s.group();
    const u = 14;
    const net = prismNet(s, u, 160, 400, g);
    net.tris.forEach((t) => t.color(0, 'tile', 0.01, 'fill'));
    g.show(0, 0.4);
    const w = (i) => (net.xs[i] + net.xs[i + 1]) / 2;
    ['8', '15', '17'].forEach((t, i) =>
      s
        .text(t, {
          x: w(i),
          y: (net.top + net.bot) / 2,
          size: 30,
          ...inside('a width label inside its rectangle'),
        })
        .show(s.said('eight, fifteen and seventeen')),
    );
    said2(
      s,
      ['\\tfrac{1}{2} \\times 8 \\times 15', '= 60 \\text{ cm}^2'],
      ['a half, times eight', 'which is sixty'],
      {
        x: 1320,
        y: 260,
      },
    );
    s.math('2 \\times 60 = 120 \\text{ cm}^2', { x: 1320, y: 350, size: 48 }).show(
      s.said('the two ends make'),
    );
    s.math('8 + 15 + 17 = 40', { x: 1320, y: 470, size: 48 }).show(
      s.said('the perimeter of the triangle'),
    );
    said2(
      s,
      ['40 \\times 8', '= 320 \\text{ cm}^2'],
      ['forty times eight', 'three hundred and twenty'],
      {
        x: 1320,
        y: 560,
      },
    );
    const at = s.said('hundred and forty square');
    const sum = s.math('120 + 320 = 440 \\text{ cm}^2', { x: 1320, y: 690, size: 52 }).show(at);
    s.boxAround(sum, { color: 'brass', pad: 22, radius: 20 }).show(at);
  },

  // Scene 4: The square-based pyramid
  (s) => {
    s.text('Square-based pyramid', { x: 960, y: 130, size: 60, font: 'jost' }).show(0);
    // The net: a 10 cm square with a triangle 13 cm high on each side, 18 px per cm.
    const [cx, cy, u] = [600, 560, 18];
    const a = 5 * u;
    const h = 13 * u;
    const g = s.group();
    const p = (d, fill) => s.path(d, { parent: g, fill, width: 3, layer: 'under' });
    p(`M ${cx - a} ${cy - a} H ${cx + a} V ${cy + a} H ${cx - a} Z`, 'tile');
    p(`M ${cx - a} ${cy - a} L ${cx} ${cy - a - h} L ${cx + a} ${cy - a} Z`, 'surface');
    p(`M ${cx - a} ${cy + a} L ${cx} ${cy + a + h} L ${cx + a} ${cy + a} Z`, 'surface');
    p(`M ${cx - a} ${cy - a} L ${cx - a - h} ${cy} L ${cx - a} ${cy + a} Z`, 'surface');
    p(`M ${cx + a} ${cy - a} L ${cx + a + h} ${cy} L ${cx + a} ${cy + a} Z`, 'surface');
    g.show(s.said('a square with a triangle on each side'), 0.5);
    const ht = s.said('the perpendicular height of the triangular face');
    s.line(cx, cy - a, cx, cy - a - h, { color: 'brassDeep', width: 4, dash: '14 10' }).show(
      ht,
      0.3,
    );
    s.path(`M ${cx} ${cy - a - 20} H ${cx + 20} V ${cy - a}`, { width: 2.5 }).show(ht);
    const sides = s.said('sides of ten centimetres');
    s.text('10 cm', {
      x: cx,
      y: cy + 10,
      size: 32,
      ...inside('a side label inside the square'),
    }).show(sides);
    s.text('13 cm', { x: cx + 150, y: 350, size: 30, color: 'brassDeep' }).show(
      s.said('thirteen centimetres high'),
    );
    s.math('10 \\times 10 = 100', { x: 1380, y: 300, size: 48 }).show(
      s.said('The base is one hundred'),
    );
    said2(
      s,
      ['\\tfrac{1}{2} \\times 10 \\times 13', '= 65'],
      ['each face is a half', 'which is sixty-five'],
      {
        x: 1380,
        y: 400,
      },
    );
    s.math('4 \\times 65 = 260', { x: 1380, y: 500, size: 48 }).show(s.said('Four faces make'));
    const at = s.said('three hundred and sixty square');
    const sum = s.math('100 + 260 = 360 \\text{ cm}^2', { x: 1380, y: 620, size: 52 }).show(at);
    s.boxAround(sum, { color: 'brass', pad: 22, radius: 20 }).show(at);
  },

  // Scene 5: The wrong height
  (s) => {
    // A cut through the apex, across the middle of the pyramid: base 10, vertical height 12, and
    // the sloping sides are the heights of two faces, 13 (5, 12, 13), 30 px per cm.
    const [cx, by, u] = [600, 760, 30];
    s.path(`M ${cx - 5 * u} ${by} L ${cx + 5 * u} ${by} L ${cx} ${by - 12 * u} Z`, {
      fill: 'surface',
      width: 3,
      layer: 'under',
    }).show(0, 0.4);
    s.text('a cut through the middle of the pyramid', {
      x: cx,
      y: by + 50,
      size: 30,
      color: 'muted',
    }).show(0);
    const v = s.said('vertical height of the pyramid');
    s.line(cx, by, cx, by - 12 * u, { color: 'muted', width: 4, dash: '12 10' }).show(v, 0.3);
    s.path(`M ${cx} ${by - 22} H ${cx + 22} V ${by}`, { width: 2.5 }).show(v);
    s.text('12 cm', {
      x: cx - 60,
      y: by - 60,
      size: 32,
      color: 'muted',
      ...inside('a height label inside the cut'),
    }).show(s.said('it is twelve centimetres'));
    const wrong = s.said('each face comes out as sixty');
    const m = s
      .math('\\tfrac{1}{2} \\times 10 \\times 12 = 60', {
        x: 1380,
        y: 380,
        size: 48,
        color: 'danger',
      })
      .show(wrong);
    const b = s.bounds(m);
    s.line(b.x - 10, b.cy, b.x2 + 10, b.cy, {
      color: 'danger',
      width: 4,
      allow: 'a strike-through over the wrong working',
    }).draw(s.said('his box would have a gap'), 0.4);
    const right = s.said('the height of the face itself');
    const lab = s
      .text('13 cm', { x: cx + 5 * u + 70, y: by - 6 * u, size: 34, color: 'success' })
      .show(right);
    s.ringAround(lab, { pad: 12, color: 'success' }).draw(right + 0.3, 0.5);
    s.math('\\tfrac{1}{2} \\times 10 \\times 13 = 65', {
      x: 1380,
      y: 480,
      size: 48,
      color: 'success',
    }).show(right);
    s.text('triangle-based pyramid: add 4 triangles', {
      x: 1380,
      y: 600,
      size: 34,
      color: 'muted',
    }).show(s.said('a triangle-based pyramid'));
  },

  // Scene 6: The net of a cylinder
  (s) => {
    s.text('Cylinders', { x: 960, y: 130, size: 60, font: 'jost' }).show(0);
    const c = cylinder(s, 3, 6, 22, 40, 420, 480);
    c.items.forEach((it) => it.show(0, 0.4));
    // The net: two circles of radius 3 and a rectangle 2π × 3 long and 6 high, 22 px per cm.
    const u = 22;
    const W = 2 * Math.PI * 3 * u;
    const [x0, y0] = [940, 480 - 3 * u];
    const g = s.group();
    s.rect(x0, y0, R1(W), 6 * u, { parent: g, color: 'ink', width: 3 });
    s.circle(x0 + 3 * u, y0 - 3 * u, 3 * u, { parent: g, color: 'ink', width: 3 });
    s.circle(x0 + 3 * u, y0 + 9 * u, 3 * u, { parent: g, color: 'ink', width: 3 });
    g.show(s.said('open it out'), 0.5);
    s.text('h', { x: x0 - 30, y: 480, size: 40, font: 'jost', color: 'brassDeep' }).show(
      s.said('height of the cylinder'),
    );
    s.text('2πr', {
      x: x0 + W / 2 + 60,
      y: y0 - 30,
      size: 40,
      font: 'jost',
      color: 'brassDeep',
    }).show(s.said('the circumference, two pi r'));
    s.math('2 \\times \\pi r^2 = 2\\pi r^2', { x: 960, y: 790, size: 44 }).show(
      s.said('two pi r squared'),
    );
    s.math('2\\pi r \\times h = 2\\pi r h', { x: 960, y: 860, size: 44 }).show(
      s.said('two pi r h'),
    );
    const at = s.said('So the surface area');
    const f = s.math('SA = 2\\pi r^2 + 2\\pi r h', { x: 960, y: 960, size: 52 }).show(at);
    s.boxAround(f, { color: 'brass', pad: 18, radius: 20 }).show(at);
  },

  // Scene 7: Rodina's tube
  (s) => {
    const c = cylinder(s, 4, 15, 22, 28, 480, 520);
    c.items.forEach((it) => it.show(0, 0.4));
    s.text('r = 4 cm', { x: 480, y: c.ty - c.ry - 34, size: 32 }).show(s.said('radius of four'));
    s.text('h = 15 cm', { x: 480 + c.rx + 30, y: 520, size: 32, anchor: 'left' }).show(
      s.said('height of fifteen'),
    );
    said2(
      s,
      ['2 \\times \\pi \\times 4^2', '= 32\\pi'],
      ['two times pi times sixteen', 'which is thirty-two pi'],
      {
        x: 1320,
        y: 260,
      },
    );
    said2(
      s,
      ['2 \\times \\pi \\times 4 \\times 15', '= 120\\pi'],
      ['two times pi times four', 'one hundred and twenty pi'],
      {
        x: 1320,
        y: 360,
      },
    );
    s.math('32\\pi + 120\\pi = 152\\pi \\text{ cm}^2', { x: 1320, y: 460, size: 48 }).show(
      s.said('one hundred and fifty-two pi'),
    );
    s.math('152\\pi \\approx 477.5 \\text{ cm}^2', {
      x: 1320,
      y: 560,
      size: 48,
      color: 'success',
    }).show(s.said('four hundred and seventy-seven point five'));
    s.text('no ends: curved surface only, 2πrh', {
      x: 1320,
      y: 680,
      size: 32,
      color: 'muted',
    }).show(s.said('A tube with no ends'));
  },

  // Scene 8: Enough card? And your turn
  (s) => {
    const sum = s.group();
    s.text('prism 440, pyramid 360, tube 477.5', { parent: sum, x: 960, y: 230, size: 40 });
    sum.show(0, 0.4);
    said2(
      s,
      ['440 + 360 + 477.5', '= 1277.5 \\text{ cm}^2'],
      ['add them: four hundred and forty', 'one thousand two hundred and seventy-seven'],
      {
        x: 960,
        y: 340,
        parent: sum,
      },
    );
    said2(
      s,
      ['40 \\times 32', '= 1280 \\text{ cm}^2'],
      ['forty times thirty-two', 'one thousand two hundred and eighty'],
      {
        x: 960,
        y: 440,
        parent: sum,
      },
    );
    s.text('2.5 cm² to spare', {
      parent: sum,
      x: 960,
      y: 540,
      size: 44,
      font: 'jost',
      color: 'success',
    }).show(s.said('just two and a half'));
    s.text('a second sheet, just in case', {
      parent: sum,
      x: 960,
      y: 620,
      size: 34,
      color: 'muted',
    }).show(s.said('a second sheet'));
    const turn = s.said('Now your turn');
    sum.hide(turn - 0.4, 0.3);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 300, w: 1240, h: 170, radius: 28, color: 'line', stroke: 2 });
    s.text('A closed cylinder: r = 2 cm, h = 5 cm.', { parent: card, x: 960, y: 275, size: 36 });
    s.text('Find its surface area in terms of π.', { parent: card, x: 960, y: 330, size: 36 });
    card.show(turn, 0.4);
    s.compassArc(1530, 245, 30, s.said('Pause the video'), 0.6);
    s.math('2\\pi \\times 2^2 = 8\\pi', { x: 960, y: 500, size: 46 }).show(
      s.said('The two circles give eight pi'),
    );
    s.math('2\\pi \\times 2 \\times 5 = 20\\pi', { x: 960, y: 590, size: 46 }).show(
      s.said('the curved surface gives twenty pi'),
    );
    const at = s.said('the answer is twenty-eight pi');
    s.math('8\\pi + 20\\pi = 28\\pi \\text{ cm}^2', {
      x: 960,
      y: 690,
      size: 52,
      color: 'success',
    }).show(at);
    tick(s, 1220, 690, at);
  },
]);
