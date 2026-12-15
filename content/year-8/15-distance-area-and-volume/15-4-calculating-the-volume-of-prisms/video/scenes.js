/* Scenes for "Calculating the volume of prisms" (Year 8, lesson 15.4, part 1). One function per scene of
 * script.md; a step that goes with words takes its time from them (s.said), so it appears when
 * the voice says them. Every prism is computed from its stated measurements: the cross-section
 * lies in the picture in its true shape, and the length goes back at 30 degrees at its true size
 * (an oblique parallel projection), so every edge is drawn in proportion to its label. Only the
 * faces that face the viewer are drawn. Rendered by tooling/lesson-video. */
/* global lessonVideo */

// ---------- a small prism kit ----------
const CA = Math.cos(Math.PI / 6);
const SA = Math.sin(Math.PI / 6);
const r1 = (v) => Math.round(v * 10) / 10;
const pathOf = (list) => 'M ' + list.map((p) => p.join(' ')).join(' L ') + ' Z';
const lineOf = (list) => 'M ' + list.map((p) => p.join(' ')).join(' L ');

// Projects (x, y, z) in units: x across, y up, z back along the length.
function projector(ox, oy, u) {
  return (x, y, z = 0) => [r1(ox + (x + z * CA) * u), r1(oy - (y + z * SA) * u)];
}
// Draws a prism with a counter-clockwise cross-section `pts` and length L. The side faces that
// face the viewer come first, then the end (the cross-section) in front of them.
function solid(s, pts, L, ox, oy, u, o = {}) {
  const P = projector(ox, oy, u);
  const g = o.group || s.group();
  const n = pts.length;
  for (let i = 0; i < n; i += 1) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % n];
    if ((x2 - x1) * SA - (y2 - y1) * CA >= 0) continue;
    s.path(pathOf([P(x1, y1), P(x2, y2), P(x2, y2, L), P(x1, y1, L)]), {
      parent: g,
      layer: 'under',
      fill: 'surface',
      width: 3,
    });
  }
  const end = s.path(pathOf(pts.map(([x, y]) => P(x, y))), {
    parent: g,
    layer: 'under',
    fill: o.fill || 'surface',
    width: 3,
  });
  return { P, g, end, u };
}
// A flat shape in its true shape.
function flat(s, pts, ox, oy, u, o = {}) {
  const P = projector(ox, oy, u);
  const g = o.group || s.group();
  const end = s.path(pathOf(pts.map(([x, y]) => P(x, y))), {
    parent: g,
    layer: 'under',
    fill: o.fill || 'tile',
    width: 3,
  });
  return { P, g, end, u };
}
// A right-angle mark at corner c of the end, with arms towards p and q (a true right angle).
function mark(s, sh, c, p, q, o = {}) {
  const d1 = [p[0] - c[0], p[1] - c[1]];
  const d2 = [q[0] - c[0], q[1] - c[1]];
  if (Math.abs(d1[0] * d2[0] + d1[1] * d2[1]) > 1e-9) throw new Error('not a right angle');
  const k = 22 / sh.u;
  const n1 = Math.hypot(...d1);
  const n2 = Math.hypot(...d2);
  const a = [c[0] + (d1[0] / n1) * k, c[1] + (d1[1] / n1) * k];
  const b = [a[0] + (d2[0] / n2) * k, a[1] + (d2[1] / n2) * k];
  const e = [c[0] + (d2[0] / n2) * k, c[1] + (d2[1] / n2) * k];
  return s.path(lineOf([sh.P(...a), sh.P(...b), sh.P(...e)]), {
    parent: o.parent || sh.g,
    layer: 'under',
    width: 2.5,
  });
}
// A perpendicular height: a dashed line from top to foot (both on the end).
function height(s, sh, top, foot, o = {}) {
  const a = sh.P(...top);
  const b = sh.P(...foot);
  return s.line(a[0], a[1], b[0], b[1], {
    parent: o.parent || sh.g,
    color: 'brassDeep',
    width: 4,
    dash: '14 10',
    layer: 'under',
  });
}
const label = (s, t, x, y, o = {}) => s.text(t, { x, y, size: 36, ...o });
// A length label sits below its sloping edge, clear of the drawing, but inside the box that
// bounds the side face above that edge: the layout check measures that box, not the face.
const BESIDE = { allow: 'a length label below its edge, inside the bounding box of the face' };
// A label at a point of a solid (x, y, z in units), moved by (dx, dy) canvas pixels.
const near = (s, sh, t, [x, y, z], [dx, dy], o = {}) => {
  const p = sh.P(x, y, z);
  return label(s, t, p[0] + dx, p[1] + dy, o);
};

