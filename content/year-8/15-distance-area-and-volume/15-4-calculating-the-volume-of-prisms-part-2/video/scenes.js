/* Scenes for "Calculating the volume of prisms: part 2" (Year 8, lesson 15.4, the volume of a
 * cylinder). One function per scene of script.md; a step that goes with words takes its time from
 * them (s.said), so it appears when the voice says them. Every cylinder is computed from its
 * stated radius and height: its width is the true diameter and its height the true height on the
 * scene's scale, and its circular ends are ellipses with a fixed ratio of 0.3 (seen from slightly
 * above). Rendered by tooling/lesson-video. */
/* global lessonVideo */

const RATIO = 0.3;
const r1 = (v) => Math.round(v * 10) / 10;
const ellipse = (cx, cy, rx, ry) =>
  `M ${r1(cx - rx)} ${cy} A ${r1(rx)} ${r1(ry)} 0 1 0 ${r1(cx + rx)} ${cy} ` +
  `A ${r1(rx)} ${r1(ry)} 0 1 0 ${r1(cx - rx)} ${cy} Z`;

// An upright cylinder of radius r and height h (in units), its base centre at (cx, by), u px per
// unit. The side and the front half of the base are drawn; the top is the circle cross-section.
function cylinder(s, cx, by, r, h, u, o = {}) {
  const g = o.group || s.group();
  const rx = r * u;
  const ry = rx * RATIO;
  const ty = r1(by - h * u);
  s.path(
    `M ${r1(cx - rx)} ${ty} L ${r1(cx - rx)} ${by} A ${r1(rx)} ${r1(ry)} 0 0 0 ${r1(cx + rx)} ${by} ` +
      `L ${r1(cx + rx)} ${ty} Z`,
    { parent: g, fill: 'surface', width: 3, layer: 'under' },
  );
  const top = s.path(ellipse(cx, ty, rx, ry), {
    parent: g,
    fill: 'tile',
    width: 3,
    layer: 'under',
  });
  return { g, top, cx, by, ty, rx, ry, u };
}
// A radius on the top circle, from the centre to the rim on the right.
const radius = (s, c, o = {}) =>
  s.line(c.cx, c.ty, c.cx + c.rx, c.ty, { color: 'brassDeep', width: 4, ...o });
