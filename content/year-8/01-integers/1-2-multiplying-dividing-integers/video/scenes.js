/* Scenes for "Multiplying and dividing integers" (Year 8, lesson 1.2). One function per scene of
 * script.md; cue times are the script's seconds. Rendered by tooling/lesson-video. */
/* global lessonVideo */

// The number line of the script: x = 160 to 1760 at y = 620, from -15 to 15.
const Y = 620;
const xOf = (v) => 960 + (v * 1600) / 30;
const fmt = (v) => (v < 0 ? '−' + -v : String(v));

function numberLine(s, t, drawOn) {
  const nl = s.numberLine({
    x1: 160,
    x2: 1760,
    y: Y,
    min: -15,
    max: 15,
    step: 5,
    minor: 1,
    labelColor: 'muted',
    labelSize: 28,
  });
  if (drawOn) {
    nl.axis.draw(t, 0.8, 'out');
    [...nl.ticks, ...nl.labels].forEach((i) => i.show(t + 0.4, 0.4));
  }
  return nl;
}

// Jumps of `size` from 0, `n` of them, above (up) or below the line, solid or dashed.
function jumps(s, n, size, o) {
  const items = [];
  for (let i = 0; i < n; i++) {
    const a = xOf(i * size);
    const b = xOf((i + 1) * size);
    const h = o.up ? -240 : 240;
    const d = `M ${a} ${Y - (o.up ? 10 : -10)} Q ${(a + b) / 2} ${Y + h} ${b} ${Y - (o.up ? 10 : -10)}`;
    const it = o.dashed
      ? s.path(d, { color: 'line', width: 4, dash: '10 10', parent: o.parent })
      : s.arrow(d, { color: 'skyDeep', width: 4, head: 14, parent: o.parent });
    if (o.dashed) it.show(o.t, 0.26);
    else it.draw(o.t + i * 0.6, 0.6, 'linear');
    items.push(it);
    if (o.labels) {
      s.text(fmt((i + 1) * size), {
        parent: o.parent,
        x: b,
        y: o.up ? Y - 170 : Y + 170,
        font: 'jost',
        size: 36,
        color: 'skyDeep',
      }).pop(o.t + i * 0.6 + 0.6);
    }
  }
  return items;
}

// A curved "turn around" arrow at 0, above the line.
const turnIcon = (s) =>
  s.arrow(`M ${960 - 18} 470 A 24 24 0 1 1 ${960 + 6} 494`, {
    color: 'brass',
    width: 3,
    head: 10,
    ox: 966,
    oy: 470,
  });

