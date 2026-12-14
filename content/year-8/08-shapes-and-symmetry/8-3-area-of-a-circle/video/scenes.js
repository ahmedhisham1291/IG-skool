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

lessonVideo([
  // Scene 1: Hook
  (s) => {
    const tray = s.circle(960, 540, 250, { width: 4 }).show(0, 0.4);
    s.text('basbousa', { x: 960, y: 540, size: 40, color: 'muted' }).show(0, 0.4);
    const across = s.said('thirty-six centimetres across');
    s.line(710, 830, 1210, 830, { color: 'skyDeep', width: 3 }).draw(across, 0.6);
    s.text('36 cm', { x: 960, y: 870, size: 36, color: 'skyDeep' }).show(across + 0.3);
    const ribbon = s.said('a ribbon to go once round');
    s.circle(960, 540, 272, { color: 'brass', width: 6 }).draw(ribbon, 1.4);
    const paper = s.said('paper to cover the bottom');
    s.circle(960, 540, 246, { fill: 'tile', stroke: null, layer: 'under' }).show(paper, 0.6);
    tray.color(paper, 'ink');
    s.text('length', { x: 1330, y: 300, size: 40, color: 'brassDeep', font: 'jost' }).show(
      s.said('The ribbon is a length'),
    );
    s.text('area', { x: 960, y: 620, size: 44, color: 'skyDeep', font: 'jost' }).show(
      s.said('The paper is an area'),
    );
    s.text('The area of a circle', { x: 960, y: 140, size: 64, font: 'jost' }).show(
      s.said('the area of a circle'),
    );
  },

  // Scene 2: Circumference, a recap
  (s) => {
    s.circle(620, 540, 240, { width: 4 }).show(0, 0.4);
    s.dot(620, 540, { r: 9 }).show(0, 0.4);
    const rad = s.said('The radius goes');
    s.line(620, 540, 790, 370, { color: 'brassDeep', width: 5 }).draw(rad, 0.5);
    s.text('r', { x: 680, y: 420, size: 44, color: 'brassDeep', font: 'jost' }).show(rad + 0.4);
    const dia = s.said('The diameter goes');
    s.line(380, 540, 860, 540, { color: 'skyDeep', width: 5 }).show(dia, 0.2);
    s.text('d', { x: 470, y: 595, size: 44, color: 'skyDeep', font: 'jost' }).show(dia + 0.3);
    s.math('d = 2r', { x: 1320, y: 300, size: 60 }).show(s.said('two radii'));
    s.circle(620, 540, 256, { color: 'brass', width: 5 }).draw(s.said('The circumference is'), 1.2);
    s.math('C = \\pi d', { x: 1320, y: 420, size: 64 }).show(s.said('It is pi times'));
    s.math('C = 2\\pi r', { x: 1320, y: 520, size: 64 }).show(s.said('or two pi r'));
    s.math('\\pi \\approx 3.14', { x: 1320, y: 620, size: 52, color: 'muted' }).show(
      s.said('Pi is about'),
    );
    const tray = s.math(['C = \\pi \\times 36', '\\approx 113 \\text{ cm}'], {
      x: 1320,
      y: 750,
      size: 56,
      colors: [null, 'brassDeep'],
    });
    tray.part(0).show(s.said("For Salma's tray"));
    tray.part(1).show(s.said('one hundred and thirteen'));
  },

  // Scene 3: Slices make a rectangle
  (s) => {
    const R = 170;
    const eight = slices(s, 8, 960, 330, R, 560);
    eight.items.forEach((o) => o.item.show(0, 0.4));
    const lay = s.said('Lay them in a row');
    layOut(eight, 960, 330, lay);
    const more = s.said('Cut more slices');
    eight.items.forEach((o) => o.item.hide(more, 0.4));
    const many = slices(s, 24, 960, 330, R, 560);
    many.items.forEach((o) => o.item.show(more + 0.3, 0.4));
    layOut(many, 960, 330, s.said('Now it really is close'));
    const tall = s.said('so the height is r');
    const rx = many.right + 30;
    s.path(`M ${rx} 560 h 16 v ${many.height.toFixed(1)} h -16`, {
      color: 'skyDeep',
      width: 4,
    }).draw(tall - 0.6, 0.5);
    s.text('r', { x: rx + 60, y: 640, size: 52, color: 'skyDeep', font: 'jost' }).show(tall);
    const half = s.said('Half the curved edge');
    s.path(
      `M ${many.left.toFixed(1)} 770 v 14 H ${(many.right - (many.right - many.left) / 24).toFixed(1)} v -14`,
      { color: 'brass', width: 4 },
    ).draw(half, 0.6);
    const wid = s.math(['\\tfrac{1}{2} \\times 2\\pi r', '= \\pi r'], {
      x: 960,
      y: 840,
      size: 52,
      color: 'brassDeep',
    });
    wid.part(0).show(s.said('So the width is half'));
    wid.part(1).show(s.said('That is pi r'));
    const area = s.math(['A = \\pi r \\times r', '= \\pi r^2'], { x: 960, y: 960, size: 64 });
    area.part(0).show(s.said('width times height'));
    area.part(1).show(s.said('is pi r squared'));
  },

  // Scene 4: Using the formula
  (s) => {
    const law = s.math('A = \\pi r^2', { x: 960, y: 230, size: 88 }).show(0, 0.4);
    s.boxAround(law, { color: 'line', pad: 22, radius: 20 }).show(0, 0.4);
    const card = s.group();
    s.circle(620, 600, 170, { parent: card, width: 4, fill: 'tile' });
    s.line(620, 600, 790, 600, { parent: card, color: 'brassDeep', width: 4 });
    s.text('7 cm', { parent: card, x: 705, y: 650, size: 36, color: 'brassDeep' });
    card.show(s.said('A coaster has radius'), 0.4);
    const w = s.math(['7^2 = 49'], { x: 1250, y: 420, size: 60 });
    w.show(s.said('Seven squared'));
    const a = s.math(['A = 49\\pi \\text{ cm}^2'], { x: 1250, y: 540, size: 60 });
    a.show(s.said('So the area is forty-nine'));
    const ex = s
      .text('exact: in terms of π', { x: 1250, y: 620, size: 32, color: 'muted' })
      .show(s.said('That is the exact answer'));
    const dec = s
      .math('\\approx 153.9 \\text{ cm}^2', { x: 1250, y: 720, size: 60, color: 'brassDeep' })
      .show(s.said('fifty-three point nine'));
    const back = s.said('Back to the tray');
    for (const it of [card, w, a, ex, dec]) it.hide(back - 0.3, 0.3);
    s.math('d = 36, \\; r = 18', { x: 960, y: 450, size: 64 }).show(s.said('so the radius is'));
    s.math('18^2 = 324', { x: 960, y: 580, size: 64 }).show(s.said('Eighteen squared'));
    const fin = s.math(['A = 324\\pi', '\\approx 1018 \\text{ cm}^2'], {
      x: 960,
      y: 720,
      size: 64,
      colors: [null, 'brassDeep'],
    });
    fin.part(0).show(s.said('three hundred and twenty-four') + 0.8);
    fin.part(1).show(s.said('one thousand and eighteen'));
  },

  // Scene 5: Working backwards
  (s) => {
    s.math('A = \\pi r^2', { x: 960, y: 230, size: 72, color: 'muted' }).show(0, 0.4);
    s.math('200 = \\pi r^2', { x: 960, y: 360, size: 64 }).show(s.said('A circle has an area'));
    const d = s.math(['r^2 = 200 \\div \\pi', '\\approx 63.7'], { x: 960, y: 480, size: 64 });
    d.part(0).show(s.said('Divide by pi'));
    d.part(1).show(s.said('about sixty-three point seven'));
    const r = s.math(['r = \\sqrt{63.66\\ldots}', '\\approx 7.98 \\text{ cm}'], {
      x: 960,
      y: 610,
      size: 64,
      colors: [null, 'brassDeep'],
    });
    r.part(0).show(s.said('Then take the square root'));
    r.part(1).show(s.said('The radius is about'));
    s.math('\\pi \\times 7.98^2 \\approx 200 \\;\\checkmark', {
      x: 960,
      y: 730,
      size: 52,
      color: 'success',
    }).show(s.said('Check it'));
    const c = s.said('From a circumference');
    const box = s.math('r = C \\div 2\\pi', { x: 960, y: 880, size: 60 }).show(c);
    s.boxAround(box, { color: 'line', pad: 18, radius: 20 }).show(c);
  },

  // Scene 6: Semicircles and quarter circles
  (s) => {
    const semi = s.group();
    s.path('M 360 640 A 240 240 0 0 1 840 640 Z', { parent: semi, fill: 'tile', width: 3 });
    s.text('diameter 12 cm', { parent: semi, x: 600, y: 700, size: 36, color: 'muted' });
    semi.show(0, 0.4);
    s.math('A = \\tfrac{1}{2}\\pi r^2', { x: 1340, y: 260, size: 60 }).show(
      s.said('Its area is half'),
    );
    const a = s.math(['r = 6,\\; \\tfrac{1}{2} \\times 36\\pi', '= 18\\pi'], {
      x: 1340,
      y: 380,
      size: 56,
      colors: [null, 'brassDeep'],
    });
    a.part(0).show(s.said('The radius is six'));
    a.part(1).show(s.said('That is eighteen pi'));
    const arc = s.said('The curved arc is half');
    s.path('M 360 640 A 240 240 0 0 1 840 640', {
      parent: semi,
      color: 'brassDeep',
      width: 8,
    }).draw(arc, 1);
    s.math('\\text{arc} = 6\\pi', { x: 1340, y: 500, size: 56, color: 'brassDeep' }).show(
      arc + 0.6,
    );
    const edge = s.said('The straight edge is part');
    s.line(360, 640, 840, 640, { parent: semi, color: 'skyDeep', width: 8 }).draw(edge, 0.6);
    const p = s.math(['P = 6\\pi + 12', '\\approx 30.8 \\text{ cm}'], {
      x: 1340,
      y: 620,
      size: 56,
      colors: [null, 'skyDeep'],
    });
    p.part(0).show(s.said('The perimeter is six pi'));
    p.part(1).show(s.said('about thirty point eight'));
    const q = s.said('A quarter circle');
    s.path('M 980 960 L 980 820 A 140 140 0 0 1 1120 960 Z', { fill: 'tile', width: 3 }).show(q);
    s.text('area ¼πr², perimeter: arc + 2r', {
      x: 1170,
      y: 900,
      size: 34,
      anchor: 'left',
    }).show(q + 0.4);
  },

  // Scene 7: Shapes made of parts, and a common mistake
  (s) => {
    const win = s.group();
    s.path('M 572 480 A 128 128 0 0 1 828 480 L 828 800 L 572 800 Z', {
      parent: win,
      fill: 'tile',
      width: 4,
    });
    s.line(572, 480, 828, 480, { parent: win, color: 'muted', width: 2, dash: '10 8' });
    s.text('80 cm', { parent: win, x: 700, y: 840, size: 34 });
    s.text('100 cm', { parent: win, x: 900, y: 640, size: 34 });
    win.show(0, 0.4);
    const rect = s
      .math('80 \\times 100 = 8000', { x: 1350, y: 360, size: 52 })
      .show(s.said('The rectangle is eighty'));
    const r40 = s.said('The semicircle has radius');
    const rl = s.line(700, 480, 828, 480, { color: 'brassDeep', width: 5 }).draw(r40, 0.4);
    const rt = s.text('40', { x: 764, y: 440, size: 32, color: 'brassDeep' }).show(r40 + 0.3);
    const semi = s
      .math('\\tfrac{1}{2} \\times \\pi \\times 40^2 = 800\\pi', { x: 1350, y: 480, size: 52 })
      .show(s.said('Half of pi times forty'));
    const tot = s.math(['8000 + 800\\pi', '\\approx 10\\,513 \\text{ cm}^2'], {
      x: 1350,
      y: 610,
      size: 52,
      colors: [null, 'brassDeep'],
    });
    tot.part(0).show(s.said('Add the parts'));
    tot.part(1).show(s.said('ten thousand'));
    const watch = s.said('Watch out for one mistake');
    for (const it of [win, rect, rl, rt, semi, tot]) it.hide(watch - 0.3, 0.3);
    const k = s.group();
    s.box({ parent: k, x: 960, y: 400, w: 1000, h: 260, radius: 20, color: 'line', stroke: 2 });
    s.text("Karim's working, diameter 10 cm", {
      parent: k,
      x: 500,
      y: 310,
      anchor: 'left',
      size: 30,
      color: 'muted',
    });
    const kw = s.math('A = \\pi \\times 10^2 = 100\\pi', { parent: k, x: 960, y: 420, size: 72 });
    k.show(watch, 0.3);
    const gets = s.said('He gets one hundred pi');
    const kb = s.bounds(kw);
    s.cross({ cx: kb.x2 + 60, cy: kb.cy, w: 36, h: 36 }, gets, { parent: k, r: 18, width: 4 });
    s.math('r = 5, \\; A = \\pi \\times 5^2 = 25\\pi', {
      x: 960,
      y: 680,
      size: 64,
      color: 'success',
    }).wipe(s.said('But the radius is five'), 0.8);
    s.text('100π is 4 times 25π', { x: 960, y: 820, size: 40, color: 'danger' }).show(
      s.said('four times too big'),
    );
  },

  // Scene 8: Summary and your turn
  (s) => {
    const list = s.group();
    const rows = [
      ['Circumference: $C = \\pi d = 2\\pi r$', 'The circumference is'],
      ['Area: $A = \\pi r^2$', 'The area is pi'],
      ['Halve the diameter first', 'Halve the diameter'],
      ['Backwards: $r = \\sqrt{A \\div \\pi}$', 'To work backwards'],
      ['Perimeter: arc + straight edges', 'A perimeter includes'],
    ];
    s.text('Summary', { parent: list, x: 960, y: 230, size: 56, font: 'jost' }).show(0, 0.4);
    rows.forEach(([t, words], i) => {
      const y = 340 + i * 105;
      const at = s.said(words);
      s.text(t, { parent: list, x: 560, y, anchor: 'left', size: 44 }).show(at);
      s.line(560, y + 50, 1360, y + 50, {
        parent: list,
        color: 'line',
        width: 2,
        layer: 'under',
      }).draw(at, 0.5);
    });
    const turn = s.said('Now your turn');
    list.hide(turn - 0.3, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 460, w: 1240, h: 260, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: the area of a circle', {
      parent: card,
      x: 960,
      y: 410,
      font: 'jost',
      size: 56,
    });
    s.text('with diameter 20 cm, in terms of π', { parent: card, x: 960, y: 500, size: 48 });
    card.show(turn, 0.3);
    const pauseAt = s.said('Pause the video');
    const pause = s.group();
    s.line(948, 714, 948, 746, { parent: pause, color: 'muted', width: 5 });
    s.line(972, 714, 972, 746, { parent: pause, color: 'muted', width: 5 });
    pause.show(pauseAt, 0.3);
    s.compassArc(960, 730, 40, pauseAt, 0.6);
  },
]);
