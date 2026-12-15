/* Scenes for "Calculating the volume of prisms" (Year 8, lesson 15.4). One function per scene of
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

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Volume of prisms', { x: 960, y: 150, font: 'jost', size: 72 }).show(0);
    const items = [
      [
        [
          [0, 0],
          [4, 0],
          [2, 2.5],
        ],
        3,
        250,
        60,
        'tent',
        'A tent',
      ],
      [
        [
          [0, 0],
          [2, 0],
          [1, 1.6],
        ],
        6,
        760,
        55,
        'box of wafers',
        'A box of chocolate',
      ],
      [
        [
          [0, 0],
          [4, 0],
          [4, 1.5],
          [2, 1.5],
          [2, 3],
          [0, 3],
        ],
        3,
        1290,
        55,
        'step',
        'A concrete step',
      ],
    ];
    const prism = s.said('Each one is a prism');
    items.forEach(([pts, L, ox, u, name, words], i) => {
      const at = s.said(words);
      const sh = solid(s, pts, L, ox, 640, u);
      sh.g.show(at, 0.4);
      sh.end.color(prism + i * 0.3, 'tile', 0.4, 'fill');
      const w = Math.max(...pts.map((p) => p[0]));
      const mid = (sh.P(0, 0)[0] + sh.P(w, 0, L)[0]) / 2;
      label(s, name, mid, 720, { color: 'muted', size: 40 }).show(at + 0.3);
    });
    s.text('volume: the space inside', { x: 960, y: 830, size: 44, color: 'muted' }).show(
      s.said('That is its volume'),
    );
  },

  // Scene 2: Area of the cross-section times the length
  (s) => {
    s.text('Cross-section × length', { x: 960, y: 130, font: 'jost', size: 64 }).show(0);
    const box = [
      [0, 0],
      [4, 0],
      [4, 3],
      [0, 3],
    ];
    const sh = solid(s, box, 5, 230, 700, 72);
    const end = s.said('Look at its end');
    sh.end.color(end, 'tile', 0.4, 'fill');
    mark(s, sh, [0, 0], [1, 0], [0, 1]).show(end);
    near(s, sh, '4 cm', [2, 0, 0], [0, 40]).show(end + 0.4);
    near(s, sh, '3 cm', [0, 1.5, 0], [-58, 0]).show(end + 0.6);
    const area = s.math(['A = 4 \\times 3', '= 12 \\text{ cm}^2'], { x: 1320, y: 330, size: 60 });
    area.part(0).show(s.said('a rectangle four centimetres'));
    area.part(1).show(s.said('twelve square centimetres'));
    near(s, sh, '5 cm', [4, 0, 2.5], [34, 46]).show(s.said('five centimetres long'));
    const slices = s.said('That makes five slices');
    for (let z = 1; z <= 4; z += 1) {
      const t = sh.P(0, 3, z);
      const t2 = sh.P(4, 3, z);
      const b = sh.P(4, 0, z);
      s.path(lineOf([t, t2, b]), { color: 'muted', width: 2 }).draw(slices + (z - 1) * 0.3, 0.4);
    }
    const vol = s.math(['V = 12 \\times 5', '= 60 \\text{ cm}^3'], { x: 1320, y: 450, size: 60 });
    vol.part(0).show(s.said('Twelve times five'));
    vol.part(1).show(s.said('sixty cubic centimetres'));
    const rule = s.math('V = A \\times l', { x: 1320, y: 620, size: 72 });
    rule.show(s.said('Volume equals the area'));
    s.boxAround(rule, { color: 'brass', pad: 28, radius: 20 }).show(
      s.said('Volume equals the area'),
    );
    s.text('area of cross-section × length', { x: 1320, y: 740, size: 34, color: 'muted' }).show(
      s.said('times the length'),
    );
  },

  // Scene 3: Triangular prisms
  (s) => {
    s.text('Triangular prisms', { x: 960, y: 130, font: 'jost', size: 64 }).show(0);
    const tri = [
      [0, 0],
      [8, 0],
      [5, 5],
    ];
    const sh = solid(s, tri, 4, 160, 660, 60, { fill: 'tile' });
    const fl = flat(s, tri, 1080, 640, 56);
    const draw = s.said('Draw it flat');
    fl.g.show(draw, 0.5);
    const base = s.said('base, eight centimetres');
    near(s, fl, '8 cm', [4, 0], [0, 44]).show(base);
    const hgt = s.said('Mark the height');
    height(s, fl, [5, 5], [5, 0]).show(hgt, 0.4);
    mark(s, fl, [5, 0], [4, 0], [5, 1]).show(s.said('at right angles'));
    near(s, fl, '5 cm', [5, 2.5], [-64, 0]).show(s.said('five centimetres, at'));
    const slope = fl.P(0, 0);
    const top = fl.P(5, 5);
    s.line(slope[0], slope[1], top[0], top[1], { color: 'danger', width: 6 }).show(
      s.said('A sloping side'),
      0.3,
    );
    const area = s.math(['A = \\tfrac{1}{2} \\times 8 \\times 5', '= 20 \\text{ cm}^2'], {
      x: 960,
      y: 820,
      size: 60,
    });
    area.part(0).show(s.said('a half, times eight'));
    area.part(1).show(s.said('twenty square centimetres'));
    near(s, sh, '4 cm', [8, 0, 2], [34, 46], BESIDE).show(s.said('four centimetres long'));
    const vol = s.math(['V = 20 \\times 4', '= 80 \\text{ cm}^3'], { x: 960, y: 930, size: 60 });
    vol.part(0).show(s.said('twenty times four'));
    vol.part(1).show(s.said('eighty cubic centimetres'));
    const r = s.rect(1080, 360, 448, 280, { color: 'muted', width: 2, dash: '12 10' });
    r.show(s.said('half of a rectangle'), 0.4);
  },

  // Scene 4: Cubic units and litres
  (s) => {
    s.text('Cubic units and litres', { x: 960, y: 130, font: 'jost', size: 64 }).show(0);
    const units = s.group();
    s.text('lengths in cm → volume in cm³', { parent: units, x: 1240, y: 290, size: 40 }).show(
      s.said('Lengths in centimetres'),
    );
    s.text('lengths in m → volume in m³', { parent: units, x: 1240, y: 360, size: 40 }).show(
      s.said('Lengths in metres'),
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
    const cb = solid(s, sq, 10, 200, 700, 25, { group: cube, fill: 'tile' });
    near(s, cb, '10 cm', [5, 0, 0], [0, 40], { parent: cube });
    near(s, cb, '10 cm', [0, 5, 0], [-70, 0], { parent: cube });
    near(s, cb, '10 cm', [10, 0, 5], [40, 46], { parent: cube, ...BESIDE });
    const cubeAt = s.said('A cube with edges');
    cube.show(cubeAt, 0.4);
    const one = s.math(['10 \\times 10 \\times 10', '= 1000 \\text{ cm}^3'], {
      parent: units,
      x: 1240,
      y: 560,
      size: 56,
    });
    one.part(0).show(s.said('ten times ten times'));
    one.part(1).show(s.said('That is one thousand'));
    s.text('= 1 litre', { parent: units, x: 1240, y: 640, size: 48, weight: 500 }).show(
      s.said('holds exactly one litre'),
    );
    s.text('cm³ to litres: ÷ 1000', { parent: units, x: 1240, y: 730, size: 40 }).show(
      s.said('divide by one thousand'),
    );
    const trough = s.said('Here is a trough');
    units.hide(trough - 0.4, 0.4);
    cube.hide(trough - 0.4, 0.4);
    const pic = s.group();
    const tr = [
      [20, 0],
      [40, 30],
      [0, 30],
    ];
    const sh = solid(s, tr, 150, 160, 740, 4, { group: pic, fill: 'tile' });
    height(s, sh, [20, 30], [20, 0]);
    mark(s, sh, [20, 30], [21, 30], [20, 29]);
    near(s, sh, '150 cm', [20, 0, 75], [44, 46], { parent: pic });
    pic.show(trough, 0.4);
    const work = [
      [
        '\\text{end: } 40 \\text{ cm across, } 30 \\text{ cm deep}',
        'forty centimetres across',
        330,
      ],
      ['A = \\tfrac{1}{2} \\times 40 \\times 30 = 600 \\text{ cm}^2', 'six hundred square', 420],
      ['l = 150 \\text{ cm}', 'one hundred and fifty centimetres', 510],
      ['V = 600 \\times 150 = 90\\,000 \\text{ cm}^3', 'ninety thousand cubic', 600],
      ['90\\,000 \\div 1000 = 90 \\text{ litres}', 'That is ninety litres', 700],
    ];
    work.forEach(([m, words, y]) => s.math(m, { x: 1250, y, size: 48 }).show(s.said(words)));
  },

  // Scene 5: Any prism
  (s) => {
    s.text('Any prism', { x: 960, y: 130, font: 'jost', size: 64 }).show(0);
    const trap = [
      [0, 0],
      [7, 0],
      [5, 4],
      [2, 4],
    ];
    const sh = solid(s, trap, 6, 150, 700, 62);
    const cs = s.said('Here the cross-section');
    sh.end.color(cs, 'tile', 0.4, 'fill');
    near(s, sh, '7 cm', [3.5, 0, 0], [0, 42]).show(s.said('seven and three'));
    near(s, sh, '3 cm', [3.5, 4, 0], [0, 36]).show(s.said('seven and three') + 0.6);
    const apart = s.said('four centimetres apart');
    height(s, sh, [2, 4], [2, 0]).show(apart, 0.4);
    mark(s, sh, [2, 0], [1, 0], [2, 1]).show(apart);
    near(s, sh, '4 cm', [2, 2, 0], [56, 0]).show(apart + 0.4);
    const area = s.math(['A = \\tfrac{1}{2} \\times (7 + 3) \\times 4', '= 20 \\text{ cm}^2'], {
      x: 1360,
      y: 360,
      size: 56,
    });
    area.part(0).show(s.said('a half, times seven'));
    area.part(1).show(s.said('twenty square centimetres'));
    near(s, sh, '6 cm', [7, 0, 3], [34, 46]).show(s.said('six centimetres long'));
    const vol = s.math(['V = 20 \\times 6', '= 120 \\text{ cm}^3'], { x: 1360, y: 480, size: 56 });
    vol.part(0).show(s.said('Twenty times six'));
    vol.part(1).show(s.said('one hundred and twenty cubic'));
    s.text('find the area of the cross-section first', {
      x: 1250,
      y: 640,
      size: 38,
      color: 'muted',
    }).show(s.said('Whatever the shape'));
  },

  // Scene 6: Compound prisms
  (s) => {
    s.text('Compound prisms', { x: 960, y: 130, font: 'jost', size: 64 }).show(0);
    const ell = [
      [0, 0],
      [6, 0],
      [6, 2],
      [2, 2],
      [2, 5],
      [0, 5],
    ];
    const sh = solid(s, ell, 4, 170, 720, 70, { fill: 'tile' });
    mark(s, sh, [0, 0], [1, 0], [0, 1]);
    near(s, sh, '6 cm', [3, 0, 0], [0, 42]);
    near(s, sh, '5 cm', [0, 2.5, 0], [-58, 0]);
    near(s, sh, '2 cm', [1, 5, 0], [0, 36]);
    near(s, sh, '2 cm', [6, 1, 0], [-58, 0]);
    near(s, sh, '4 cm', [6, 0, 2], [34, 46]);
    const split = s.said('Split the L');
    height(s, sh, [0, 2], [2, 2]).show(split, 0.4);
    near(s, sh, 'A', [3, 1, 0], [0, 0], { font: 'jost', color: 'skyDeep', size: 44 }).show(
      split + 0.4,
    );
    near(s, sh, 'B', [1, 3.5, 0], [0, 0], { font: 'jost', color: 'skyDeep', size: 44 }).show(
      split + 0.6,
    );
    const work = s.group();
    const lines = [
      ['A: 6 \\times 2 = 12 \\text{ cm}^2', 'so twelve square', 330],
      ['B: 2 \\times 3 = 6 \\text{ cm}^2', 'so six square', 410],
      ['A + B = 18 \\text{ cm}^2', 'eighteen square centimetres', 490],
      ['V = 18 \\times 4 = 72 \\text{ cm}^3', 'seventy-two cubic centimetres', 590],
    ];
    lines.forEach(([m, words, y]) =>
      s.math(m, { parent: work, x: 1320, y, size: 56 }).show(s.said(words)),
    );
    const check = s.said('Check another way');
    work.hide(check, 0.4);
    [
      ['6 \\times 5 = 30 \\text{ cm}^2', 'is thirty', 380],
      ['4 \\times 3 = 12 \\text{ cm}^2', 'which is twelve', 460],
      ['30 - 12 = 18 \\text{ cm}^2', 'That leaves eighteen', 560],
    ].forEach(([m, words, y]) => s.math(m, { x: 1320, y, size: 56 }).show(s.said(words)));
  },

  // Scene 7: A missing length
  (s) => {
    s.text('A missing length', { x: 960, y: 130, font: 'jost', size: 64 }).show(0);
    s.math('V = A \\times l', { x: 960, y: 250, size: 60 }).show(0);
    s.math('l = V \\div A', { x: 960, y: 340, size: 60, color: 'skyDeep' }).show(
      s.said('so length equals'),
    );
    const at = s.said('This prism has');
    const pic = s.group();
    const sh = solid(
      s,
      [
        [0, 0],
        [6, 0],
        [0, 5],
      ],
      12,
      430,
      760,
      34,
      { group: pic, fill: 'tile' },
    );
    mark(s, sh, [0, 0], [1, 0], [0, 1]);
    near(s, sh, '6 cm', [3, 0, 0], [0, 40], { parent: pic });
    near(s, sh, '5 cm', [0, 2.5, 0], [-58, 0], { parent: pic });
    near(s, sh, 'length = ?', [6, 0, 6], [30, 46], {
      ...BESIDE,
      parent: pic,
      color: 'brassDeep',
      anchor: 'left',
    });
    pic.show(at, 0.4);
    const work = [
      ['V = 180 \\text{ cm}^3', 'one hundred and eighty cubic', 430],
      [
        'A = \\tfrac{1}{2} \\times 6 \\times 5 = 15 \\text{ cm}^2',
        'fifteen square centimetres',
        515,
      ],
      ['l = 180 \\div 15', 'So the length is', 600],
      ['= 12 \\text{ cm}', 'That is twelve centimetres', 680],
    ];
    work.forEach(([m, words, y]) => s.math(m, { x: 1380, y, size: 52 }).show(s.said(words)));
    s.text('check: 15 × 12 = 180', { x: 1380, y: 750, size: 36, color: 'muted' }).show(
      s.said('Check: fifteen times twelve'),
    );
  },

  // Scene 8: Common mistakes and summary
  (s) => {
    const title = s.text('Watch out', { x: 960, y: 130, font: 'jost', size: 64 }).show(0);
    const watch = s.group();
    [
      ['Use the perpendicular height, not a sloping side', 'Use the perpendicular height'],
      ['Keep the ½ for triangles and trapeziums', 'Keep the half'],
      ['Volume is in cm³ or m³, not cm²', 'write cubic units'],
    ].forEach(([t, words], i) =>
      s
        .text(t, { parent: watch, x: 560, y: 300 + i * 110, size: 44, anchor: 'left' })
        .show(s.said(words)),
    );
    const sum = s.said('So, to sum up');
    watch.hide(sum - 0.3, 0.4);
    title.hide(sum - 0.3, 0.4);
    s.text('Summary', { x: 960, y: 130, font: 'jost', size: 64 }).show(sum + 0.2);
    [
      ['$V = $ area of cross-section $\\times$ length', 'The volume of any prism'],
      ['$1000$ cm³ $= 1$ litre', 'One thousand cubic'],
      ['missing length $=$ volume $\\div$ area', 'For a missing length'],
    ].forEach(([t, words], i) =>
      s.text(t, { x: 560, y: 300 + i * 110, size: 44, anchor: 'left' }).show(s.said(words)),
    );
    const turn = s.said('Now pause the video');
    const card = s.group();
    s.box({ parent: card, x: 960, y: 760, w: 860, h: 140, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: try the lab', { parent: card, x: 910, y: 760, font: 'jost', size: 56 });
    card.show(turn, 0.3);
    s.compassArc(1300, 760, 34, turn + 0.4, 0.6);
  },
]);