lessonVideo([
  // Scene 1: Hook
  (s) => {
    const title = s.group();
    s.text('Multiplying and dividing integers', {
      parent: title,
      x: 960,
      y: 480,
      font: 'jost',
      size: 72,
    });
    s.text('Year 8, Integers', { parent: title, x: 960, y: 560, size: 32, color: 'muted' });
    title.show(0, 0.3).hide(3, 0.4);
    const all = s.group();
    s.math(['3', '\\times', '(-4)', '=', '-12'], {
      parent: all,
      x: 960,
      y: 380,
      size: 96,
      colors: [null, null, null, null, 'danger'],
    }).write(3.5, 0.4);
    const q = s
      .math(['(-3)', '\\times', '(-4)', '=', '?'], { parent: all, x: 960, y: 560, size: 96 })
      .write(8, 0.4);
    const qm = q.part(4);
    qm.color(10, 'brassDeep', 0.2).pulse(10.2).hide(14, 0.2);
    const qb = s.bounds(qm);
    s.math('12', {
      parent: all,
      x: qb.x,
      y: qb.cy,
      size: 96,
      anchor: 'left',
      color: 'success',
    }).show(14.2);
    s.text('why?', {
      parent: all,
      x: 1450,
      y: 560,
      font: 'jost',
      size: 64,
      color: 'muted',
      anchor: 'left',
    }).show(15.5);
    all.hide(19, 0.5);
  },

  // Scene 2: Multiplying is repeated jumping
  (s) => {
    numberLine(s, 0, true);
    const zero = s.dot(xOf(0), Y, { r: 10 }).pop(0.4);
    const c1 = s.math(['3 \\times 4', '=', '12'], {
      x: 160,
      y: 200,
      size: 64,
      anchor: 'left',
      colors: [null, null, 'success'],
    });
    c1.part(0).show(3);
    jumps(s, 3, 4, { up: true, t: 4.5, labels: true });
    const d12 = s.dot(xOf(12), Y, { r: 12, color: 'brass' }).pop(9);
    d12.color(17, 'ink', 0.3, 'fill');
    c1.part(1).show(9.2);
    c1.part(2).show(9.4);
    const c2 = s.math(['3 \\times (-4)', '=', '-12'], {
      x: 160,
      y: 900,
      size: 64,
      anchor: 'left',
      colors: [null, null, 'danger'],
    });
    c2.part(0).show(12);
    jumps(s, 3, -4, { up: false, t: 12.5, labels: true });
    s.dot(xOf(-12), Y, { r: 12, color: 'brass' }).pop(17);
    c2.part(1).show(17.2);
    c2.part(2).show(17.4);
    zero.fade(17, 1);
    s.text('positive × negative = negative', { x: 960, y: 1000, size: 36 }).show(20);
  },

  // Scene 3: A negative multiplier turns you around
  (s) => {
    numberLine(s, 0, false);
    s.dot(xOf(0), Y, { r: 10 });
    turnIcon(s).show(5, 0.2).rotate(5, 180, 0.6).rotate(17, 360, 0.6);
    const first = s.group();
    const c1 = s.math(['(-3) \\times 4', '=', '-12'], {
      parent: first,
      x: 160,
      y: 200,
      size: 64,
      anchor: 'left',
      colors: [null, null, 'danger'],
    });
    c1.part(0).show(1);
    jumps(s, 3, 4, { up: true, dashed: true, t: 1, parent: first });
    jumps(s, 3, -4, { up: true, t: 6, parent: first });
    s.dot(xOf(-12), Y, { parent: first, r: 12, color: 'brass' }).pop(7.8);
    c1.part(1).show(8);
    c1.part(2).show(8.2);
    first.hide(13, 0.4);
    const c2 = s.math(['(-3) \\times (-4)', '=', '12'], {
      x: 160,
      y: 200,
      size: 64,
      anchor: 'left',
      colors: [null, null, 'success'],
    });
    c2.part(0).show(13.4);
    jumps(s, 3, -4, { up: true, dashed: true, t: 13.4 });
    jumps(s, 3, 4, { up: true, t: 18 });
    s.dot(xOf(12), Y, { r: 12, color: 'brass' }).pop(19.8);
    c2.part(1).show(20);
    c2.part(2).show(20.2);
  },

  // Scene 4: The pattern proves it
  (s) => {
    const nl = numberLine(s, 0, false);
    nl.group.hide(0, 0.4);
    const rowY = (i) => 300 + i * 72;
    const head = s.group();
    s.text('Calculation', { parent: head, x: 810, y: 228, size: 32, color: 'muted' });
    s.text('Answer', { parent: head, x: 1210, y: 228, size: 32, color: 'muted' });
    s.line(560, 264, 1360, 264, { parent: head, color: 'line', width: 2, layer: 'under' });
    s.line(1060, 196, 1060, rowY(5) + 36, {
      parent: head,
      color: 'line',
      width: 2,
      layer: 'under',
    });
    head.show(0.4);
    const rows = [
      ['3 \\times (-2)', '-6', 2],
      ['2 \\times (-2)', '-4', 4.5],
      ['1 \\times (-2)', '-2', 7],
      ['0 \\times (-2)', '0', 9.5],
      ['(-1) \\times (-2)', '?', 17],
      ['(-2) \\times (-2)', '?', 17.3],
    ];
    rows.forEach(([calc, ans, t], i) => {
      s.math(calc, { x: 810, y: rowY(i), size: 48 }).show(t);
      const a = s
        .math(ans, { x: 1210, y: rowY(i), size: 48, color: ans.startsWith('-') ? 'danger' : 'ink' })
        .show(t + 0.3);
      if (ans === '?') {
        a.hide(19 + (i - 4) * 0.4, 0.2);
        s.math(i === 4 ? '2' : '4', { x: 1210, y: rowY(i), size: 48, color: 'success' }).show(
          19.2 + (i - 4) * 0.4,
        );
      }
      s.line(560, rowY(i) + 36, 1360, rowY(i) + 36, {
        color: 'line',
        width: 2,
        layer: 'under',
      }).show(t);
    });
    s.rect(560, rowY(4) - 36, 800, 144, { color: 'brass', width: 2, radius: 14 }).show(
      17,
      0.3,
      0.6,
    );
    for (let i = 0; i < 5; i++) {
      const t = i < 3 ? 13 + i * 0.4 : 19.4 + (i - 3) * 0.4;
      s.text('+2', { x: 1420, y: rowY(i) + 36, size: 28, color: 'muted' }).show(t);
    }
    s.arrow(`M 1480 ${rowY(0)} L 1480 ${rowY(3)}`, { width: 1.5, head: 10, color: 'muted' }).draw(
      13,
      1.2,
    );
    s.arrow(`M 1480 ${rowY(3) + 8} L 1480 ${rowY(5)}`, {
      width: 1.5,
      head: 10,
      color: 'muted',
    }).draw(19.4, 0.8);
    s.text('negative × negative = positive', { x: 960, y: 800, size: 36 }).show(24);
  },

  // Scene 5: The sign rules, division and many factors
  (s) => {
    const left = s.group();
    s.text('×', { parent: left, x: 260, y: 300, size: 32, color: 'muted' });
    s.text('positive', { parent: left, x: 440, y: 300, size: 28, color: 'muted' });
    s.text('negative', { parent: left, x: 680, y: 300, size: 28, color: 'muted' });
    s.text('positive', { parent: left, x: 310, y: 440, size: 28, color: 'muted', anchor: 'right' });
    s.text('negative', { parent: left, x: 310, y: 640, size: 28, color: 'muted', anchor: 'right' });
    left.show(0.3);
    [
      [440, 440, 'positive', 'success', 'successSoft'],
      [680, 440, 'negative', 'danger', 'dangerSoft'],
      [440, 640, 'negative', 'danger', 'dangerSoft'],
      [680, 640, 'positive', 'success', 'successSoft'],
    ].forEach(([x, y, w, c, f], i) => {
      const cell = s.box({
        parent: left,
        x,
        y,
        w: 228,
        h: 188,
        radius: 14,
        stroke: 0,
        fill: f,
        textColor: c,
        label: w,
        math: false,
        size: 36,
      });
      cell.el.style.fontFamily = 'Inter, sans-serif';
      cell.show(1 + i * 0.8);
    });
    s.text('Same signs: positive', {
      parent: left,
      x: 500,
      y: 800,
      size: 32,
      color: 'success',
    }).show(6);
    s.text('Different signs: negative', {
      parent: left,
      x: 500,
      y: 850,
      size: 32,
      color: 'danger',
    }).show(6.6);
    s.math('(-4) \\times (-3) = 12', { parent: left, x: 1380, y: 420, size: 64 }).wipe(10, 0.8);
    s.arrow('M 1600 460 C 1700 480 1700 560 1600 580', {
      parent: left,
      color: 'muted',
      width: 2,
      head: 12,
    }).draw(12.5, 0.6);
    s.math('12 \\div (-3) = -4', { parent: left, x: 1380, y: 620, size: 64 }).show(13.4);
    left.hide(18, 0.4);
    const vals = ['-2', '3', '-1', '-5'];
    const xs = vals.map((_, i) => 960 + (i - 1.5) * 240);
    const sign = ['negative', 'negative', 'positive', 'negative'];
    vals.forEach((v, i) => {
      const neg = v.startsWith('-');
      const tile = s
        .box({
          x: xs[i],
          y: 400,
          w: 160,
          h: 120,
          radius: 20,
          color: neg ? 'ink' : 'line',
          textColor: 'ink',
          label: v,
          size: 64,
        })
        .show(18.4 + i * 0.15);
      if (i) s.math('\\times', { x: xs[i] - 120, y: 400, size: 56 }).show(18.4 + i * 0.15);
      const t = 21 + i * 1.4;
      if (neg)
        tile.color(t, 'brass', 0.1, 'border-color').color(t + 0.3, 'ink', 0.1, 'border-color');
      const pos = sign[i] === 'positive';
      const pill = s.box({
        x: xs[i],
        y: 520,
        w: 150,
        h: 48,
        radius: 24,
        stroke: 0,
        fill: pos ? 'successSoft' : 'dangerSoft',
        textColor: pos ? 'success' : 'danger',
        label: sign[i],
        math: false,
        size: 28,
      });
      pill.el.style.fontFamily = 'Inter, sans-serif';
      pill.show(t);
    });
    s.text('3 negative factors: odd', { x: 960, y: 620, size: 36 }).show(27);
    s.math('(-2) \\times 3 \\times (-1) \\times (-5) = \\danger{-30}', {
      x: 960,
      y: 720,
      size: 64,
    }).show(28.5);
  },

  // Scene 6: Worked examples
  (s) => {
    const ex = (title, t, end) => {
      const g = s.group();
      s.text(title, { parent: g, x: 160, y: 140, anchor: 'left', font: 'jost', size: 48 });
      g.show(t);
      if (end) g.hide(end, 0.4);
      return g;
    };
    const e1 = ex('Example 1', 0, 11);
    s.math('-56 \\div 7', { parent: e1, x: 960, y: 300, size: 80 }).show(0.5);
    s.math('56 \\div 7 = 8', { parent: e1, x: 960, y: 430, size: 56 }).show(3);
    s.text('different signs → negative', { parent: e1, x: 960, y: 530, size: 36 }).show(5.5);
    const a1 = s.math('= -8', { parent: e1, x: 960, y: 650, size: 64, color: 'danger' }).show(8);
    s.boxAround(a1, { parent: e1, pad: 14 }).draw(8.4, 0.5);

    const e2 = ex('Example 2', 11.4, 24);
    const q = s
      .math(['\\square', '\\times (-6) = 42'], { parent: e2, x: 960, y: 300, size: 80 })
      .show(11.8);
    q.part(0).color(13, 'brassDeep', 0.3);
    s.math('\\square = 42 \\div (-6) = -7', { parent: e2, x: 960, y: 450, size: 56 }).show(16);
    const chk = s
      .text('check: $(-7) \\times (-6) = 42$', { parent: e2, x: 960, y: 580, size: 40 })
      .show(19.5);
    tick(s, s.bounds(chk).x2 + 36, 580, 20.5, e2);

    const e3 = ex('Example 3', 24.4, 36);
    const m = s
      .math(['-3 +', '4 \\times (-5)'], { parent: e3, x: 960, y: 300, size: 80 })
      .show(24.8);
    const mb = s.bounds(m.part(1));
    s.line(mb.x, mb.y2 + 6, mb.x2, mb.y2 + 6, { parent: e3, color: 'skyDeep', width: 3 })
      .draw(27, 0.4)
      .hide(30, 0.2);
    m.part(1).hide(30, 0.3).move(30, { scale: 0.6 }, 0.3);
    s.math('(-20)', { parent: e3, x: mb.x, y: mb.cy, size: 80, anchor: 'left' }).show(30.2, 0.3);
    s.math('-3 + (-20) = \\danger{-23}', { parent: e3, x: 960, y: 450, size: 64 }).show(32);

    ex('Estimate', 36.4);
    s.math('(-49) \\times 21 \\brassDeep{\\approx} (-50) \\times 20 = -1000', {
      x: 960,
      y: 400,
      size: 72,
    }).show(37);
  },

  // Scene 7: A common mistake, and where integers live
  (s) => {
    const a = s.group();
    s.box({ parent: a, x: 600, y: 300, w: 800, h: 130, radius: 28, color: 'line', stroke: 2 });
    s.path('M 300 362 L 270 410 L 350 364', {
      parent: a,
      color: 'line',
      width: 2,
      fill: 'surface',
      layer: 'over',
    });
    s.text('$(-2) \\times (-3) \\times (-4)$ is positive', { parent: a, x: 600, y: 300, size: 40 });
    a.show(0);
    s.cross({ cx: 1080, cy: 300, w: 40, h: 40 }, 5, { r: 24, parent: a });
    s.text('3 negative factors: odd → negative', {
      parent: a,
      x: 200,
      y: 480,
      anchor: 'left',
      size: 36,
    }).show(7);
    s.math('(-2) \\times (-3) \\times (-4) = \\danger{-24}', {
      parent: a,
      x: 200,
      y: 590,
      anchor: 'left',
      size: 64,
    }).show(10);
    a.hide(15, 0.4);
    const top = s.math('(-9) \\div 12 = -\\dfrac{3}{4}', { x: 960, y: 260, size: 72 }).show(15.4);
    const tb = s.bounds(top);
    const nest = [
      [960, 740, 420, 140, 'brass', 'Natural numbers', 20],
      [960, 715, 840, 300, 'skyDeep', 'Integers', 21.5],
      [960, 700, 1260, 420, 'ink', 'Rational numbers', 23],
    ];
    nest.forEach(([cx, cy, w, h, c, label, t], i) => {
      s.rect(cx - w / 2, cy - h / 2, w, h, { color: c, width: 3, radius: 20 }).draw(t, 0.8);
      const lc = c === 'brass' ? 'brassDeep' : c;
      s.text(label, {
        x: i === 0 ? 960 : cx - w / 2 + 24,
        y: cy - h / 2 + (i === 0 ? 32 : 30),
        anchor: i === 0 ? 'center' : 'left',
        size: 28,
        color: lc,
      }).show(t + 0.4);
    });
    s.text('1     2     3', { x: 960, y: 770, font: 'jost', size: 40 }).show(20.6);
    s.text('−1', { x: 640, y: 770, font: 'jost', size: 40 }).show(22.1);
    s.text('−5', { x: 1280, y: 770, font: 'jost', size: 40 }).show(22.3);
    s.math('-\\tfrac{3}{4}', { x: 440, y: 770, size: 48 }).enter(
      24,
      { dx: tb.x2 - 60 - 440, dy: 260 - 770 },
      0.9,
    );
    s.text('2.5', { x: 1480, y: 770, font: 'jost', size: 40 }).show(24.4);
  },

  // Scene 8: Recap and your turn
  (s) => {
    const r = s.group();
    s.text('Recap', { parent: r, x: 160, y: 140, anchor: 'left', font: 'jost', size: 56 });
    r.show(0);
    [
      ['Negative multiplier: turn around', 2],
      ['Same signs +, different signs −', 7],
      ['Count the negatives: even +, odd −', 12],
    ].forEach(([t, at], i) => {
      s.dot(214, 280 + i * 100, { parent: r, color: 'brass', r: 7 }).show(at);
      s.text(t, { parent: r, x: 240, y: 280 + i * 100, anchor: 'left', size: 40 }).show(at);
    });
    r.hide(18, 0.4);
    s.text('Your turn', { x: 960, y: 400, font: 'jost', size: 48, color: 'muted' }).show(18.4);
    s.math('(-3) \\times 2 \\times (-1) \\times (-2) \\times (-1) = {?}', {
      x: 960,
      y: 540,
      size: 80,
    }).show(18.8);
    const pause = s.group();
    s.line(950, 690, 950, 726, { parent: pause, color: 'muted', width: 5 });
    s.line(970, 690, 970, 726, { parent: pause, color: 'muted', width: 5 });
    pause.show(19.4);
    s.compassArc(960, 708, 40, 20, 0.6);
  },
]);

function tick(s, x, y, t, parent) {
  return s
    .path(`M ${x - 14} ${y} L ${x - 4} ${y + 11} L ${x + 16} ${y - 13}`, {
      color: 'success',
      width: 4,
      parent,
    })
    .draw(t, 0.3);
}
