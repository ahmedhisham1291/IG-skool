/* Scenes for "The circumference of a circle" (Year 8, lesson 8.2). One function per scene of
 * script.md; a step that goes with words takes its time from them (s.said), so it appears when
 * the voice says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */
const pt = (cx, cy, r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
// An arc of the circle (cx, cy, r) from angle a1 to a2 in degrees, clockwise on screen.
const arc = (cx, cy, r, a1, a2) => {
  const [x1, y1] = pt(cx, cy, r, a1);
  const [x2, y2] = pt(cx, cy, r, a2);
  return `M ${x1} ${y1} A ${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};
// A wheel or circle that can roll: the circle, a dot on its bottom and optional spokes.
const wheel = (s, cx, cy, r, o = {}) => {
  const g = s.group({ ox: cx, oy: cy });
  s.circle(cx, cy, r, { parent: g, width: 4, color: o.color || 'ink' });
  for (let i = 0; i < (o.spokes || 0); i += 1) {
    const [x, y] = pt(cx, cy, r, 45 + (360 / o.spokes) * i);
    s.line(cx, cy, x, y, { parent: g, width: 2, color: 'muted' });
  }
  if (o.dot) s.dot(cx, cy + r, { parent: g, r: 12 });
  s.dot(cx, cy, { parent: g, r: 6 });
  return g;
};
// A row of text, left-aligned at x.
const row = (s, t, x, y, o = {}) => s.text(t, { x, y, anchor: 'left', size: 38, ...o });

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('The circumference of a circle', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    const [cx, cy, r] = [720, 530, 200];
    s.circle(cx, cy, r, { width: 4, fill: 'tile', layer: 'under' }).show(0);
    s.text("Grandma's table", { x: cx, y: cy + r + 50, size: 32, color: 'muted' }).show(0);
    row(s, '8 cousins', 1040, 300, { font: 'jost' }).show(s.said('eight cousins'));
    const across = s.said('one point four metres across');
    s.line(cx - r, cy, cx + r, cy, { color: 'skyDeep', width: 4 }).draw(across, 0.6);
    s.text('1.4 m', { x: cx, y: cy - 34, font: 'jost', size: 36, color: 'skyDeep' }).show(
      across + 0.3,
    );
    const seat = s.said('sixty centimetres');
    s.path(arc(cx, cy, r, 245.45, 294.55), { color: 'brass', width: 10 }).draw(seat, 0.6);
    row(s, '60 cm of edge each', 1040, 370).show(seat);
    const m = s.said('Marwan works out');
    row(s, 'Marwan: edge about 2.2 m,', 1040, 460, { color: 'brassDeep' }).show(m);
    row(s, 'so only 3 people fit', 1040, 510, { color: 'brassDeep' }).show(s.said('only three'));
    row(s, 'Dina: no way!', 1040, 600, { color: 'skyDeep', font: 'jost' }).show(
      s.said('does not believe him'),
    );
    const q = s
      .text('How many cousins really fit?', { x: 960, y: 860, font: 'jost', size: 48 })
      .show(s.said('how many cousins'));
    s.underline(q).draw(s.said('you will know exactly'), 0.6);
  },

  // Scene 2: Parts of a circle, and pi from a string
  (s) => {
    const [cx, cy, r] = [560, 380, 130];
    s.circle(cx, cy, r, { width: 4, fill: 'tile', layer: 'under' }).show(0);
    s.dot(cx, cy, { r: 7 }).show(0);
    const parts = s.group();
    const rad = s.said('The radius goes');
    const [rx, ry] = pt(cx, cy, r, -50);
    s.line(cx, cy, rx, ry, { parent: parts, color: 'success', width: 4 }).draw(rad, 0.5);
    row(s, 'radius: centre to edge', 900, 300, { parent: parts, color: 'success' }).show(rad);
    const dia = s.said('the diameter goes');
    s.line(cx - r, cy, cx + r, cy, { color: 'skyDeep', width: 4 }).draw(dia, 0.5);
    row(s, 'diameter = 2 × radius', 900, 360, { parent: parts, color: 'skyDeep' }).show(
      s.said('twice the radius'),
    );
    const round = s.said('all the way round');
    s.circle(cx, cy, r, { color: 'brass', width: 6 }).draw(round, 1);
    row(s, 'circumference: all the way round', 900, 420, {
      parent: parts,
      color: 'brassDeep',
    }).show(round);
    const str = s.said('Dina wraps a string');
    parts.hide(str, 0.3);
    const d = 2 * r;
    const x0 = 430;
    const y0 = 640;
    s.line(x0, y0, x0 + Math.PI * d, y0, { color: 'brass', width: 6 }).draw(str + 0.6, 1.4);
    const lay = s.said('three diameters long');
    for (let k = 0; k < 3; k++) {
      const a = x0 + k * d;
      s.line(a + 4, y0 - 30, a + d - 4, y0 - 30, { color: 'skyDeep', width: 4 }).draw(
        lay + k * 0.4,
        0.4,
      );
      s.text('d', { x: a + d / 2, y: y0 - 62, size: 32, color: 'skyDeep' }).show(lay + k * 0.4);
    }
    s.text('3 diameters and a little more', { x: 840, y: 700, size: 32 }).show(lay + 1.2);
    const more = s.said('With a coin');
    row(s, 'plate: C ÷ d ≈ 3.14', 900, 300).show(more - 0.8);
    row(s, 'coin: C ÷ d ≈ 3.14', 900, 360).show(more);
    row(s, 'bicycle wheel: C ÷ d ≈ 3.14', 900, 420).show(more + 0.8);
    const all = s
      .text('Every circle: C ÷ d ≈ 3.14', {
        x: 960,
        y: 800,
        font: 'jost',
        size: 46,
        color: 'brassDeep',
      })
      .show(s.said('is always about three point one four'));
    s.boxAround(all, { pad: 14, radius: 14 }).draw(s.said('is always about') + 1, 0.6);
  },

  // Scene 3: Pi and its approximate values
  (s) => {
    s.text('π', { x: 560, y: 440, font: 'jost', size: 240, color: 'brassDeep' }).show(0);
    s.text('pi', { x: 560, y: 640, size: 40, color: 'muted' }).show(0);
    row(s, 'π = 3.14159…', 960, 250, { font: 'jost', size: 46 }).show(
      s.said('three point one four one five nine'),
    );
    const ap = s.said('approximate values');
    row(s, 'Approximate values:', 960, 340, { size: 34, color: 'muted' }).show(ap);
    const a1 = row(s, '3.14', 960, 410, { font: 'jost' }).show(s.said('like three point one four'));
    const a2 = row(s, '3.142', 1160, 410, { font: 'jost' }).show(
      s.said('three point one four two,'),
    );
    s.math(['\\frac{22}{7}'], { x: 1390, y: 410, size: 56 }).show(s.said('twenty-two sevenths'));
    void a1;
    const close = s.said('is the closest to pi');
    s.ringAround(a2, { pad: 16 }).draw(close, 0.5);
    s.text('closest', { x: 1210, y: 490, size: 30, color: 'brassDeep' }).show(close + 0.3);
    s.box({
      x: 1180,
      y: 600,
      w: 480,
      h: 80,
      label: 'π key: 3.141592654',
      math: false,
      size: 38,
    }).show(s.said('pi key is much more accurate'));
    s.text('Use the value the question gives; if none, use the π key.', {
      x: 960,
      y: 800,
      size: 36,
    }).show(s.said('Use the value'));
  },

  // Scene 4: The formula and Grandma's table
  (s) => {
    const f = s.math(['C = \\pi d', '= 2\\pi r'], { x: 960, y: 180, size: 64 });
    f.part(0).show(s.said('equals pi times the diameter'));
    f.part(1).show(s.said('two times pi times the radius'));
    const [cx, cy, r] = [560, 560, 170];
    const tab = s.said("For Grandma's table");
    s.circle(cx, cy, r, { width: 4, fill: 'tile', layer: 'under' }).show(tab);
    s.line(cx - r, cy, cx + r, cy, { color: 'skyDeep', width: 4 }).show(tab);
    s.text('1.4 m', { x: cx, y: cy - 30, font: 'jost', size: 34, color: 'skyDeep' }).show(tab);
    row(s, 'C = π × 1.4', 900, 360).show(s.said('pi times one point four'));
    row(s, '= 4.398 m', 900, 430).show(s.said('four point three nine eight metres'));
    row(s, '60 cm = 0.6 m', 900, 500).show(s.said('Sixty centimetres'));
    row(s, '4.398 ÷ 0.6 = 7.33', 900, 570).show(s.said('seven point three three'));
    const fit = s.said('So seven cousins fit');
    row(s, '7 cousins fit', 900, 650, { font: 'jost', size: 44, color: 'success' }).show(fit);
    const step = (0.6 / (1.4 * Math.PI)) * 360;
    for (let k = 0; k < 7; k++) {
      const [x, y] = pt(cx, cy, r, -90 + k * step + step / 2);
      s.dot(x, y, { r: 13, color: 'brassDeep' }).pop(fit + 0.2 + k * 0.15);
    }
    row(s, 'Marwan stands', 900, 730, { size: 32, color: 'muted' }).show(s.said('standing up'));
  },

  // Scene 5: Marwan's mistake and an estimate
  (s) => {
    s.text('Marwan: π × 0.7 = 2.2 m', {
      x: 960,
      y: 200,
      font: 'jost',
      size: 46,
      color: 'danger',
    }).show(s.said('He put the radius'));
    s.text('the radius in place of the diameter', {
      x: 960,
      y: 260,
      size: 32,
      color: 'muted',
    }).show(s.said('into pi times the diameter'));
    const half = s.said('only half');
    s.line(560, 380, 1360, 380, { color: 'brass', width: 18 }).draw(half, 0.6);
    s.text('4.4 m', { x: 1440, y: 380, font: 'jost', size: 36, anchor: 'left' }).show(half);
    s.line(560, 450, 960, 450, { color: 'danger', width: 18 }).draw(half + 0.6, 0.4);
    s.text('2.2 m', { x: 1000, y: 450, font: 'jost', size: 36, anchor: 'left' }).show(half + 0.6);
    const est = s.text(['Estimate: π ≈ 3, so C ≈ 3 × 1.4', ' = 4.2 m'], {
      x: 960,
      y: 600,
      font: 'jost',
      size: 44,
    });
    est.part(0).show(s.said('The circumference is about three times'));
    est.part(1).show(s.said('is four point two'));
    s.text('4.4 m: close', { x: 760, y: 720, font: 'jost', size: 40, color: 'success' }).show(
      s.said('close to that'),
    );
    s.text('2.2 m: far off', { x: 1160, y: 720, font: 'jost', size: 40, color: 'danger' }).show(
      s.said('nowhere near it'),
    );
  },

  // Scene 6: Working backwards
  (s) => {
    const [cx, cy] = [560, 480];
    const hoop = s.group({ ox: cx, oy: cy });
    s.circle(cx, cy, 200, { parent: hoop, color: 'brass', width: 8 });
    hoop.show(0);
    s.text('C = 250 cm', { x: cx, y: 730, font: 'jost', size: 38 }).show(
      s.said('two hundred and fifty centimetres'),
    );
    row(s, 'd = C ÷ π', 900, 300, { font: 'jost' }).show(s.said('divide the circumference by pi'));
    const g = s.said('That gives');
    s.line(cx - 200, cy, cx + 200, cy, { parent: hoop, color: 'skyDeep', width: 4 }).draw(g, 0.5);
    row(s, 'd = 250 ÷ π = 79.577…', 900, 370).show(g);
    row(s, 'd = 79.6 cm (3 s.f.)', 900, 440, { color: 'success' }).show(
      s.said('three significant figures'),
    );
    row(s, 'r = d ÷ 2, or r = C ÷ 2π', 900, 530).show(s.said('For the radius'));
    const twice = s.said('Marwan halves it twice');
    row(s, 'Marwan: 79.6 ÷ 2 ÷ 2 = 19.9 cm', 900, 620, { color: 'danger' }).show(twice);
    hoop.move(twice + 0.6, { scale: 0.25 }, 1);
    s.text('plate size!', { x: 900, y: 690, anchor: 'left', size: 32, color: 'muted' }).show(
      s.said('the size of a plate'),
    );
  },

  // Scene 7: Semicircles and quarter circles
  (s) => {
    const [sx, sy, sr] = [620, 600, 220];
    s.path(arc(sx, sy, sr, 180, 360), { color: 'brass', width: 6 }).show(0);
    s.line(sx - sr, sy, sx + sr, sy, { color: 'skyDeep', width: 4 }).show(0);
    s.text('semicircle', { x: sx, y: sy + 50, size: 32, color: 'muted' }).show(0);
    s.text('½ × πd + d', { x: sx, y: 270, font: 'jost', size: 44 }).show(
      s.said('Its perimeter is half'),
    );
    const q = s.said('A quarter circle has');
    const [qx, qy, qr] = [1180, 640, 200];
    s.path(arc(qx, qy, qr, 270, 360), { color: 'brass', width: 6 }).show(q);
    s.line(qx, qy, qx + qr, qy, { color: 'skyDeep', width: 4 }).show(q);
    s.line(qx, qy, qx, qy - qr, { color: 'skyDeep', width: 4 }).show(q);
    s.text('¼ × 2πr + 2r', { x: 1260, y: 330, font: 'jost', size: 44 }).show(q + 0.3);
    s.text('quarter circle', { x: qx + 100, y: qy + 50, size: 32, color: 'muted' }).show(q);
    const e = s.said('diameter eighteen centimetres');
    s.text('18 cm', { x: sx, y: sy - 34, size: 32, color: 'skyDeep' }).show(e);
    const w = s.text(['½ × π × 18', ' = 9π'], { x: sx, y: 730, font: 'jost', size: 40 });
    w.part(0).show(s.said('half of pi times eighteen'));
    w.part(1).show(s.said('which is nine pi'));
    const p = s.text(['9π + 18', ' = 46.3 cm'], {
      x: sx,
      y: 800,
      font: 'jost',
      size: 40,
      color: 'success',
    });
    p.part(0).show(s.said('nine pi plus eighteen'));
    p.part(1).show(s.said('forty-six point three'));
  },

  // Scene 8: Recap and your turn
  (s) => {
    const recap = s.group();
    [
      ['To recap', 'π = C ÷ d ≈ 3.14'],
      ['The circumference is pi times', 'C = πd = 2πr'],
      ['Divide by pi', 'Backwards: d = C ÷ π'],
      ['add the straight edges', 'Part of a circle: arc + straight edges'],
    ].forEach(([words, t], i) => {
      const at = s.said(words);
      row(s, t, 300, 250 + i * 110, { parent: recap }).show(at);
      s.line(300, 300 + i * 110, 1500, 300 + i * 110, {
        parent: recap,
        color: 'line',
        width: 2,
      }).draw(at, 0.5);
    });
    const turn = s.said('Now your turn');
    recap.hide(turn - 0.3, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 860, y: 300, w: 1040, h: 190, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: a semicircle flower bed, 6 m across', {
      parent: card,
      x: 860,
      y: 265,
      font: 'jost',
      size: 40,
    });
    s.text('Its perimeter, to 1 decimal place?', { parent: card, x: 860, y: 335, size: 36 });
    card.show(turn, 0.3);
    const pause = s.group();
    s.line(1500, 280, 1500, 320, { parent: pause, color: 'muted', width: 6 });
    s.line(1520, 280, 1520, 320, { parent: pause, color: 'muted', width: 6 });
    const at = s.said('Pause the video');
    pause.show(at, 0.3);
    s.compassArc(1510, 300, 46, at, 0.6);
    const [fx, fy, fr] = [640, 700, 160];
    s.path(arc(fx, fy, fr, 180, 360), { color: 'brass', width: 6 }).show(turn);
    s.line(fx - fr, fy, fx + fr, fy, { color: 'skyDeep', width: 4 }).show(turn);
    s.text('6 m', { x: fx, y: fy + 40, size: 32, color: 'skyDeep' }).show(turn);
    row(s, '½ × π × 6 = 3π = 9.42 m', 960, 520).show(s.said('nine point four two'));
    row(s, '9.42 + 6 = 15.4 m', 960, 600, { font: 'jost', size: 44, color: 'success' }).show(
      s.said('fifteen point four metres'),
    );
    row(s, 'Marwan: 9.4 m (no straight edge)', 960, 680, { size: 34, color: 'danger' }).show(
      s.said('Marwan forgot'),
    );
  },
]);
