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
    }).show(0);
    s.text(String(x), { x: ox + x * u, y: oy + 32, size: 26, color: 'muted' }).show(0);
  }
  for (let y = 0; y <= ny; y++) {
    s.line(ox, oy - y * u, ox + nx * u, oy - y * u, {
      color: y ? 'line' : 'muted',
      width: y ? 2 : 3,
      layer: 'under',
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

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Enlarging shapes', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    const u = 60;
    const rect = (cx, cy, w, h, o) =>
      s.rect(cx - (w * u) / 2, cy - (h * u) / 2, w * u, h * u, { width: 4, fill: 'tile', ...o });
    rect(420, 600, 1, 2).show(0);
    s.text('1 by 2', { x: 420, y: 500, size: 34, color: 'muted' }).show(0);
    const add = s.said('adds two squares');
    const wrong = rect(860, 600, 3, 4).pop(add);
    s.text('add 2: 3 by 4', { x: 860, y: 440, size: 34, color: 'muted' }).show(add + 0.2);
    s.cross(wrong, s.said('looks stretched'));
    const times = s.said('multiplied by the same');
    rect(1300, 560, 3, 6, { color: 'brassDeep', fill: 'surface' }).pop(times);
    s.text('× 3: 3 by 6', { x: 1300, y: 340, size: 34, color: 'brassDeep' }).show(times + 0.2);
    const word = s
      .text('enlargement', { x: 960, y: 820, font: 'jost', size: 48 })
      .show(s.said('called an enlargement'));
    s.underline(word).draw(s.said('called an enlargement') + 0.3, 0.6);
  },

  // Scene 2: Centre and rays
  (s) => {
    s.text('Centre and rays', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const g = grid(s, 6, 6, 90, 560, 760);
    const O = [1, 1];
    const obj = [
      [2, 2],
      [3, 2],
      [2, 3],
    ];
    const img = obj.map((v) => E(O, 2, v));
    s.text('scale factor 2', { x: 1330, y: 300, font: 'jost', size: 40, color: 'brassDeep' }).show(
      s.said('A scale factor'),
    );
    const c = s.said('centre of enlargement');
    dotAt(s, g, O, { color: 'brass', r: 12 }).pop(c);
    labelAt(s, g, O, 'O', -45, 45).show(c);
    const tri = s.said('the triangle');
    shape(s, g, obj).show(tri);
    obj.forEach((p) => dotAt(s, g, p).pop(tri));
    const r0 = s.said('Draw a ray');
    obj.forEach((p, i) => ray(s, g, O, p, img[i], r0 + i * 0.9));
    const far = s.said('twice as far');
    img.forEach((p) => dotAt(s, g, p, { color: 'brassDeep' }).pop(far));
    image(s, g, img, { layer: 'under' }).draw(s.said('Join the new corners'), 1);
    s.text('sides × 2', { x: 1330, y: 380, size: 36 }).show(s.said('every side is twice'));
  },

  // Scene 3: Count the moves
  (s) => {
    s.text('Count the moves', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const g = grid(s, 8, 5, 80, 560, 740);
    const C = [1, 1];
    const A = [3, 2];
    const A2 = E(C, 3, A);
    const take = s.said('Take the centre');
    dotAt(s, g, C, { color: 'brass', r: 12 }).pop(take);
    labelAt(s, g, C, 'O', -40, 40).show(take);
    dotAt(s, g, A).pop(take + 0.6);
    labelAt(s, g, A, 'A', 40, -40).show(take + 0.6);
    const step = (from, dx, dy, color) => {
      const [x0, y0] = g(from);
      const [x1] = g([from[0] + dx, from[1]]);
      const [, y1] = g([from[0] + dx, from[1] + dy]);
      return s.arrow(`M ${x0} ${y0} L ${x1} ${y0} L ${x1} ${y1}`, { color, width: 4 });
    };
    const m1 = s.said('two right and one');
    step(C, A[0] - C[0], A[1] - C[1], 'skyDeep').draw(m1, 0.8);
    s.text('From (1, 1): 2 right, 1 up', { x: 880, y: 240, size: 34, color: 'skyDeep' }).show(m1);
    const m3 = s.said('six right and three');
    step(C, 3 * (A[0] - C[0]), 3 * (A[1] - C[1]), 'brassDeep').draw(m3, 1);
    s.text('× 3: 6 right, 3 up', { x: 880, y: 290, size: 34, color: 'brassDeep' }).show(m3);
    const reach = s.said('you reach seven');
    dotAt(s, g, A2, { color: 'brassDeep', r: 11 }).pop(reach);
    s.text('(7, 4)', { x: 1290, y: g(A2)[1], font: 'jost', size: 40, color: 'brassDeep' }).show(
      reach,
    );
  },

  // Scene 4: Lengths and angles
  (s) => {
    s.text('Lengths and angles', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const g = grid(s, 8, 4, 90, 560, 740);
    const O = [0, 0];
    const obj = [
      [2, 1],
      [4, 1],
      [2, 2],
    ];
    const img = obj.map((v) => E(O, 2, v));
    dotAt(s, g, O, { color: 'brass', r: 12 }).show(0);
    labelAt(s, g, O, 'O', -34, -26).show(0);
    shape(s, g, obj).show(0);
    labelAt(s, g, obj[0], 'A', -30, 22).show(0);
    labelAt(s, g, obj[1], 'B', 24, 22).show(0);
    labelAt(s, g, obj[2], 'C', -30, -14).show(0);
    const two = s.said('scale factor is two');
    image(s, g, img).show(two);
    labelAt(s, g, img[0], 'A′', -36, 24, { color: 'brassDeep' }).show(two);
    labelAt(s, g, img[1], 'B′', 34, 20, { color: 'brassDeep' }).show(two);
    labelAt(s, g, img[2], 'C′', -36, -14, { color: 'brassDeep' }).show(two);
    const s2 = s.said('side of two');
    labelAt(s, g, [2.5, 0.5], '2', 0, 0, { color: 'skyDeep' }).show(s2);
    labelAt(s, g, [5.5, 1.5], '4', 0, 0, { color: 'skyDeep' }).show(s2 + 1);
    const s1 = s.said('side of one');
    labelAt(s, g, [1.5, 1.5], '1', 0, 0, { color: 'skyDeep' }).show(s1);
    labelAt(s, g, [3.5, 2.5], '2', 0, 0, { color: 'skyDeep' }).show(s1 + 1);
    const ra = s.said('A right angle');
    rightMark(s, g, obj[0], obj[1], obj[2]).show(ra);
    rightMark(s, g, img[0], img[1], img[2], 26).show(ra);
    s.text('similar: same shape, different size', {
      x: 960,
      y: 260,
      font: 'jost',
      size: 40,
      color: 'brassDeep',
    }).show(s.said('are similar'));
  },

  // Scene 5: Describe it fully
  (s) => {
    s.text('Describe it fully', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const g = grid(s, 10, 7, 64, 560, 760);
    const C = [2, 1];
    const obj = [
      [4, 3],
      [6, 3],
      [4, 4],
    ];
    const img = obj.map((v) => E(C, 2, v));
    const here = s.said('Here is a shape');
    shape(s, g, obj).show(here);
    image(s, g, img).show(here + 0.4);
    const side = (a, b, t) => s.line(...g(a), ...g(b), { color: 'skyDeep', width: 8 }).draw(t, 0.6);
    side(obj[0], obj[1], s.said('two long on the object'));
    side(img[0], img[1], s.said('four long on the'));
    s.text('4 ÷ 2 = 2', { x: 1380, y: 330, font: 'jost', size: 40 }).show(
      s.said('Four divided by'),
    );
    const d = s.said('Draw a line');
    img.forEach((p, i) => {
      const L = Math.hypot(p[0] - C[0], p[1] - C[1]);
      const a = [p[0] + ((p[0] - C[0]) / L) * 0.4, p[1] + ((p[1] - C[1]) / L) * 0.4];
      const b = [C[0] - ((p[0] - C[0]) / L) * 0.7, C[1] - ((p[1] - C[1]) / L) * 0.7];
      const [x1, y1] = g(a);
      const [x2, y2] = g(b);
      s.dashed(x1, y1, x2, y2, d + i * 0.9, 0.9, { color: 'skyDeep', width: 3, layer: 'under' });
    });
    const meet = s.said('The lines meet');
    dotAt(s, g, C, { color: 'brass', r: 12 }).pop(meet);
    s.text('centre (2, 1)', { x: 1380, y: 400, font: 'jost', size: 40 }).show(meet);
    const all = s
      .text('scale factor 2, centre (2, 1)', { x: 960, y: 240, font: 'jost', size: 44 })
      .show(s.said('So this is'));
    s.boxAround(all, { pad: 16, radius: 16 }).draw(s.said('So this is') + 0.3, 0.6);
  },

  // Scene 6: Smaller images
  (s) => {
    s.text('Smaller images', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const g = grid(s, 8, 6, 75, 560, 760);
    s.text('scale factor ½', { x: 1350, y: 300, font: 'jost', size: 40, color: 'brassDeep' }).show(
      0,
    );
    const O = [0, 0];
    const obj = [
      [4, 2],
      [8, 2],
      [4, 6],
    ];
    const img = obj.map((v) => E(O, 0.5, v));
    const first = s.group();
    const every = s.said('every distance');
    s.dot(...g(O), { parent: first, color: 'brass', r: 12 }).show(every);
    s.path(closed(obj.map(g)), { parent: first, width: 4, fill: 'tile' }).show(every);
    const rays = s.group({ parent: first });
    obj.forEach((p) => {
      const end = [p[0] * 1.06, p[1] * 1.06];
      s.line(...g(O), ...g(end), { parent: rays, color: 'muted', width: 3, dash: '14 10' });
    });
    rays.show(every + 0.4);
    const half = s.said('four right and one');
    s.dot(...g(img[1]), { parent: first, color: 'brassDeep', r: 11 }).pop(half);
    s.text('half: (4, 1)', {
      parent: first,
      x: 1350,
      y: 440,
      font: 'jost',
      size: 36,
      color: 'brassDeep',
    }).show(half);
    s.text('corner (8, 2)', { parent: first, x: 1350, y: 380, font: 'jost', size: 36 }).show(
      s.said('The corner eight'),
    );
    s.path(closed(img.map(g)), {
      parent: first,
      width: 4,
      color: 'brassDeep',
      fill: 'surface',
    }).show(s.said('image is smaller'));
    const inside = s.said('inside the shape');
    first.hide(inside - 0.3, 0.4);
    const C = [3, 3];
    const rect = [
      [1, 1],
      [7, 1],
      [7, 5],
      [1, 5],
    ];
    const rimg = rect.map((v) => E(C, 0.5, v));
    shape(s, g, rect).show(inside + 0.2);
    s.text('centre (3, 3)', { x: 1350, y: 380, font: 'jost', size: 36 }).show(inside + 0.2);
    const lr = s.said('left or down');
    rect.forEach((p, i) => ray(s, g, C, p, rimg[i], lr + i * 0.3, { more: 0.3, layer: 'over' }));
    const same = s.said('same way');
    image(s, g, rimg, { fill: 'none' }).show(same);
    rimg.forEach((p) => dotAt(s, g, p, { color: 'brassDeep', r: 8 }).pop(same));
    dotAt(s, g, C, { color: 'brass', r: 12 }).pop(inside + 0.2);
  },

  // Scene 7: Perimeter and area
  (s) => {
    s.text('Perimeter and area', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    s.text('perimeter × k', { x: 960, y: 250, font: 'jost', size: 44 }).show(
      s.said('multiplied by the scale factor'),
    );
    const u = 60;
    const small = s.said('A two by one');
    s.rect(620, 470, 2 * u, u, { width: 4, fill: 'tile' }).show(small);
    s.text('2', { x: 680, y: 440, font: 'jost', size: 32, color: 'skyDeep' }).show(small);
    s.text('1', { x: 596, y: 500, font: 'jost', size: 32, color: 'skyDeep' }).show(small);
    const big = s.said('becomes six by');
    const bx = 1000;
    const by = 380;
    s.rect(bx, by, 6 * u, 3 * u, { width: 4, color: 'brassDeep', fill: 'surface' }).show(big);
    s.text('6', { x: bx + 3 * u, y: by - 30, font: 'jost', size: 32, color: 'skyDeep' }).show(big);
    s.text('3', {
      x: bx + 6 * u + 28,
      y: by + 1.5 * u,
      font: 'jost',
      size: 32,
      color: 'skyDeep',
    }).show(big);
    const nine = s.said('There are nine');
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        s.rect(bx + i * 2 * u + 6, by + j * u + 6, 2 * u - 12, u - 12, {
          width: 2,
          color: 'brassDeep',
          dash: '8 6',
        }).show(nine + (i * 3 + j) * 0.12);
    const sq = s.said('three squared');
    s.text('area × k²: 2 × 9 = 18', { x: 960, y: 680, font: 'jost', size: 44 }).show(sq);
    s.text('k = ½: area × ¼', { x: 960, y: 750, font: 'jost', size: 40, color: 'brassDeep' }).show(
      s.said('one quarter'),
    );
  },

  // Scene 8: Mistakes and summary
  (s) => {
    s.text('Watch out', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const list = s.group();
    const rows = [
      ['does not add two', 'Scale factor 2 doubles each side: it does not add 2'],
      [
        'do not multiply the coordinates',
        'Multiply the moves from the centre, not the coordinates',
      ],
      ['scale factor squared', 'Area × k², not × k'],
    ];
    rows.forEach(([words, t], i) => {
      const at = s.said(words);
      s.text(t, { parent: list, x: 300, y: 300 + i * 110, anchor: 'left', size: 38 }).show(at);
    });
    const sum = s.said('To sum up');
    list.hide(sum - 0.3, 0.4);
    const recap = s.group();
    [
      ['Choose a centre', 'Choose a centre and a scale factor k'],
      ['Multiply every move', 'Multiply every move from the centre by k'],
      ['Lengths change', 'Lengths × k, angles stay the same'],
    ].forEach(([words, t], i) => {
      s.text(t, { parent: recap, x: 300, y: 300 + i * 110, anchor: 'left', size: 38 }).show(
        s.said(words),
      );
    });
    const turn = s.said('Now your turn');
    recap.hide(turn - 0.3, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 500, w: 1240, h: 220, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: enlarge (3, 1) with scale factor 2,', {
      parent: card,
      x: 960,
      y: 465,
      font: 'jost',
      size: 44,
    });
    s.text('centre (1, 1).', { parent: card, x: 960, y: 540, font: 'jost', size: 44 });
    card.show(turn, 0.3);
    const pause = s.group();
    s.line(950, 742, 950, 778, { parent: pause, color: 'muted', width: 6 });
    s.line(970, 742, 970, 778, { parent: pause, color: 'muted', width: 6 });
    const at = s.said('Pause the video');
    pause.show(at, 0.3);
    s.compassArc(960, 760, 40, at, 0.6, { parent: pause });
    const answer = s.said('The answer is');
    pause.hide(answer - 0.3, 0.3);
    s.text('Answer: (5, 1)', { x: 960, y: 760, font: 'jost', size: 52, color: 'success' }).show(
      answer,
      0.3,
    );
  },
]);
