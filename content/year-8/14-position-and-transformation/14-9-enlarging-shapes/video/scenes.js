/* Scenes for "Enlarging shapes" (Year 8, lesson 14.9). One function per scene of script.md; a
 * step that goes with words takes its time from them (s.said), so it appears when the voice says
 * them. Every point comes from its grid coordinates, and every image corner is computed as
 * centre + k × (corner − centre). Rendered by tooling/lesson-video. */
/* global lessonVideo */

// The image of v in the enlargement with centre c and scale factor k.
const E = (c, k, v) => [c[0] + k * (v[0] - c[0]), c[1] + k * (v[1] - c[1])];
const closed = (pts) => 'M ' + pts.map((p) => p[0] + ' ' + p[1]).join(' L ') + ' Z';

// A grid of nx by ny squares of u px, its origin at (ox, oy); returns grid to canvas.
function grid(s, nx, ny, u, ox, oy) {
  const g = (p) => [ox + p[0] * u, oy - p[1] * u];
  for (let x = 0; x <= nx; x++) {
    s.line(ox + x * u, oy, ox + x * u, oy - ny * u, {
      color: x ? 'line' : 'muted',
      width: x ? 2 : 3,
      layer: 'under',
      allow: x ? 'the faint grid runs behind the labels drawn on it' : null,
    }).show(0);
    s.text(String(x), { x: ox + x * u, y: oy + 32, size: 26, color: 'muted' }).show(0);
  }
  for (let y = 0; y <= ny; y++) {
    s.line(ox, oy - y * u, ox + nx * u, oy - y * u, {
      color: y ? 'line' : 'muted',
      width: y ? 2 : 3,
      layer: 'under',
      allow: y ? 'the faint grid runs behind the labels drawn on it' : null,
    }).show(0);
    if (y) s.text(String(y), { x: ox - 28, y: oy - y * u, size: 26, color: 'muted' }).show(0);
  }
  return g;
}
const shape = (s, g, pts, o = {}) => s.path(closed(pts.map(g)), { width: 4, fill: 'tile', ...o });
const image = (s, g, pts, o = {}) =>
  s.path(closed(pts.map(g)), { width: 4, color: 'brassDeep', fill: 'surface', ...o });
// A dashed ray from the centre c, past the farther of p and q by `more` grid squares.
function ray(s, g, c, p, q, t, o = {}) {
  const d = (a) => Math.hypot(a[0] - c[0], a[1] - c[1]);
  const far = d(p) > d(q) ? p : q;
  const L = d(far);
  const more = o.more ?? 0.4;
  const end = [far[0] + ((far[0] - c[0]) / L) * more, far[1] + ((far[1] - c[1]) / L) * more];
  const [x1, y1] = g(c);
  const [x2, y2] = g(end);
  return s.dashed(x1, y1, x2, y2, t, 0.8, {
    color: o.color || 'muted',
    width: 3,
    layer: o.layer || 'under',
  });
}
const dotAt = (s, g, p, o = {}) => {
  const [x, y] = g(p);
  return s.dot(x, y, { r: 9, ...o });
};
// A label dx, dy pixels from the grid point p.
const labelAt = (s, g, p, t, dx, dy, o = {}) => {
  const [x, y] = g(p);
  return s.text(t, { x: x + dx, y: y + dy, font: 'jost', size: 32, ...o });
};
function rightMark(s, g, v, a, b, size = 22) {
  const [V, A, B] = [g(v), g(a), g(b)];
  const unit = (p) => {
    const L = Math.hypot(p[0] - V[0], p[1] - V[1]);
    return [(p[0] - V[0]) / L, (p[1] - V[1]) / L];
  };
  const ua = unit(A);
  const ub = unit(B);
  if (Math.abs(ua[0] * ub[0] + ua[1] * ub[1]) > 1e-9) throw new Error('not a right angle');
  const p1 = [V[0] + ua[0] * size, V[1] + ua[1] * size];
  const p2 = [p1[0] + ub[0] * size, p1[1] + ub[1] * size];
  const p3 = [V[0] + ub[0] * size, V[1] + ub[1] * size];
  return s.path(`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`, {
    width: 3,
    color: 'muted',
  });
}

