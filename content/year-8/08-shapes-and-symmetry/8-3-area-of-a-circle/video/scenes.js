/* Scenes for "The area of a circle" (Year 8, lesson 8.3). One function per scene of script.md;
 * a step that goes with words takes its time from them (s.said), so it appears when the voice
 * says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */

/** The path of one slice: apex at (x, y), pointing at angle deg, one nth of a circle. */
const slice = (x, y, R, deg, n) => {
  const h = Math.PI / n;
  const a = (deg * Math.PI) / 180;
  const p = (b) => `${(x + R * Math.cos(b)).toFixed(1)} ${(y + R * Math.sin(b)).toFixed(1)}`;
  return `M ${x} ${y} L ${p(a - h)} A ${R} ${R} 0 0 1 ${p(a + h)} Z`;
};

/** Draws n slices of a circle at (cx, cy) and returns them with their places in a row. */
const slices = (s, n, cx, cy, R, rowY) => {
  const w = 2 * R * Math.sin(Math.PI / n);
  const hh = R * Math.cos(Math.PI / n);
  const x0 = cx - ((n / 2) * w + w / 2) / 2;
  const mids = Array.from({ length: n }, (_, k) => -90 + ((k + 0.5) * 360) / n);
  const sin = (d) => Math.sin((d * Math.PI) / 180);
  const cos = (d) => Math.cos((d * Math.PI) / 180);
  mids.sort((a, b) => sin(a) - sin(b));
  const upper = mids.slice(0, n / 2).sort((a, b) => cos(a) - cos(b));
  const lower = mids.slice(n / 2).sort((a, b) => cos(a) - cos(b));
  const out = [];
  for (let j = 0; j < n / 2; j += 1) {
    out.push({ deg: lower[j], x: x0 + j * w + w / 2, y: rowY, to: 90, fill: 'tile' });
    out.push({ deg: upper[j], x: x0 + j * w + w, y: rowY + hh, to: -90, fill: 'surface' });
  }
  return {
    left: x0 + w / 2,
    right: x0 + (n / 2) * w + w / 2,
    height: hh,
    items: out.map((o) => ({
      ...o,
      item: s.path(slice(cx, cy, R, o.deg, n), {
        x: cx,
        y: cy,
        ox: cx,
        oy: cy,
        fill: o.fill,
        width: 2,
      }),
    })),
  };
};
const layOut = (set, cx, cy, t) =>
  set.items.forEach((o, i) => {
    const turn = ((o.to - o.deg + 540) % 360) - 180;
    o.item.move(t + i * 0.03, { x: o.x, y: o.y }, 0.9).rotate(t + i * 0.03, turn, 0.9);
  });