// The corner flower bed seen from above, in its true shape: legs 2 m and 1.5 m at the corner.
function bedFromAbove(s, cx, cy, u, parent) {
  const g = s.group({ parent });
  const fl = flat(
    s,
    [
      [0, 0],
      [2, 0],
      [0, 1.5],
    ],
    cx,
    cy,
    u,
    { group: g },
  );
  s.line(cx, cy, cx + 2.6 * u, cy, { parent: g, width: 8 });
  s.line(cx, cy, cx, cy - 2.1 * u, { parent: g, width: 8 });
  mark(s, fl, [0, 0], [1, 0], [0, 1]);
  return { g, fl };
}
const tick = (s, x, y, t) =>
  s
    .path(`M ${x - 14} ${y} L ${x - 4} ${y + 11} L ${x + 16} ${y - 13}`, {
      color: 'success',
      width: 4,
    })
    .draw(t, 0.3);
// A line of maths in two parts: the working, then the result when it is said.
function said2(s, parts, words, o) {
  const m = s.math(parts, { size: 52, ...o });
  m.part(0).show(s.said(words[0]));
  m.part(1).show(s.said(words[1]));
  return m;
}

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Volume of prisms', { x: 960, y: 140, font: 'jost', size: 64 }).show(0);
    s.line(760, 196, 1160, 196, { color: 'brass', width: 3 }).draw(0.3, 0.6, 'out');
    const bed = bedFromAbove(s, 420, 720, 200);
    bed.g.show(s.said('flower bed in the corner'), 0.5);
    s.text('flower bed, seen from above', { x: 700, y: 790, size: 32, color: 'muted' }).show(
      s.said('corner of the school yard'),
    );
    const bag = s.said('bags of fifty litres');
    s.box({ x: 1300, y: 380, w: 170, h: 210, radius: 28, color: 'ink', stroke: 3 }).show(bag);
    s.text('soil', { x: 1300, y: 380, size: 36 }).show(bag);
    s.text('50 litres', { x: 1300, y: 530, font: 'jost', size: 44 }).show(bag + 0.3);
    s.text('Bassel: 24 bags', { x: 1300, y: 630, font: 'jost', size: 48 }).show(
      s.said('they need twenty-four bags'),
    );
    s.text('double the truth?', { x: 1300, y: 700, size: 34, color: 'danger' }).show(
      s.said('exactly double the truth'),
    );
    s.text('?', { x: 1640, y: 450, font: 'jost', size: 140, color: 'brassDeep' }).show(
      s.said('how many bags'),
      0.4,
    );
  },

  // Scene 2: Prisms and the cross-section
  (s) => {
    s.text('Prisms', { x: 960, y: 130, font: 'jost', size: 64 }).show(0);
    const box = [
      [0, 0],
      [8, 0],
      [8, 5],
      [0, 5],
    ];
    const sh = solid(s, box, 12, 200, 760, 40);
    sh.g.show(s.said('A cuboid is a prism'), 0.4);
    const end = s.said('every slice across it');
    sh.end.color(end, 'tile', 0.4, 'fill');
    const tea = s.said('box of tea bags');
    near(s, sh, '8 cm', [4, 0, 0], [0, 40]).show(tea);
    near(s, sh, '5 cm', [0, 2.5, 0], [-62, 0]).show(tea + 0.3);
    said2(
      s,
      ['A = 8 \\times 5', '= 40 \\text{ cm}^2'],
      ['eight by five', 'forty square centimetres'],
      {
        x: 1420,
        y: 330,
      },
    );
    near(s, sh, '12 cm', [8, 0, 6], [44, 44], BESIDE).show(s.said('twelve centimetres long'));
    const slices = s.said('twelve slices');
    for (let z = 1; z <= 11; z += 1) {
      s.path(lineOf([sh.P(0, 5, z), sh.P(8, 5, z), sh.P(8, 0, z)]), {
        color: 'muted',
        width: 2,
      }).draw(slices + (z - 1) * 0.12, 0.3);
    }
    said2(
      s,
      ['V = 40 \\times 12', '= 480 \\text{ cm}^3'],
      ['forty centimetre cubes', 'four hundred and eighty'],
      { x: 1420, y: 450 },
    );
    const at = s.said('volume equals the area');
    const rule = s.math('V = A \\times l', { x: 1420, y: 620, size: 72 }).show(at);
    s.boxAround(rule, { color: 'brass', pad: 28, radius: 20 }).show(at);
    s.text('area of cross-section × length', { x: 1420, y: 740, size: 34, color: 'muted' }).show(
      s.said('times the length'),
    );
  },

  // Scene 3: Triangular prisms
  (s) => {
    s.text('Triangular prisms', { x: 960, y: 130, font: 'jost', size: 64 }).show(0);
    const tri = [
      [0, 0],
      [6, 0],
      [0, 4],
    ];
    const sh = solid(s, tri, 10, 230, 720, 50, { fill: 'tile' });
    const base = s.said('six centimetres along the base');
    near(s, sh, '6 cm', [3, 0, 0], [0, 40]).show(base);
    const high = s.said('four centimetres high');
    height(s, sh, [0, 4], [0, 0]).show(high, 0.3);
    mark(s, sh, [0, 0], [1, 0], [0, 1]).show(high);
    near(s, sh, '4 cm', [0, 2, 0], [-62, 0]).show(high + 0.3);
    said2(
      s,
      ['A = \\tfrac{1}{2} \\times 6 \\times 4', '= 12 \\text{ cm}^2'],
      ['a half, times six', 'which is twelve square'],
      { x: 1380, y: 300 },
    );
    near(s, sh, '10 cm', [6, 0, 5], [44, 44], BESIDE).show(s.said('ten centimetres long'));
    said2(
      s,
      ['V = 12 \\times 10', '= 120 \\text{ cm}^3'],
      ['ten centimetres long', 'one hundred and twenty cubic'],
      { x: 1380, y: 400 },
    );
    // The second doorstop, turned over, fills the rest of the 6 by 4 end: together a cuboid.
    const two = s.said('Two of these doorstops');
    const dashed = { color: 'muted', width: 3, dash: '12 10' };
    const [p1, p2, p3] = [sh.P(6, 0), sh.P(6, 4), sh.P(0, 4)];
    s.line(p1[0], p1[1], p2[0], p2[1], dashed).show(two, 0.4);
    s.line(p2[0], p2[1], p3[0], p3[1], dashed).show(two + 0.3, 0.4);
    s.math('6 \\times 4 \\times 10 = 240 \\text{ cm}^3', { x: 1380, y: 540, size: 52 }).show(
      s.said('six by four by ten'),
    );
    s.math('240 \\div 2 = 120 \\text{ cm}^3', { x: 1380, y: 640, size: 52, color: 'success' }).show(
      s.said('Half of that'),
    );
    s.text('Bassel: 240, double the truth', { x: 1380, y: 750, size: 34, color: 'danger' }).show(
      s.said('Bassel forgot the half'),
    );
  },

  // Scene 4: Units and litres
  (s) => {
    s.text('Units and litres', { x: 960, y: 130, font: 'jost', size: 64 }).show(0);
    const units = s.group();
    s.text('lengths in cm → volume in cm³', { parent: units, x: 1240, y: 290, size: 40 }).show(
      s.said('lengths in centimetres'),
    );
    s.text('lengths in m → volume in m³', { parent: units, x: 1240, y: 360, size: 40 }).show(
      s.said('lengths in metres'),
    );
    s.text('one unit for every length', {
      parent: units,
      x: 1240,
      y: 430,
      size: 36,
      color: 'muted',
    }).show(s.said('the same unit'));
    const cube = s.group();
    const sq = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ];
    const cb = solid(s, sq, 10, 200, 720, 25, { group: cube, fill: 'tile' });
    near(s, cb, '10 cm', [5, 0, 0], [0, 40], { parent: cube });
    near(s, cb, '10 cm', [0, 5, 0], [-72, 0], { parent: cube });
    near(s, cb, '10 cm', [10, 0, 5], [44, 44], { parent: cube, ...BESIDE });
    const cubeAt = s.said('A cube with edges');
    cube.show(cubeAt, 0.4);
    said2(
      s,
      ['10 \\times 10 \\times 10', '= 1000 \\text{ cm}^3'],
      ['edges of ten centimetres', 'one thousand cubic centimetres'],
      { parent: units, x: 1240, y: 540 },
    );
    s.text('= 1 litre', { parent: units, x: 1240, y: 620, font: 'jost', size: 48 }).show(
      s.said('exactly one litre'),
    );
    s.text('cm³ → litres: ÷ 1000', { parent: units, x: 1240, y: 710, size: 40 }).show(
      s.said('divide by one thousand'),
    );
    const metre = s.said('A one metre cube');
    units.hide(metre - 0.4, 0.3);
    cube.hide(metre - 0.4, 0.3);
    s.text('1 m = 100 cm', { x: 1240, y: 330, font: 'jost', size: 52 }).show(metre);
    s.math('100 \\times 100 \\times 100 = 1\\,000\\,000 \\text{ cm}^3', {
      x: 1240,
      y: 450,
      size: 48,
    }).show(s.said('a hundred centimetres each way'));
    s.text('1 m³ = 1000 litres', {
      x: 1240,
      y: 570,
      font: 'jost',
      size: 52,
      color: 'success',
    }).show(s.said('holds a thousand litres'));
  },

  // Scene 5: Compound prisms
  (s) => {
    s.text('Any prism', { x: 960, y: 130, font: 'jost', size: 64 }).show(0);
    const house = [
      [0, 0],
      [4, 0],
      [4, 2],
      [2, 3],
      [0, 2],
    ];
    const sh = solid(s, house, 5, 200, 760, 95);
    sh.g.show(s.said('A garden shed'), 0.4);
    const split = s.said('Split it into a rectangle');
    sh.end.color(split, 'tile', 0.4, 'fill');
    s.path(lineOf([sh.P(0, 2), sh.P(4, 2)]), { color: 'brassDeep', width: 3, dash: '12 10' }).show(
      split,
      0.5,
    );
    near(s, sh, '4 m', [2, 0, 0], [0, 40]).show(split + 0.3);
    near(s, sh, '2 m', [0, 1, 0], [-50, 0]).show(split + 0.5);
    said2(
      s,
      ['\\text{rectangle: } 4 \\times 2', '= 8 \\text{ m}^2'],
      ['four metres by two', 'which is eight square metres'],
      { x: 1440, y: 260, size: 46 },
    );
    const tri = s.said('one metre high');
    height(s, sh, [2, 3], [2, 2]).show(tri, 0.3);
    near(s, sh, '1 m', [2, 2.5, 0], [44, 6], {
      size: 30,
      allow: 'a height label inside the triangle of the cross-section',
    }).show(tri);
    said2(
      s,
      ['\\text{triangle: } \\tfrac{1}{2} \\times 4 \\times 1', '= 2 \\text{ m}^2'],
      ['a triangle on the same base', 'which is two square metres'],
      { x: 1440, y: 340, size: 46 },
    );
    s.math('A = 8 + 2 = 10 \\text{ m}^2', { x: 1440, y: 420, size: 46 }).show(
      s.said('ten square metres in all'),
    );
    near(s, sh, '5 m', [4, 0, 2.5], [40, 44], BESIDE).show(s.said('five metres long'));
    said2(
      s,
      ['V = 10 \\times 5', '= 50 \\text{ m}^3'],
      ['five metres long', 'fifty cubic metres'],
      { x: 1440, y: 510 },
    );
    const wrong = s.said('the whole outside rectangle');
    const corners = [
      [
        [0, 2],
        [2, 3],
        [0, 3],
      ],
      [
        [4, 2],
        [4, 3],
        [2, 3],
      ],
    ];
    corners.forEach((c) =>
      s
        .path(pathOf(c.map(([x, y]) => sh.P(x, y))), {
          fill: 'dangerSoft',
          stroke: null,
          layer: 'under',
        })
        .show(s.said('the two empty corners'), 0.4),
    );
    s.path(pathOf([sh.P(0, 0), sh.P(4, 0), sh.P(4, 3), sh.P(0, 3)]), {
      color: 'danger',
      width: 3,
      dash: '10 8',
      allow: 'the outside rectangle drawn round the end',
    }).show(wrong, 0.5);
    const b = s
      .math('4 \\times 3 \\times 5 = 60', { x: 1440, y: 630, size: 52, color: 'danger' })
      .show(s.said('said sixty'));
    const bb = s.bounds(b);
    s.line(bb.x - 10, bb.cy, bb.x2 + 10, bb.cy, {
      color: 'danger',
      width: 4,
      allow: 'a strike-through over the wrong working',
    }).draw(s.said('the two empty corners'), 0.4);
    s.text('Bassel', { x: 1440, y: 710, size: 34, color: 'danger' }).show(s.said('said sixty'));
  },

  // Scene 6: A missing length
  (s) => {
    s.text('A missing length', { x: 960, y: 130, font: 'jost', size: 64 }).show(0);
    s.math('V = A \\times l', { x: 1320, y: 250, size: 52, color: 'muted' }).show(0);
    s.math('l = V \\div A', { x: 1320, y: 340, size: 56 }).show(
      s.said('length equals volume divided by area'),
    );
    const tri = [
      [0, 0],
      [6, 0],
      [3, 6],
    ];
    const sh = solid(s, tri, 20, 240, 720, 22, { fill: 'tile' });
    const pc = s.said("Tasneem's pencil case");
    sh.g.show(pc, 0.4);
    s.math('V = 360 \\text{ cm}^3 \\quad A = 18 \\text{ cm}^2', { x: 1320, y: 440, size: 46 }).show(
      s.said('an area of eighteen'),
    );
    said2(
      s,
      ['l = 360 \\div 18', '= 20 \\text{ cm}'],
      ['divided by eighteen', 'which is twenty centimetres'],
      { x: 1320, y: 540 },
    );
    near(s, sh, '20 cm', [6, 0, 10], [40, 44], BESIDE).show(s.said('which is twenty centimetres'));
    const b6 = s.said("If the triangle's base");
    near(s, sh, '6 cm', [3, 0, 0], [0, 40]).show(b6);
    s.math('h = 2 \\times A \\div b', { x: 1320, y: 650, size: 52 }).show(b6);
    said2(
      s,
      ['h = 2 \\times 18 \\div 6', '= 6 \\text{ cm}'],
      ['two times eighteen', 'which is six centimetres'],
      { x: 1320, y: 750 },
    );
    const h = s.said('which is six centimetres');
    height(s, sh, [3, 6], [3, 0]).show(h, 0.3);
    mark(s, sh, [3, 0], [4, 0], [3, 1]).show(h);
  },

  // Scene 7: Back to the flower bed
  (s) => {
    // The bed is a prism standing on its triangle: the triangle lies flat (x across, z back) and
    // the length, the 0.4 m depth, goes up. Only the top and the front faces face the viewer.
    const u = 220;
    const P = projector(200, 560, u);
    const top = [
      [0, 0],
      [2, 0],
      [0, 1.5],
    ].map(([x, z]) => P(x, 0.4, z));
    const g = s.group();
    s.path(pathOf([P(0, 0, 0), P(2, 0, 0), P(2, 0.4, 0), P(0, 0.4, 0)]), {
      parent: g,
      fill: 'surface',
      width: 3,
      layer: 'under',
    });
    s.path(pathOf(top), { parent: g, fill: 'tile', width: 3, layer: 'under' });
    g.show(0, 0.4);
    s.text('0.4 m', { x: 130, y: 516, size: 32 }).show(s.said('the depth of the soil'));
    // The triangle in its true shape, with the right angle at the corner.
    const fl = bedFromAbove(s, 760, 720, 150);
    fl.g.show(s.said('Its triangle has sides'), 0.4);
    near(s, fl.fl, '2 m', [1, 0], [0, 44]).show(s.said('sides of two metres'));
    near(s, fl.fl, '1.5 m', [0, 0.75], [-70, 0]).show(s.said('one and a half at'));
    said2(
      s,
      ['A = \\tfrac{1}{2} \\times 2 \\times 1.5', '= 1.5 \\text{ m}^2'],
      ['a half, times two', 'which is one and a half square'],
      { x: 1480, y: 260, size: 46 },
    );
    s.math('40 \\text{ cm} = 0.4 \\text{ m}', { x: 1480, y: 350, size: 46 }).show(
      s.said('forty centimetres deep'),
    );
    said2(
      s,
      ['V = 1.5 \\times 0.4', '= 0.6 \\text{ m}^3'],
      ['One and a half times nought', 'is nought point six'],
      { x: 1480, y: 440, size: 46 },
    );
    s.math('= 600 \\text{ litres}', { x: 1480, y: 530, size: 46 }).show(
      s.said('which is six hundred litres'),
    );
    const bags = s.math(['600 \\div 50', '= 12 \\text{ bags}'], {
      x: 1480,
      y: 640,
      size: 52,
      color: 'success',
    });
    bags.part(0).show(s.said('Six hundred divided by fifty'));
    bags.part(1).show(s.said('is twelve bags'));
    s.text('Bassel: 24 = 2 × 12', { x: 1480, y: 740, size: 34, color: 'muted' }).show(
      s.said("Bassel's twenty-four"),
    );
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['Volume of a prism = area of cross-section × length', 'the volume of a prism'],
      ['Triangle: area = ½ × base × height', 'a triangle needs its half'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      const y = 260 + i * 120;
      s.dot(214, y, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 240, y, anchor: 'left', size: 40 }).show(at, 0.3);
    });
    const turn = s.said('Here is your challenge');
    list.hide(turn - 0.4, 0.3);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 300, w: 1320, h: 220, radius: 28, color: 'line', stroke: 2 });
    s.text('A trough is a triangular prism 50 cm long. Its triangle end', {
      parent: card,
      x: 960,
      y: 265,
      size: 36,
    });
    s.text('is 80 cm across the top and 30 cm deep. How many litres?', {
      parent: card,
      x: 960,
      y: 330,
      size: 36,
    });
    card.show(turn, 0.4);
    s.compassArc(1570, 230, 30, s.said('Pause the video'), 0.6);
    said2(
      s,
      ['A = \\tfrac{1}{2} \\times 80 \\times 30', '= 1200 \\text{ cm}^2'],
      ['a half, times eighty', 'one thousand two hundred square'],
      { x: 960, y: 500, size: 48 },
    );
    said2(
      s,
      ['V = 1200 \\times 50', '= 60\\,000 \\text{ cm}^3'],
      ['Times fifty gives', 'sixty thousand cubic'],
      { x: 960, y: 600, size: 48 },
    );
    const at = s.said('or sixty litres');
    s.text('60 litres', { x: 960, y: 710, font: 'jost', size: 56, color: 'success' }).show(at);
    tick(s, 1090, 710, at);
  },
]);