const strike = (s, item, t) => {
  const b = s.bounds(item);
  return s
    .line(b.cx - b.w / 2 - 8, b.cy, b.cx + b.w / 2 + 8, b.cy, {
      color: 'danger',
      width: 5,
      allow: 'a strike-through over the claim it marks wrong',
    })
    .draw(t, 0.4);
};
const rectPts = (x, y, w, h) => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
// Arrows of the moves from the centre c to p: across, then up.
function moves(s, g, c, p, t, color = 'skyDeep') {
  const [x0, y0] = g(c);
  const [x1] = g([p[0], c[1]]);
  const [, y1] = g(p);
  s.arrow(`M ${x0} ${y0} L ${x1} ${y0}`, { color, width: 5, head: 16 }).draw(t, 0.5);
  s.arrow(`M ${x1} ${y0} L ${x1} ${y1}`, { color, width: 5, head: 16 }).draw(t + 0.5, 0.4);
}
const FLAG = [
  [1, 1],
  [4, 2],
  [1, 3],
];

lessonVideo([
  // Scene 1: Hook. The flag is 3 squares long; scale factor 3 makes it 9.
  (s) => {
    s.text('Enlarging shapes', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    const g = grid(s, 5, 4, 70, 300, 640);
    shape(s, g, FLAG, { layer: 'under' }).show(0);
    s.text('3 squares', { x: 405, y: 740, size: 30, color: 'muted' }).show(0);
    const card = s.group();
    s.box({ parent: card, x: 1180, y: 330, w: 820, h: 150, radius: 28, color: 'line', stroke: 2 });
    s.text('On the banner: 3 times as big,', { parent: card, x: 1180, y: 300, size: 36 });
    s.text('in exactly the right place', { parent: card, x: 1180, y: 360, size: 36 });
    card.show(s.said('three times as big'), 0.4);
    s.text('Sherif: “add 3 to every side!”', { x: 1180, y: 520, size: 36, color: 'muted' }).show(
      s.said('just add three to every side'),
    );
    s.text('?', { x: 1180, y: 650, font: 'jost', size: 84, color: 'brassDeep' }).pop(
      s.said('how to place'),
    );
  },

  // Scene 2: What an enlargement does. 2 by 1 × 3 = 6 by 3; Sherif's +3 gives 5 by 4.
  (s) => {
    s.text('Multiply, do not add', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const g = grid(s, 18, 5, 52, 500, 620);
    const take = s.said('Take a rectangle');
    shape(s, g, rectPts(1, 1, 2, 1), { layer: 'under' }).show(take);
    labelAt(s, g, [2, 0], '2 by 1', 0, 84, { size: 30, color: 'muted' }).show(take);
    const times = s.said('With scale factor three');
    image(s, g, rectPts(5, 1, 6, 3), { layer: 'under' }).show(times);
    labelAt(s, g, [8, 0], '× 3: 6 by 3', 0, 84, { size: 30, color: 'brassDeep' }).show(
      s.said('six squares by three squares'),
    );
    const add = s.said('Sherif adds three instead');
    s.path(closed(rectPts(13, 1, 5, 4).map(g)), {
      width: 4,
      color: 'danger',
      fill: 'dangerSoft',
      layer: 'under',
    }).show(add);
    labelAt(s, g, [15.5, 0], '+ 3: 5 by 4', 0, 84, { size: 30, color: 'danger' }).show(
      s.said('gets five by four'),
    );
    s.text('same shape: angles stay, lengths × scale factor', {
      x: 960,
      y: 770,
      size: 34,
    }).show(s.said('multiplying keeps it'));
  },

  // Scene 3: Count the moves. Centre (2, 1), corner (4, 2): moves (2, 1) × 3 = (6, 3) → (8, 4).
  (s) => {
    s.text('Count the moves', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const g = grid(s, 11, 7, 70, 380, 720);
    const C = [2, 1];
    const obj = [
      [4, 2],
      [5, 2],
      [4, 3],
    ];
    const img = obj.map((v) => E(C, 3, v));
    shape(s, g, obj, { layer: 'under' }).show(0);
    const cen = s.said('the centre is at two, one');
    dotAt(s, g, C, { color: 'brass', r: 12 }).pop(cen);
    labelAt(s, g, C, 'centre', -10, 40, { size: 28, color: 'muted' }).show(cen);
    moves(s, g, C, obj[0], s.said('two squares right'));
    s.math('(2, 1) \\times 3 = (6, 3)', { x: 1260, y: 320, size: 40, anchor: 'left' }).show(
      s.said('six right and three up'),
    );
    const at84 = s.said('at eight, four');
    dotAt(s, g, img[0], { color: 'brassDeep' }).pop(at84);
    s.math('\\to (8, 4)', { x: 1260, y: 400, size: 40, anchor: 'left' }).show(at84);
    const all = s.said('Do the same for every corner');
    img.slice(1).forEach((p) => dotAt(s, g, p, { color: 'brassDeep' }).pop(all));
    image(s, g, img, { layer: 'under' }).draw(all + 0.4, 0.8);
    const meet = s.said('all meet at the centre');
    obj.forEach((p, i) => ray(s, g, C, p, img[i], meet - 1 + i * 0.3));
  },

  // Scene 4: Centre on a corner or inside; the origin shortcut.
  (s) => {
    s.text('Where the centre can be', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const g1 = grid(s, 6, 6, 60, 260, 680);
    const sq = rectPts(1, 1, 2, 2);
    shape(s, g1, sq, { layer: 'under' }).show(0);
    const on = s.said('If it sits on a corner');
    dotAt(s, g1, [1, 1], { color: 'brass', r: 12 }).pop(on);
    image(
      s,
      g1,
      sq.map((v) => E([1, 1], 2, v)),
      { layer: 'under', fill: 'none' },
    ).draw(on + 0.4, 0.8);
    labelAt(s, g1, [1, 1], 'invariant point', 150, 32, { size: 28, color: 'brassDeep' }).show(
      s.said('called an invariant point'),
    );
    const g2 = grid(s, 6, 6, 60, 760, 680);
    const tri = [
      [2, 2],
      [4, 2],
      [3, 4],
    ];
    const C2 = [3, 2.5];
    const inside = s.said('If the centre is inside the shape');
    shape(s, g2, tri, { layer: 'under' }).show(inside);
    dotAt(s, g2, C2, { color: 'brass', r: 12 }).pop(inside + 0.3);
    image(
      s,
      g2,
      tri.map((v) => E(C2, 2, v)),
      { layer: 'under', fill: 'none' },
    ).draw(s.said('grows around it on every side'), 0.8);
    s.math('\\text{centre } (0, 0)\\text{: } (2, 1) \\times 3 = (6, 3)', {
      x: 1260,
      y: 320,
      size: 36,
      anchor: 'left',
    }).show(s.said('When the centre is the origin'));
    const short = s.text('other centres: do not multiply the coordinates', {
      x: 1260,
      y: 420,
      size: 30,
      anchor: 'left',
      color: 'danger',
    });
    short.show(s.said('that shortcut gives the wrong answer'));
  },

  // Scene 5: Describe it. P(2, 2), Q(4, 2), R(2, 3), centre (1, 1), scale factor 3.
  (s) => {
    s.text('Describe it fully', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const g = grid(s, 11, 8, 58, 260, 720);
    const C = [1, 1];
    const obj = [
      [2, 2],
      [4, 2],
      [2, 3],
    ];
    const img = obj.map((v) => E(C, 3, v));
    shape(s, g, obj, { layer: 'under' }).show(0);
    image(s, g, img, { layer: 'under' }).show(0);
    const two = s.said('two squares long');
    s.line(g(obj[0])[0], g(obj[0])[1] + 18, g(obj[1])[0], g(obj[1])[1] + 18, {
      color: 'skyDeep',
      width: 5,
    }).draw(two, 0.5);
    const six = s.said('the image is six squares');
    s.line(g(img[0])[0], g(img[0])[1] + 18, g(img[1])[0], g(img[1])[1] + 18, {
      color: 'skyDeep',
      width: 5,
    }).draw(six, 0.6);
    s.math('6 \\div 2 = 3', { x: 1240, y: 320, size: 44, anchor: 'left' }).show(
      s.said('Six divided by two is three'),
    );
    const rays = s.said('draw lines through each pair');
    obj.forEach((p, i) => ray(s, g, C, p, img[i], rays + i * 0.4, { more: 0.6 }));
    const cross = s.said('They cross at one, one');
    dotAt(s, g, C, { color: 'brass', r: 12 }).pop(cross);
    s.text('scale factor 3, centre (1, 1)', {
      x: 1240,
      y: 420,
      size: 38,
      anchor: 'left',
      color: 'success',
    }).show(s.said('scale factor three, centre one, one'));
  },

  // Scene 6: A fractional scale factor (beyond the books, the owner's choice). Centre (0, 0).
  (s) => {
    s.text('Scale factor ½', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const g = grid(s, 11, 7, 64, 300, 700);
    const C = [0, 0];
    const obj = rectPts(2, 4, 8, 2);
    const img = obj.map((v) => E(C, 0.5, v));
    shape(s, g, obj, { layer: 'under' }).show(0);
    labelAt(s, g, [6, 6], '8 squares', 0, -30, { size: 30, color: 'muted' }).show(0);
    dotAt(s, g, C, { color: 'brass', r: 12 }).show(0);
    const half = s.said('every move from the centre is halved');
    img.forEach((p) => dotAt(s, g, p, { color: 'brassDeep' }).pop(half));
    image(s, g, img, { layer: 'under' }).draw(half + 0.5, 0.8);
    labelAt(s, g, [3, 3], '4 squares', 0, -32, { size: 30, color: 'brassDeep' }).show(
      s.said('a side of four squares'),
    );
    obj.forEach((p, i) => ray(s, g, C, p, img[i], s.said('still meet at the centre') + i * 0.2));
    s.text('still an enlargement', { x: 1360, y: 320, size: 36, anchor: 'left' }).show(
      s.said('It is still called an enlargement'),
    );
    s.text('Sherif: “unfair!”', { x: 1360, y: 400, size: 34, anchor: 'left', color: 'muted' }).show(
      s.said('very unfair'),
    );
  },

  // Scene 7: Perimeter and area. 3 by 2 → 9 by 6: perimeter 10 → 30, area 6 → 54.
  (s) => {
    s.text('Perimeter and area', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const g = grid(s, 10, 7, 60, 260, 680);
    const C = [1, 1];
    const obj = rectPts(1, 1, 3, 2);
    shape(s, g, obj, { layer: 'under' }).show(0);
    dotAt(s, g, C, { color: 'brass', r: 12 }).show(0);
    s.math('P = 10,\\ A = 6', { x: 1200, y: 280, size: 40, anchor: 'left' }).show(
      s.said('Its perimeter is ten'),
    );
    image(
      s,
      g,
      obj.map((v) => E(C, 3, v)),
      { layer: 'under', fill: 'none' },
    ).draw(s.said('the image is nine by six'), 0.8);
    s.math('P = 30 = 10 \\times 3', { x: 1200, y: 370, size: 40, anchor: 'left' }).show(
      s.said('Its perimeter is thirty'),
    );
    s.math('A = 54 = 6 \\times 3^2', { x: 1200, y: 460, size: 40, anchor: 'left' }).show(
      s.said('Its area is fifty-four'),
    );
    const g18 = s.text('Sherif: area 18?', {
      x: 1200,
      y: 560,
      size: 34,
      anchor: 'left',
      color: 'muted',
    });
    g18.show(s.said('Sherif guessed eighteen'));
    strike(s, g18, s.said('a third of the paint'));
  },

  // Scene 8: Summary and your turn. Centre (0, 2), corner (2, 3), scale factor 3 → (6, 5).
  (s) => {
    s.text('Summary', { x: 960, y: 150, font: 'jost', size: 52 }).show(0, 0.3);
    const list = s.group();
    [
      ['lengths × scale factor, angles the same', 'multiplies every length'],
      ['count the moves from the centre, then multiply', 'Count the moves'],
      ['describe: scale factor and centre', 'Describe an enlargement'],
      ['perimeter × k, area × k²', 'The perimeter is multiplied'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      s.dot(300, 240 + i * 66, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 330, y: 240 + i * 66, anchor: 'left', size: 34 }).show(at, 0.3);
    });
    const turn = s.said('Here is your turn');
    const card = s.group();
    s.box({ parent: card, x: 960, y: 560, w: 1300, h: 110, radius: 28, color: 'line', stroke: 2 });
    s.text('Your turn: centre (0, 2), corner (2, 3), scale factor 3. Where does the corner go?', {
      parent: card,
      x: 960,
      y: 560,
      size: 32,
    });
    card.show(turn, 0.4);
    s.compassArc(1660, 560, 30, s.said('Pause the video'), 0.6);
    s.math('(2, 1) \\times 3 = (6, 3)', { x: 700, y: 690, size: 44 }).show(
      s.said('become six right and three up'),
    );
    s.math('(0, 2) + (6, 3) = (6, 5)', { x: 1220, y: 690, size: 44, color: 'success' }).show(
      s.said('the corner goes to six, five'),
    );
  },
]);