const said2 = (s, parts, words, o) => {
  const m = s.math(parts, { size: 50, ...o });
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
// The two juice cups of scenes 1 and 7, on one scale: radius 3 and height 12, radius 6 and height 3.
const CUPS = [
  { cx: 640, r: 3, h: 12 },
  { cx: 1280, r: 6, h: 3 },
];

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Volume of a cylinder', { x: 960, y: 140, font: 'jost', size: 64 }).show(0);
    s.line(740, 196, 1180, 196, { color: 'brass', width: 3 }).draw(0.3, 0.6, 'out');
    const tall = cylinder(s, CUPS[0].cx, 760, 3, 12, 36);
    tall.g.show(s.said('tall and thin'), 0.4);
    const wide = cylinder(s, CUPS[1].cx, 760, 6, 3, 36);
    wide.g.show(s.said('short and wide'), 0.4);
    s.text('Bassel: the tall one!', { x: 640, y: 850, size: 34 }).show(
      s.said('Bassel grabs the tall one'),
    );
    s.text('?', { x: 960, y: 470, font: 'jost', size: 140, color: 'brassDeep' }).show(
      s.said('which cup really holds more'),
      0.4,
    );
  },

  // Scene 2: A cylinder works like a prism
  (s) => {
    s.text('A cylinder works like a prism', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    const c = cylinder(s, 600, 820, 4, 6, 55);
    c.g.show(0, 0.4);
    const slices = s.said('stack of coins');
    for (let k = 1; k < 6; k += 1) {
      const y = c.by - k * c.u;
      s.path(`M ${c.cx - c.rx} ${y} A ${c.rx} ${c.ry} 0 0 0 ${c.cx + c.rx} ${y}`, {
        color: 'muted',
        width: 2,
      }).draw(slices + k * 0.2, 0.3);
    }
    s.math('V = \\text{area of circle} \\times \\text{height}', { x: 1360, y: 330, size: 48 }).show(
      s.said('Volume equals the area of the circle'),
    );
    const f = s.said('pi r squared h');
    const rule = s.math('V = \\pi r^2 h', { x: 1360, y: 480, size: 72 }).show(f);
    s.boxAround(rule, { color: 'brass', pad: 28, radius: 20 }).show(f);
    radius(s, c).show(f, 0.3);
    s.text('r', {
      x: c.cx + c.rx / 2,
      y: c.ty - c.ry - 32,
      font: 'jost',
      size: 44,
      color: 'brassDeep',
    }).show(f);
    s.line(c.cx + c.rx + 40, c.ty, c.cx + c.rx + 40, c.by, { color: 'brassDeep', width: 3 }).show(
      f,
    );
    s.text('h', {
      x: c.cx + c.rx + 76,
      y: (c.ty + c.by) / 2,
      font: 'jost',
      size: 44,
      color: 'brassDeep',
    }).show(f);
    s.text('ends are circles, the side is curved', {
      x: 1360,
      y: 620,
      size: 34,
      color: 'muted',
    }).show(s.said('Some people do not call'));
  },

  // Scene 3: Exact and rounded
  (s) => {
    s.text('Exact and rounded', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    const c = cylinder(s, 560, 800, 4, 10, 40);
    c.g.show(0, 0.4);
    const r = s.said('radius of four centimetres');
    radius(s, c).show(r, 0.3);
    s.text('4 cm', { x: c.cx + c.rx / 2, y: c.ty - c.ry - 32, size: 34 }).show(r);
    const h = s.said('height of ten');
    s.text('10 cm', { x: c.cx + c.rx + 70, y: (c.ty + c.by) / 2, size: 34 }).show(h);
    said2(
      s,
      ['A = \\pi \\times 4^2', '= 16\\pi \\text{ cm}^2'],
      ['pi times four squared', 'sixteen pi square'],
      { x: 1320, y: 300 },
    );
    said2(
      s,
      ['V = 16\\pi \\times 10', '= 160\\pi \\text{ cm}^3'],
      ['Times the height', 'one hundred and sixty pi cubic'],
      { x: 1320, y: 410 },
    );
    const exact = s.said('the exact answer');
    s.text('exact, in terms of π', { x: 1320, y: 490, size: 32, color: 'brassDeep' }).show(exact);
    s.math('160\\pi = 502.65\\ldots', { x: 1320, y: 590, size: 50 }).show(
      s.said('is five hundred and two point six five'),
    );
    s.math('\\approx 502.7 \\text{ cm}^3', { x: 1320, y: 690, size: 50, color: 'success' }).show(
      s.said('to one decimal place'),
    );
  },

  // Scene 4: Radius, not diameter
  (s) => {
    s.text('Radius, not diameter', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    const c = cylinder(s, 600, 800, 3, 10, 40);
    c.g.show(0, 0.4);
    const across = s.said('six centimetres across');
    s.line(c.cx - c.rx, c.ty, c.cx + c.rx, c.ty, { width: 4 }).show(across, 0.3);
    s.text('6 cm', { x: c.cx, y: c.ty - c.ry - 32, size: 34 }).show(across);
    const half = s.said('the radius is three centimetres');
    radius(s, c, { width: 6 }).show(half, 0.3);
    s.text('r = 3 cm', { x: c.cx + c.rx + 110, y: c.ty, size: 34, color: 'brassDeep' }).show(half);
    s.text('10 cm', { x: c.cx + c.rx + 70, y: (c.ty + c.by) / 2 + 40, size: 34 }).show(
      s.said('ten centimetres tall'),
    );
    said2(
      s,
      ['V = \\pi \\times 3^2 \\times 10', '= 90\\pi \\approx 282.7 \\text{ cm}^3'],
      ['pi times three squared', 'which is ninety pi'],
      { x: 1340, y: 300, size: 46 },
    );
    s.math('\\pi \\times 6^2 \\times 10 = 360\\pi', {
      x: 1340,
      y: 430,
      size: 46,
      color: 'danger',
    }).show(s.said('Bassel used six'));
    s.math('360\\pi = 4 \\times 90\\pi', { x: 1340, y: 530, size: 46 }).show(
      s.said('four times too big'),
    );
    s.text('the radius gets squared', { x: 1340, y: 620, size: 34, color: 'muted' }).show(
      s.said('the radius gets squared'),
    );
  },

  // Scene 5: Units and litres
  (s) => {
    s.text('Units and litres', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    // A stick of chalk lying down: radius 0.5 cm, length 8 cm, 90 px per cm.
    const u = 90;
    const ry = 0.5 * u;
    const rx = ry * RATIO;
    const [lx, rxEnd, cy] = [260, 260 + 8 * u, 460];
    const chalk = s.group();
    s.path(
      `M ${lx} ${cy - ry} L ${rxEnd} ${cy - ry} A ${rx} ${ry} 0 0 1 ${rxEnd} ${cy + ry} L ${lx} ${cy + ry} Z`,
      { parent: chalk, fill: 'surface', width: 3, layer: 'under' },
    );
    s.path(ellipse(lx, cy, rx, ry), {
      parent: chalk,
      fill: 'tile',
      width: 3,
      layer: 'under',
    });
    chalk.show(0, 0.4);
    const r = s.said('radius of five millimetres');
    s.line(lx, cy, lx, cy - ry, { color: 'brassDeep', width: 4 }).show(r, 0.3);
    s.text('5 mm', { x: lx - 80, y: cy - 30, size: 34 }).show(r);
    s.text('8 cm', { x: (lx + rxEnd) / 2, y: cy + ry + 44, size: 34 }).show(
      s.said('length of eight centimetres'),
    );
    s.math('5 \\text{ mm} = 0.5 \\text{ cm}', { x: 1500, y: 300, size: 46 }).show(
      s.said('nought point five centimetres'),
    );
    said2(
      s,
      ['V = \\pi \\times 0.5^2 \\times 8', '= 2\\pi \\approx 6.3 \\text{ cm}^3'],
      ['nought point five squared', 'which is two pi'],
      { x: 1440, y: 640, size: 46 },
    );
    s.math('1 \\text{ cm}^3 = 1 \\text{ ml}', { x: 700, y: 760, size: 46 }).show(
      s.said('one cubic centimetre holds'),
    );
    s.math('1000 \\text{ cm}^3 = 1 \\text{ litre}', { x: 1200, y: 760, size: 46 }).show(
      s.said('one thousand cubic centimetres'),
    );
  },

  // Scene 6: A missing height
  (s) => {
    s.text('A missing height', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    s.math('V = \\pi r^2 h', { x: 1320, y: 240, size: 48, color: 'muted' }).show(0);
    s.math('h = V \\div \\pi r^2', { x: 1320, y: 330, size: 50 }).show(
      s.said('turn the formula round'),
    );
    // The pot is drawn at its true height, 15.9 cm, 16 px per cm.
    const c = cylinder(s, 560, 760, 10, 5000 / (100 * Math.PI), 16);
    const pot = s.said('A cooking pot');
    c.g.show(pot, 0.4);
    radius(s, c).show(pot + 0.3, 0.3);
    s.text('10 cm', { x: c.cx + c.rx / 2, y: c.ty - c.ry - 32, size: 34 }).show(pot + 0.3);
    s.text('h = ?', { x: c.cx + c.rx + 80, y: (c.ty + c.by) / 2, size: 36 }).show(pot + 0.3);
    s.math('5 \\text{ litres} = 5000 \\text{ cm}^3', { x: 1320, y: 430, size: 46 }).show(
      s.said('five thousand cubic centimetres'),
    );
    s.math('\\pi \\times 10^2 = 100\\pi \\text{ cm}^2', { x: 1320, y: 520, size: 46 }).show(
      s.said('pi times ten squared'),
    );
    said2(
      s,
      ['h = 5000 \\div 100\\pi', '\\approx 15.9 \\text{ cm}'],
      ['five thousand divided by one hundred pi', 'fifteen point nine'],
      { x: 1320, y: 620, size: 48 },
    );
  },

  // Scene 7: Back to the juice shop
  (s) => {
    const cups = CUPS.map((k) => cylinder(s, k.cx, 640, k.r, k.h, 36));
    cups.forEach((c) => c.g.show(0, 0.4));
    s.text('r = 3 cm, h = 12 cm', { x: 780, y: 300, size: 34, anchor: 'left' }).show(
      s.said('of three centimetres and a height'),
    );
    s.text('r = 6 cm, h = 3 cm', { x: 1280, y: 420, size: 34 }).show(s.said('radius of six'));
    said2(
      s,
      ['V = \\pi \\times 3^2 \\times 12', '= 108\\pi'],
      ['pi times nine times twelve', 'one hundred and eight pi'],
      { x: 640, y: 790, size: 44 },
    );
    const m = s.math(['V = \\pi \\times 6^2 \\times 3', '= 108\\pi'], {
      x: 1280,
      y: 790,
      size: 44,
    });
    m.part(0).show(s.said('pi times thirty-six times three'));
    m.part(1).show(s.said('which is also one hundred and eight pi'));
    s.text('108π ≈ 339 ml each', { x: 960, y: 900, font: 'jost', size: 48, color: 'success' }).show(
      s.said('They hold exactly the same'),
    );
    s.text('radius × 2: circle × 4', { x: 960, y: 980, size: 34, color: 'muted' }).show(
      s.said('four times bigger'),
    );
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['V = πr²h: the area of the circle × the height', 'the volume of a cylinder'],
      ['radius = diameter ÷ 2; one unit for every length', 'Halve the diameter'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      const y = 260 + i * 120;
      s.dot(214, y, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 240, y, anchor: 'left', size: 40 }).show(at, 0.3);
    });
    const turn = s.said('Your challenge is');
    list.hide(turn - 0.4, 0.3);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 300, w: 1320, h: 200, radius: 28, color: 'line', stroke: 2 });
    s.text('A round cake tin: diameter 20 cm, height 8 cm.', {
      parent: card,
      x: 960,
      y: 270,
      size: 36,
    });
    s.text('Will it hold 2 litres of cake mix?', { parent: card, x: 960, y: 335, size: 36 });
    card.show(turn, 0.4);
    s.compassArc(1570, 240, 30, s.said('Pause the video'), 0.6);
    s.math('r = 10 \\text{ cm}', { x: 960, y: 480, size: 46 }).show(s.said('The radius is ten'));
    said2(
      s,
      ['V = \\pi \\times 10^2 \\times 8', '= 800\\pi'],
      ['pi times one hundred times eight', 'which is eight hundred pi'],
      { x: 960, y: 570, size: 46 },
    );
    s.math('\\approx 2513 \\text{ cm}^3 \\approx 2.5 \\text{ litres}', {
      x: 960,
      y: 660,
      size: 46,
    }).show(s.said('two thousand five hundred and thirteen'));
    const at = s.said('So yes, it fits');
    s.text('2 litres fit', { x: 960, y: 760, font: 'jost', size: 52, color: 'success' }).show(at);
    tick(s, 1110, 760, at);
  },
]);