const row = (s, t, x, y, o = {}) => s.text(t, { x, y, anchor: 'left', size: 38, ...o });
const rad = (d) => (d * Math.PI) / 180;
const pt = (cx, cy, r, d) => [cx + r * Math.cos(rad(d)), cy + r * Math.sin(rad(d))];

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('The area of a circle', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    const [cx, cy, r] = [600, 440, 190];
    const across = s.said('thirty centimetres across');
    s.circle(cx, cy, r, { width: 4, fill: 'tile', layer: 'under' }).show(across - 0.6);
    s.line(cx - r, cy, cx + r, cy, { color: 'skyDeep', width: 4 }).draw(across, 0.5);
    s.text('30 cm', { x: cx, y: cy + r + 40, size: 34, color: 'skyDeep' }).show(across);
    const sq = s.said('the square tray has sides');
    const h = (27 / 30) * r; // the square's half side, to the same scale as the circle
    s.rect(1300 - h, cy - h, 2 * h, 2 * h, { width: 4, fill: 'tile' }).show(sq);
    s.text('27 cm', { x: 1300, y: cy + r + 40, size: 34, color: 'skyDeep' }).show(sq + 0.4);
    s.text('Hazem: round! 30 is bigger than 27', {
      x: 960,
      y: 740,
      font: 'jost',
      size: 40,
      color: 'brassDeep',
    }).show(s.said('Hazem picks the round one'));
    s.text('Nada: compare the areas', {
      x: 960,
      y: 800,
      font: 'jost',
      size: 40,
      color: 'skyDeep',
    }).show(s.said('what matters is the area'));
    const q = s
      .text('Which tray holds more?', { x: 960, y: 880, font: 'jost', size: 48 })
      .show(s.said('really holds more konafa'));
    s.underline(q).draw(s.said('you will know for sure'), 0.6);
  },

  // Scene 2: About three squares of side r
  (s) => {
    const [cx, cy, r] = [720, 540, 200];
    s.circle(cx, cy, r, { width: 4, fill: 'tile', layer: 'under' }).show(0);
    s.text('area: the space inside, in square units', { x: 960, y: 170, size: 36 }).show(
      s.said('measured in square units'),
    );
    const on = s.said('Draw a square on the radius');
    s.line(cx, cy, cx + r, cy, { color: 'brassDeep', width: 4 }).draw(on, 0.5);
    s.rect(cx, cy - r, r, r, { color: 'skyDeep', width: 4 }).draw(on + 0.5, 0.8);
    s.math('r^2', { x: cx + r / 2, y: cy - r / 2, size: 56, color: 'skyDeep' }).show(
      s.said('its area is r squared'),
    );
    const four = s.said('Four of these squares');
    s.rect(cx - r, cy - r, 2 * r, 2 * r, { color: 'muted', width: 3, dash: '14 10' }).draw(four, 1);
    row(s, '4 squares: too much', 1080, 400).show(four + 0.6);
    row(s, '3 squares: not quite enough', 1080, 470).show(s.said('not quite enough'));
    row(s, 'Area: a little more than 3r²', 1080, 580, {
      font: 'jost',
      size: 42,
      color: 'brassDeep',
    }).show(s.said('a little more than three times'));
  },

  // Scene 3: Slices make a rectangle
  (s) => {
    const R = 170;
    const set = slices(s, 16, 960, 330, R, 560);
    set.items.forEach((o) => o.item.show(0, 0.4));
    const lay = s.said('Lay the slices in a row');
    layOut(set, 960, 330, lay);
    const tall = s.said('Its height is the radius');
    const rx = set.right + 30;
    s.path(`M ${rx} 560 h 16 v ${set.height.toFixed(1)} h -16`, {
      color: 'skyDeep',
      width: 4,
    }).draw(tall, 0.5);
    s.text('r', { x: rx + 60, y: 640, size: 52, color: 'skyDeep', font: 'jost' }).show(tall);
    const half = s.said('half of the circumference');
    s.path(
      `M ${set.left.toFixed(1)} 772 v 14 H ${(set.right - (set.right - set.left) / 16).toFixed(1)} v -14`,
      { color: 'brass', width: 4 },
    ).draw(half, 0.6);
    s.math(['\\pi r'], { x: 960, y: 830, size: 52, color: 'brassDeep' }).show(
      s.said('which is pi times r'),
    );
    const area = s.math(['A = \\pi r \\times r', '= \\pi r^2'], { x: 960, y: 930, size: 60 });
    area.part(0).show(s.said('pi times r times r'));
    area.part(1).show(s.said('which is pi r squared'));
  },

  // Scene 4: The round tray
  (s) => {
    const law = s.math('A = \\pi r^2', { x: 960, y: 170, size: 80 }).show(0, 0.4);
    s.boxAround(law, { color: 'line', pad: 20, radius: 20 }).show(0, 0.4);
    const [cx, cy, r] = [540, 520, 180];
    s.circle(cx, cy, r, { width: 4, fill: 'tile', layer: 'under' }).show(0);
    const rr = s.said('so its radius is fifteen');
    s.line(cx, cy, cx + r, cy, { color: 'brassDeep', width: 4 }).draw(rr, 0.5);
    s.text('15 cm', { x: cx + r / 2, y: cy - 30, size: 34, color: 'brassDeep' }).show(rr);
    row(s, 'r = 30 ÷ 2 = 15 cm', 860, 330).show(rr);
    row(s, 'A = π × 15² = 225π', 860, 400).show(s.said('two hundred and twenty-five pi'));
    row(s, '= 706.9 cm²', 860, 470).show(s.said('seven hundred and six point nine'));
    row(s, 'Square: 27 × 27 = 729 cm²', 860, 560).show(
      s.said('which is seven hundred and twenty-nine'),
    );
    row(s, 'The square tray holds more, by about 22 cm²', 860, 650, {
      size: 36,
      color: 'success',
      font: 'jost',
    }).show(s.said('the square tray holds more'));
  },

  // Scene 5: Hazem's two mistakes and an estimate
  (s) => {
    const m1 = s
      .text('Hazem: 2 × 15 × π = 94 cm²', {
        x: 960,
        y: 220,
        font: 'jost',
        size: 44,
        color: 'danger',
      })
      .show(s.said('two times fifteen in place'));
    s.text('one piece of konafa!', { x: 960, y: 280, size: 32, color: 'muted' }).show(
      s.said('about one piece'),
    );
    const m2 = s
      .text('Hazem: (π × 15)² = 2221 cm²', {
        x: 960,
        y: 380,
        font: 'jost',
        size: 44,
        color: 'danger',
      })
      .show(s.said('Then he squares pi times fifteen'));
    const fix = s.said('Always square only the radius');
    s.text('Square only the radius: π × 15² = 706.9 cm²', {
      x: 960,
      y: 500,
      font: 'jost',
      size: 44,
      color: 'success',
    }).show(fix);
    const est = s.text(['Estimate: π ≈ 3, so 3 × 225', ' = 675 cm²'], {
      x: 960,
      y: 640,
      font: 'jost',
      size: 44,
    });
    est.part(0).show(s.said('An estimate catches both'));
    const e = s.said('is six hundred and seventy-five');
    est.part(1).show(e);
    s.text('706.9 is close; 94 and 2221 are far off', { x: 960, y: 730, size: 36 }).show(e + 0.8);
    const strike = { color: 'danger', width: 4, allow: 'a strike-through over a wrong line' };
    [m1, m2].forEach((m, i) => {
      const b = s.bounds(m);
      s.line(b.x - 8, b.cy, b.x2 + 8, b.cy, strike).draw(e + 1.4 + i * 0.3, 0.4);
    });
  },

  // Scene 6: Exact answers, values of pi, working backwards
  (s) => {
    row(s, 'Exact: 225π cm²', 360, 250, { font: 'jost', size: 44 }).show(
      s.said('two hundred and twenty-five pi square'),
    );
    row(s, 'Or use the value given, or the π key:', 360, 340).show(s.said('use the value of pi'));
    const vals = s.said('each give a slightly different');
    [
      ['π = 3.14: 706.5 cm²', 0],
      ['π = 3.142: 706.95 cm²', 0.4],
      ['π = 22/7: 707.14 cm²', 0.8],
    ].forEach(([t, d], i) => row(s, t, 420, 410 + i * 55, { size: 34 }).show(vals + d));
    const back = s.said('To work backwards');
    row(s, 'Backwards: r = √(A ÷ π)', 360, 640, { font: 'jost', size: 44 }).show(
      s.said('take the square root'),
    );
    void back;
    row(s, 'Rug: r = √(2 ÷ π) = 0.80 m', 360, 720, { color: 'success' }).show(
      s.said('nought point eight metres'),
    );
  },

  // Scene 7: Semicircles, quarter circles and shapes made of parts
  (s) => {
    const [sx, sy, sr] = [560, 560, 200];
    const [a1, a2] = [pt(sx, sy, sr, 180), pt(sx, sy, sr, 0)];
    s.path(`M ${a1[0]} ${a1[1]} A ${sr} ${sr} 0 0 1 ${a2[0]} ${a2[1]} Z`, {
      width: 4,
      fill: 'tile',
    }).show(0);
    s.text('semicircle: ½ × πr²', { x: sx, y: 300, font: 'jost', size: 40 }).show(
      s.said('half the area of its circle'),
    );
    const q = s.said('a quarter circle has a quarter');
    const [qx, qy, qr] = [1140, 560, 200];
    s.path(`M ${qx} ${qy} L ${qx} ${qy - qr} A ${qr} ${qr} 0 0 1 ${qx + qr} ${qy} Z`, {
      width: 4,
      fill: 'tile',
    }).show(q);
    s.text('quarter circle: ¼ × πr²', { x: 1240, y: 300, font: 'jost', size: 40 }).show(q);
    const e = s.said('radius eight centimetres');
    s.text('8 cm', { x: qx + qr / 2, y: qy + 36, size: 32, color: 'brassDeep' }).show(e);
    const w = s.text(['¼ × π × 64', ' = 16π', ' ≈ 50.3 cm²'], {
      x: 960,
      y: 680,
      font: 'jost',
      size: 44,
    });
    w.part(0).show(s.said('a quarter of pi times sixty-four'));
    w.part(1).show(s.said('which is sixteen pi'));
    w.part(2).show(s.said('fifty point three'));
    s.text('Shapes made of parts: add or take away the areas', {
      x: 960,
      y: 790,
      size: 36,
      color: 'muted',
    }).show(s.said('add or take away'));
  },

  // Scene 8: Recap and your turn
  (s) => {
    const recap = s.group();
    [
      ['To recap', 'A = πr²: square the radius first'],
      ['Halve the diameter', 'Halve the diameter to get r'],
      ['check your answer with an estimate', 'Check: π ≈ 3'],
    ].forEach(([words, t], i) => {
      const at = s.said(words);
      row(s, t, 300, 260 + i * 120, { parent: recap }).show(at);
      s.line(300, 312 + i * 120, 1500, 312 + i * 120, {
        parent: recap,
        color: 'line',
        width: 2,
      }).draw(at, 0.5);
    });
    const turn = s.said('Now your turn');
    recap.hide(turn - 0.3, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 860, y: 300, w: 1040, h: 190, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: a round mirror, 40 cm across', {
      parent: card,
      x: 860,
      y: 265,
      font: 'jost',
      size: 40,
    });
    s.text('Its area, in terms of π?', { parent: card, x: 860, y: 335, size: 36 });
    card.show(turn, 0.3);
    const pause = s.group();
    s.line(1500, 280, 1500, 320, { parent: pause, color: 'muted', width: 6 });
    s.line(1520, 280, 1520, 320, { parent: pause, color: 'muted', width: 6 });
    const at = s.said('Pause the video');
    pause.show(at, 0.3);
    s.compassArc(1510, 300, 46, at, 0.6);
    row(s, 'r = 40 ÷ 2 = 20 cm', 560, 500).show(s.said('The radius is twenty'));
    row(s, 'A = π × 20² = 400π cm²', 560, 580, {
      font: 'jost',
      size: 44,
      color: 'success',
    }).show(s.said('four hundred pi square centimetres'));
    row(s, 'Hazem: π × 40² = 1600π, four times too much', 560, 660, {
      size: 34,
      color: 'danger',
    }).show(s.said('Hazem squared the diameter'));
  },
]);
