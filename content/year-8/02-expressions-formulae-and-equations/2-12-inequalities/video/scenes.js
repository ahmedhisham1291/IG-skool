/* Scenes for "Inequalities" (Year 8, lesson 2.12). One function per scene of script.md; cue
 * times are the script's seconds, and a step that goes with words takes its time from them
 * (s.said), so it appears when the voice says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */

// A circle above a number line: open (white inside) or closed (filled).
const ring = (s, x, y, closed, o = {}) =>
  s.circle(x, y, 18, {
    color: 'skyDeep',
    fill: closed ? 'skyDeep' : 'surface',
    width: 6,
    ...o,
  });

// The ray from a circle to the end of the line, with its arrow head.
const ray = (s, x, y, toX, o = {}) =>
  s.arrow(`M ${x + (toX > x ? 22 : -22)} ${y} L ${toX} ${y}`, {
    color: 'skyDeep',
    width: 7,
    head: 20,
    ...o,
  });

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Inequalities', { x: 960, y: 110, font: 'jost', size: 64 }).show(0);
    const base = 760;
    const people = [
      ['Salma', 128, 720, 'is one hundred and twenty-eight'],
      ['Adam', 130, 960, 'Adam is exactly'],
      ['Farida', 141, 1200, 'Farida is one hundred'],
    ];
    const all = s.group();
    s.line(600, base, 1320, base, { parent: all, width: 3 }).show(0);
    const sign = s.said('riders must be at least');
    // Bars to scale from the ground: 3.4 px for each centimetre.
    const top = (h) => base - h * 3.4;
    s.dashed(600, top(130), 1320, top(130), sign, 0.6, { parent: all, color: 'brass', width: 4 });
    s.text('at least 130 cm', {
      parent: all,
      x: 1340,
      y: top(130),
      anchor: 'left',
      size: 36,
      color: 'brassDeep',
    }).show(sign + 0.4);
    const ride = s.said('Adam and Farida can');
    people.forEach(([name, h, x, words], i) => {
      const at = s.said(words);
      s.rect(x - 50, top(h), 100, base - top(h), {
        parent: all,
        radius: 12,
        color: 'ink',
        fill: 'tile',
        width: 3,
      }).show(at, 0.4);
      s.text(`${name}, ${h} cm`, { parent: all, x, y: base + 40, size: 30 }).show(at);
      if (i === 0) {
        s.text('no', { parent: all, x, y: base + 90, size: 34, color: 'danger' }).show(
          s.said('but Salma cannot'),
        );
      } else {
        s.text('yes', { parent: all, x, y: base + 90, size: 34, color: 'success' }).show(ride);
      }
    });
    const range = s.said('It is a whole range');
    all.hide(range - 0.5, 0.4);
    const nl = s.numberLine({ x1: 600, x2: 1320, y: 560, min: 110, max: 150, step: 10 });
    nl.group.show(range, 0.4);
    ring(s, nl.xOf(130), 480, true).show(range + 0.6);
    ray(s, nl.xOf(130), 480, 1420).draw(range + 0.9, 0.6);
    s.text('heights of 130 cm and more', { x: 960, y: 720, size: 40, color: 'muted' }).show(
      range + 1.2,
    );
    s.text('write, draw, solve', {
      x: 960,
      y: 840,
      size: 56,
      font: 'jost',
    }).show(s.said('Today we learn'));
  },

  // Scene 2: The four signs
  (s) => {
    s.text('The four signs', { x: 960, y: 140, font: 'jost', size: 56 }).show(0);
    const rows = [
      ['<', 'less than', 'x < 4', 'x is less than four'],
      ['>', 'greater than', 'x > 4', 'x is greater than four'],
      ['\\le', 'less than or equal to', 'x \\le 4', 'x is less than or equal to'],
      ['\\ge', 'greater than or equal to', 'x \\ge 4', 'x is greater than or equal to four'],
    ];
    const open = s.said('The open side of each sign');
    const hint = s.math('5 > 2', { x: 960, y: 520, size: 120 }).show(open);
    const faces = s
      .text('open side faces the bigger number', {
        x: 960,
        y: 640,
        size: 40,
        color: 'muted',
      })
      .show(open + 0.6);
    const first = s.said('x is less than four');
    hint.hide(first - 0.4, 0.3);
    faces.hide(first - 0.4, 0.3);
    rows.forEach(([sign, words, ex, said], i) => {
      const y = 270 + i * 130;
      const at = s.said(said);
      s.math(sign, { x: 600, y, size: 88 }).show(at);
      s.text(words, { x: 690, y, anchor: 'left', size: 40 }).show(at);
      s.math(ex, { x: 1300, y, size: 64, color: 'skyDeep' }).show(at + 0.3);
      if (i) s.line(560, y - 65, 1540, y - 65, { color: 'line', width: 2 }).show(at);
    });
    s.text('at most 4', { x: 1400, y: 530, size: 30, color: 'muted', anchor: 'left' }).show(
      s.said('We say x is at most four'),
    );
    s.text('at least 4', { x: 1400, y: 660, size: 30, color: 'muted', anchor: 'left' }).show(
      s.said('We say x is at least four'),
    );
    const slide = s.said('So the slide rule is');
    const rule = s.math('h \\ge 130', { x: 960, y: 820, size: 80 }).show(slide + 0.6);
    s.boxAround(rule, { color: 'brass', pad: 20, radius: 20 }).draw(slide + 1, 0.6);
  },

  // Scene 3: Number lines
  (s) => {
    const a = s.numberLine({ x1: 600, x2: 1360, y: 400, min: -4, max: 5 });
    const b = s.numberLine({ x1: 600, x2: 1360, y: 720, min: -4, max: 5 });
    a.group.show(0, 0.4);
    const one = s.said('Take x is greater than negative one');
    s.math('x > -1', { x: 600, y: 250, size: 64, anchor: 'left' }).show(one);
    const circle = s.said('Draw an open circle');
    ring(s, a.xOf(-1), 330, false).show(circle);
    s.text('open: not included', {
      x: 1360,
      y: 250,
      size: 36,
      color: 'muted',
      anchor: 'right',
    }).show(s.said('Open means negative one'));
    ray(s, a.xOf(-1), 330, 1420).draw(s.said('Then draw an arrow'), 0.8);
    const three = s.said('Now take x is less than');
    b.group.show(three, 0.4);
    s.math('x \\le 3', { x: 600, y: 570, size: 64, anchor: 'left' }).show(three);
    const closed = s.said('This time the circle is closed');
    ring(s, b.xOf(3), 650, true).show(closed);
    s.text('closed: included', { x: 1360, y: 570, size: 36, color: 'muted', anchor: 'right' }).show(
      s.said('because three is included'),
    );
    ray(s, b.xOf(3), 650, 540).draw(s.said('And the arrow points'), 0.8);
  },

  // Scene 4: Integers and solving
  (s) => {
    const partA = s.group();
    s.math('-2 < n \\le 3', { parent: partA, x: 960, y: 230, size: 72 }).show(0);
    const nl = s.numberLine({ parent: partA, x1: 600, x2: 1360, y: 480, min: -4, max: 5 });
    const notIn = s.said('Negative two is not included');
    ring(s, nl.xOf(-2), 410, false, { parent: partA }).show(notIn);
    const isIn = s.said('Three is included');
    ring(s, nl.xOf(3), 410, true, { parent: partA }).show(isIn);
    s.line(nl.xOf(-2) + 22, 410, nl.xOf(3) - 22, 410, {
      parent: partA,
      color: 'skyDeep',
      width: 7,
    }).draw(isIn + 0.4, 0.5);
    const list = s.said('The integers are');
    [-1, 0, 1, 2, 3].forEach((v, i) =>
      s.dot(nl.xOf(v), 480, { parent: partA, r: 13, color: 'brassDeep' }).pop(list + 0.4 + i * 0.5),
    );
    s.math('-1, \\ 0, \\ 1, \\ 2, \\ 3', { parent: partA, x: 960, y: 650, size: 64 }).show(
      list + 0.4,
    );
    s.text('five integers', { parent: partA, x: 960, y: 750, size: 44, color: 'brassDeep' }).show(
      s.said('Five integers'),
    );
    const solve = s.said("Now let's solve one.");
    partA.hide(solve - 0.4, 0.4);
    const lines = [
      ['3x + 5 < 26', null, 'Three x plus five'],
      ['3x < 21', 'subtract 5 from both sides', 'Three x is less than twenty-one'],
      ['x < 7', 'divide both sides by 3', 'x is less than seven'],
    ];
    lines.forEach(([m, why, said], i) => {
      const y = 300 + i * 170;
      const at = s.said(said);
      s.math(m, { x: 900, y, size: 80, anchor: 'right', color: i === 2 ? 'success' : 'ink' }).show(
        at,
      );
      if (why) s.text(why, { x: 980, y, size: 38, color: 'muted', anchor: 'left' }).show(at);
    });
    s.text('a range, not one number', { x: 960, y: 820, size: 40, color: 'skyDeep' }).show(
      s.said('The answer is still a range'),
    );
  },

  // Scene 5: Two-sided inequalities
  (s) => {
    const rows = [
      ['-5 <', '3x + 1', '\\le 10', 'Here is a two-sided'],
      ['-6 <', '3x', '\\le 9', 'Negative six is less than'],
      ['-2 <', 'x', '\\le 3', 'Negative two is less than x'],
    ];
    const notes = [null, 'Subtract one from every part', 'Divide every part by three'];
    const labels = [null, 'subtract 1 from all three parts', 'divide all three parts by 3'];
    rows.forEach(([l, m, r, said], i) => {
      const y = 220 + i * 170;
      const at = i === 0 ? 0 : s.said(said);
      const c = i === 2 ? 'success' : 'ink';
      s.math(l, { x: 640, y, size: 72, color: c }).show(at);
      s.math(m, { x: 860, y, size: 72, color: c }).show(at);
      s.math(r, { x: 1080, y, size: 72, color: c }).show(at);
      if (i) {
        const t = s.said(notes[i]);
        [640, 860, 1080].forEach((x) =>
          s
            .arrow(`M ${x} ${y - 125} L ${x} ${y - 55}`, { color: 'skyDeep', width: 3, head: 12 })
            .draw(t, 0.4),
        );
        s.text(labels[i], { x: 1180, y: y - 85, size: 32, color: 'skyDeep', anchor: 'left' }).show(
          t,
        );
      }
    });
    s.text('three parts', { x: 1180, y: 220, size: 36, color: 'muted', anchor: 'left' }).show(
      s.said('It has three parts'),
    );
    const piece = s.said('On the number line');
    const nl = s.numberLine({ x1: 600, x2: 1320, y: 760, min: -4, max: 5 });
    nl.group.show(piece, 0.4);
    ring(s, nl.xOf(-2), 690, false).show(s.said('from an open circle'));
    ring(s, nl.xOf(3), 690, true).show(s.said('to a closed circle'));
    s.line(nl.xOf(-2) + 22, 690, nl.xOf(3) - 22, 690, { color: 'skyDeep', width: 7 }).draw(
      s.said('to a closed circle') + 0.3,
      0.5,
    );
  },

  // Scene 6: Letters on both sides
  (s) => {
    const steps = [
      ['7x - 4 \\ge 3x + 12', null, null],
      ['4x - 4 \\ge 12', 'take 3x from both sides', 'That leaves four x'],
      ['4x \\ge 16', 'add 4 to both sides', 'Four x is greater than'],
      ['x \\ge 4', 'divide both sides by 4', 'x is greater than or equal to four'],
    ];
    steps.forEach(([m, why, said], i) => {
      const y = 240 + i * 150;
      const at = i === 0 ? 0 : s.said(said);
      s.math(m, { x: 1000, y, size: 72, anchor: 'right', color: i === 3 ? 'success' : 'ink' }).show(
        at,
      );
      if (why) s.text(why, { x: 1080, y, size: 36, color: 'muted', anchor: 'left' }).show(at);
    });
    s.text('x on both sides', { x: 1080, y: 240, size: 36, color: 'skyDeep', anchor: 'left' }).show(
      s.said('What if x is on both sides?'),
    );
    s.text('take away the smaller number of x', {
      x: 960,
      y: 860,
      size: 40,
      color: 'skyDeep',
    }).show(s.said('Taking away the smaller number'));
  },

  // Scene 7: Dividing by a negative
  (s) => {
    const partA = s.group();
    const a = s.numberLine({ parent: partA, x1: 580, x2: 1340, y: 330, min: -6, max: 6 });
    const b = s.numberLine({ parent: partA, x1: 580, x2: 1340, y: 650, min: -6, max: 6 });
    a.group.show(0, 0.4);
    const truth = s.said('Two is less than five');
    s.math('2 < 5', { parent: partA, x: 960, y: 200, size: 72 }).show(truth);
    s.dot(a.xOf(2), 330, { parent: partA, r: 16, color: 'skyDeep' }).pop(truth);
    s.dot(a.xOf(5), 330, { parent: partA, r: 16, color: 'brassDeep' }).pop(truth + 0.4);
    const times = s.said('Now multiply both sides');
    s.text('multiply both sides by −1', {
      parent: partA,
      x: 960,
      y: 470,
      size: 38,
      color: 'danger',
    }).show(times);
    const get = s.said('You get negative two');
    b.group.show(get, 0.4);
    s.dot(b.xOf(-2), 650, { parent: partA, r: 16, color: 'skyDeep' }).pop(get + 0.3);
    s.dot(b.xOf(-5), 650, { parent: partA, r: 16, color: 'brassDeep' }).pop(get + 0.8);
    const big = s.said('so it is bigger');
    const swapped = s
      .math(['-2', '>', '-5'], {
        parent: partA,
        x: 960,
        y: 800,
        size: 72,
        colors: [null, 'danger', null],
      })
      .show(big);
    s.text('the order has swapped', {
      parent: partA,
      x: 960,
      y: 560,
      size: 36,
      color: 'muted',
    }).show(s.said('The order has swapped'));
    const rule = s.said('So when you multiply or divide');
    const box = s.text('$\\times$ or $\\div$ by a negative: reverse the sign', {
      parent: partA,
      x: 960,
      y: 800,
      size: 48,
    });
    swapped.hide(rule, 0.3);
    box.show(rule + 0.3);
    partA.hide(s.said('Try eleven minus two x') - 0.4, 0.4);
    const lines = [
      ['11 - 2x > 5', null, 'Try eleven minus two x'],
      ['-2x > -6', 'subtract 11', 'Negative two x is greater'],
      ['x < 3', 'divide by −2: reverse the sign', 'x is less than three'],
    ];
    lines.forEach(([m, why, said], i) => {
      const y = 320 + i * 170;
      const at = s.said(said);
      s.math(m, { x: 900, y, size: 80, anchor: 'right', color: i === 2 ? 'success' : 'ink' }).show(
        at,
      );
      if (why)
        s.text(why, {
          x: 980,
          y,
          size: 38,
          color: i === 2 ? 'danger' : 'muted',
          anchor: 'left',
        }).show(at);
    });
  },

  // Scene 8: Context and recap
  (s) => {
    const ctx = s.group();
    s.text('Nour: 250 pounds', { parent: ctx, x: 960, y: 220, font: 'jost', size: 56 }).show(0);
    s.text('bag 35 pounds, notebooks 15 pounds each', {
      parent: ctx,
      x: 960,
      y: 320,
      size: 40,
      color: 'muted',
    }).show(s.said('A bag costs'));
    s.math('35 + 15n \\le 250', { parent: ctx, x: 960, y: 450, size: 72 }).show(
      s.said('So thirty-five plus'),
    );
    s.math('n \\le 14.3...', { parent: ctx, x: 960, y: 580, size: 72 }).show(
      s.said('That gives n'),
    );
    s.text('14 notebooks', {
      parent: ctx,
      x: 960,
      y: 720,
      font: 'jost',
      size: 64,
      color: 'success',
    }).show(s.said('She can buy fourteen'));
    const recap = s.said("Let's recap");
    ctx.hide(recap - 0.4, 0.4);
    const list = s.group();
    const rows = [
      ['Open circle: $<$ and $>$', 'Open circles for less'],
      ['Closed circle: $\\le$ and $\\ge$', 'Closed circles when equal'],
      ['Do the same to every part', 'Do the same to every part'],
      ['$\\times$ or $\\div$ by a negative: reverse the sign', 'And reverse the sign'],
    ];
    rows.forEach(([t, said], i) => {
      const y = 260 + i * 120;
      const at = s.said(said);
      s.text(t, { parent: list, x: 560, y, anchor: 'left', size: 44 }).show(at);
      s.line(560, y + 58, 1360, y + 58, {
        parent: list,
        color: 'line',
        width: 2,
        layer: 'under',
      }).draw(at, 0.5);
    });
    const turn = s.said('Now your turn');
    list.hide(turn - 0.3, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 500, w: 1000, h: 220, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: solve $3 - 2x \\le 11$', {
      parent: card,
      x: 960,
      y: 500,
      font: 'jost',
      size: 60,
    });
    card.show(turn, 0.3);
    const pauseAt = s.said('Pause the video');
    const pause = s.group();
    s.line(1352, 700, 1352, 740, { parent: pause, color: 'muted', width: 6 });
    s.line(1372, 700, 1372, 740, { parent: pause, color: 'muted', width: 6 });
    pause.show(pauseAt, 0.3);
    s.compassArc(1362, 720, 40, pauseAt, 0.6);
  },
]);
