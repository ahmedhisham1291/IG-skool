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

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.line(300, 720, 1620, 720, { width: 3, color: 'muted' }).show(0);
    const w = wheel(s, 560, 560, 160, { spokes: 4, dot: true }).show(0);
    const turn = s.said('Every time her front wheel');
    w.move(turn, { x: 1565 }, 4).rotate(turn, 360, 4);
    s.line(560, 720, 1565, 720, { width: 6, color: 'brass' }).draw(turn, 4);
    s.text('How far?', { x: 1060, y: 860, font: 'jost', size: 56 }).show(s.said('But how far?'));
    const ruler = s.said('You cannot hold a straight ruler');
    s.rect(1265, 378, 600, 22, { color: 'muted', width: 2, radius: 4 }).show(ruler);
    s.text('Ruler touches the curve at one point', {
      x: 1565,
      y: 330,
      size: 30,
      color: 'muted',
    }).show(ruler + 0.4);
    s.text('The circumference of a circle', { x: 960, y: 240, font: 'jost', size: 64 }).show(
      s.said('Today we find a rule'),
    );
  },

  // Scene 2: Parts of a circle
  (s) => {
    const [cx, cy, r] = [680, 540, 240];
    s.text('Parts of a circle', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const rim = s.circle(cx, cy, r, { width: 4 }).show(0);
    const list = (y, words, color) =>
      s.text(words, { x: 1120, y, size: 40, anchor: 'left', color });
    const centre = s.said('the centre');
    s.dot(cx, cy, { r: 9 }).pop(centre);
    list(300, 'centre O', 'ink').show(centre);
    const radius = s.said('is a radius');
    const [rx, ry] = pt(cx, cy, r, -45);
    s.line(cx, cy, rx, ry, { color: 'skyDeep', width: 5 }).draw(radius, 0.5);
    list(380, 'radius r', 'skyDeep').show(radius);
    const diameter = s.said('is a diameter');
    s.line(cx - r, cy, cx + r, cy, { width: 4 }).draw(diameter, 0.6);
    list(460, 'diameter d', 'ink').show(diameter);
    s.math('d = 2r', { x: 1460, y: 460, size: 52, color: 'skyDeep' }).show(
      s.said('two times the radius'),
    );
    const chord = s.said('A chord joins');
    const [ax, ay] = pt(cx, cy, r, 35);
    const [bx, by] = pt(cx, cy, r, 145);
    s.line(bx, by, ax, ay, { color: 'success', width: 5 }).draw(chord, 0.5);
    list(540, 'chord', 'success').show(chord);
    const arcAt = s.said('An arc is');
    s.path(arc(cx, cy, r, 195, 250), { color: 'brass', width: 10 }).draw(arcAt, 0.6);
    list(620, 'arc', 'brassDeep').show(arcAt);
    const round = s.said('the distance all the way round');
    rim.color(round, 'brass', 0.4);
    list(700, 'circumference C', 'brassDeep').show(round);
  },

  // Scene 3: Rolling a circle
  (s) => {
    const [x0, y, r] = [420, 700, 100];
    const length = 2 * Math.PI * r;
    s.text('Roll the circle', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    s.line(300, y, 1620, y, { width: 3, color: 'muted' }).show(0);
    const g = s.group({ ox: x0, oy: y - r }).show(0);
    s.circle(x0, y - r, r, { parent: g, width: 4 });
    s.line(x0, y - 2 * r, x0, y, { parent: g, width: 3, color: 'skyDeep' });
    const dot = s.dot(x0, y, { parent: g, r: 12 });
    dot.pop(s.said('Put a dot on the edge'));
    const roll = s.said('roll the circle for one full turn');
    g.move(roll, { x: x0 + length }, 4).rotate(roll, 360, 4);
    s.line(x0, y, x0 + length, y, { width: 8, color: 'brass' }).draw(roll, 4);
    const measure = s.said('measure that line in diameters');
    for (let n = 0; n <= 3; n += 1)
      s.line(x0 + n * 2 * r, y + 10, x0 + n * 2 * r, y + 34, { width: 3, color: 'skyDeep' }).show(
        measure,
      );
    ['One diameter', 'two,', 'three,'].forEach((words, i) =>
      s
        .text(String(i + 1), { x: x0 + (2 * i + 1) * r, y: 758, size: 36, color: 'skyDeep' })
        .show(s.said(words)),
    );
    const bit = s.said('a little bit more');
    s.ellipse(x0 + 6 * r + (length - 6 * r) / 2, y, 34, 26, { color: 'brassDeep', width: 3 }).draw(
      bit,
      0.5,
    );
    s.text('a bit more', { x: x0 + length + 60, y: 758, size: 34, anchor: 'left' }).show(bit);
    s.math('C \\approx 3d + \\text{a bit}', { x: 960, y: 880, size: 64 }).show(
      s.said('just over three diameters'),
    );
  },

  // Scene 4: Pi, the same for every circle
  (s) => {
    const items = [
      [600, 50, 'coin', '3.16'],
      [930, 120, 'plate', '3.14'],
      [1410, 190, 'wheel', '3.14'],
    ];
    s.text('Is it true for every circle?', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    s.text('not to scale', { x: 960, y: 200, size: 28, color: 'muted' }).show(0);
    const divide = s.said('Divide each circumference');
    const said = [
      s.said('three point one six'),
      s.said('three point one four'),
      s.said('three point one four') + 0.4,
    ];
    items.forEach(([x, r, name, ratio], i) => {
      s.circle(x, 430, r, { color: 'brass', width: 5 }).show(0);
      s.text(name, { x, y: 690, size: 40 }).show(0);
      s.line(x - r, 430, x + r, 430, { color: 'skyDeep', width: 4 }).draw(divide + i * 0.3, 0.5);
      s.math(`C \\div d \\approx ${ratio}`, { x, y: 755, size: 40 }).show(said[i]);
    });
    const line = s.math(['C \\div d = \\pi', '\\approx 3.14'], { x: 960, y: 890, size: 72 });
    line.part(0).show(s.said('We call it pi'));
    line.part(1).show(s.said('so we use three point one four'));
  },

  // Scene 5: The formula
  (s) => {
    const [cx, cy, r] = [560, 540, 220];
    s.circle(cx, cy, r, { color: 'brass', width: 5 }).show(0);
    s.line(cx - r, cy, cx + r, cy, { width: 3 }).show(0);
    const [rx, ry] = pt(cx, cy, r, -50);
    s.line(cx, cy, rx, ry, { color: 'skyDeep', width: 4 }).show(0);
    s.math('d', { x: 470, y: 580, size: 48 }).show(0);
    s.math('r', { x: 610, y: 420, size: 48, color: 'skyDeep' }).show(0);
    const top = s.math(['C = \\pi d', '= 2\\pi r'], { x: 1000, y: 260, size: 72, anchor: 'left' });
    top.part(0).show(s.said('pi times the diameter'));
    top.part(1).show(s.said('two pi times the radius'));
    const at = { x: 1000, size: 56, anchor: 'left' };
    s.math('d = 8 \\text{ cm}', { ...at, y: 380 }).show(s.said('diameter eight centimetres'));
    const exact = s.said('eight pi centimetres');
    s.math('C = 8\\pi \\text{ cm}', { ...at, y: 470 }).show(exact);
    s.text('exact', { x: 1340, y: 470, size: 36, color: 'success', anchor: 'left' }).show(
      s.said('That is the exact answer'),
    );
    s.math('8\\pi = 25.13\\ldots', { ...at, y: 560 }).show(s.said('eight pi is twenty-five'));
    const dp = s.said('To one decimal place');
    const last = s.math('C \\approx 25.1 \\text{ cm}', { ...at, y: 660 }).show(dp);
    s.boxAround(last, { pad: 16, radius: 14 }).show(dp + 0.3);
  },

  // Scene 6: Working backwards
  (s) => {
    const [cx, cy, r] = [560, 560, 200];
    s.text('Working backwards', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    s.circle(cx, cy, r, { color: 'brass', width: 6 }).show(0);
    s.math('C = 44 \\text{ m}', { x: cx, y: 300, size: 48, color: 'brassDeep' }).show(
      s.said('forty-four metres'),
    );
    const at = { x: 1000, size: 56, anchor: 'left' };
    s.math('C = \\pi d', { ...at, y: 320 }).show(s.said('Circumference is pi times'));
    s.math('d = C \\div \\pi', { ...at, y: 410 }).show(s.said('so divide by pi'));
    const work = s.math(['d = 44 \\div \\pi', '= 14.0 \\text{ m}'], { ...at, y: 500 });
    work.part(0).show(s.said('Forty-four divided by pi'));
    const fourteen = s.said('fourteen point zero');
    work.part(1).show(fourteen);
    s.line(cx - r, cy, cx + r, cy, { color: 'skyDeep', width: 5 }).draw(fourteen, 0.5);
    const halve = s.said('Halve it');
    s.math('r = 14.0 \\div 2 = 7.0 \\text{ m}', { ...at, y: 600 }).show(halve);
    const [rx, ry] = pt(cx, cy, r, 60);
    s.line(cx, cy, rx, ry, { color: 'ink', width: 4 }).draw(halve, 0.5);
    const rule = s.said('Remember');
    const warn = s.math('C \\div \\pi \\text{ gives the diameter}', { x: 960, y: 880, size: 52 });
    warn.show(rule);
    s.boxAround(warn, { pad: 18, radius: 14 }).show(rule);
  },

  // Scene 7: Semicircles and quarter circles
  (s) => {
    const [cx, cy, r] = [560, 600, 260];
    s.text('Perimeter of part of a circle', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    s.text('not to scale', { x: 960, y: 200, size: 28, color: 'muted' }).show(0);
    const curve = s.path(arc(cx, cy, r, 180, 360), { width: 5 }).show(0);
    const edge = s.line(cx - r, cy, cx + r, cy, { width: 5, color: 'line' }).show(0);
    s.math('d = 10 \\text{ cm}', { x: cx, y: 660, size: 44 }).show(0);
    const half = s.said('The curved arc is half');
    curve.color(half, 'brass', 0.4);
    const at = { x: 1000, size: 52, anchor: 'left' };
    s.math('\\text{arc} = \\tfrac{1}{2} \\times \\pi \\times 10 = 5\\pi', { ...at, y: 300 }).show(
      half,
    );
    const add = s.said('Add the straight edge');
    edge.color(add, 'skyDeep', 0.4);
    s.math('+\\, 10', { ...at, y: 390 }).show(add);
    const total = s.math(['P = 5\\pi + 10', '\\approx 25.7 \\text{ cm}'], { ...at, y: 480 });
    total.part(0).show(s.said('Five pi plus ten'));
    total.part(1).show(s.said('about twenty-five point seven'));
    const quarter = s.said('A quarter circle');
    const [qx, qy, qr] = [1080, 760, 160];
    s.path(arc(qx, qy, qr, 270, 360), { color: 'brass', width: 5 }).draw(quarter, 0.6);
    const radii = s.said('Add both radii');
    s.path(`M ${qx} ${qy - qr} L ${qx} ${qy} L ${qx + qr} ${qy}`, {
      color: 'skyDeep',
      width: 5,
    }).draw(radii, 0.6);
    s.text('arc + 2 radii', { x: 1290, y: 680, size: 36, anchor: 'left' }).show(radii + 0.3);
    s.math('r = 6\\!: \\; 3\\pi + 12 \\approx 21.4 \\text{ cm}', {
      x: 1290,
      y: 600,
      size: 40,
      anchor: 'left',
    }).show(s.said('three pi plus twelve'));
  },

  // Scene 8: Summary and your turn
  (s) => {
    s.text('Summary', { x: 960, y: 140, font: 'jost', size: 56 }).show(0);
    const at = { x: 560, anchor: 'left' };
    s.math('d = 2r', { ...at, y: 270, size: 52 }).show(s.said('The diameter is two radii'));
    s.math('C = \\pi d = 2\\pi r', { ...at, y: 360, size: 52 }).show(
      s.said('The circumference is pi times'),
    );
    s.math('\\pi \\approx 3.14', { ...at, y: 450, size: 52 }).show(s.said('Pi is about'));
    s.text('Exact: in terms of π. Or round at the end.', { ...at, y: 540, size: 40 }).show(
      s.said('Give an exact answer'),
    );
    s.text('Part of a circle: arc + straight edges', { ...at, y: 630, size: 40 }).show(
      s.said('For part of a circle'),
    );
    const turn = s.said('Your turn');
    const card = s.math('\\text{Your turn: } r = 3.5 \\text{ cm. Find } C.', {
      x: 900,
      y: 860,
      size: 52,
    });
    card.show(turn);
    s.boxAround(card, { pad: 22, radius: 20, color: 'brass', width: 3 }).show(turn);
    s.compassArc(1330, 860, 36, s.said('check it in the quiz'), 0.6);
  },
]);
