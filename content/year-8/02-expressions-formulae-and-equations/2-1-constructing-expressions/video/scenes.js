/* Scenes for "Constructing expressions" (Year 8, lesson 2.1). One function per scene of
 * script.md; a step that goes with words takes its time from them (s.said), so it appears when
 * the voice says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */
const row = (n, cx, step) => Array.from({ length: n }, (_, i) => cx + (i - (n - 1) / 2) * step);

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Constructing expressions', { x: 960, y: 240, font: 'jost', size: 72 }).show(0, 0.4);
    row(4, 960, 200).forEach((x) =>
      s.circle(x, 440, 54, { color: 'brass', width: 6 }).show(0, 0.4),
    );
    s.text('$b$ pounds each', { x: 960, y: 540, size: 44, color: 'skyDeep' }).show(
      s.said('So we call it b'),
    );
    const total = s.math(['4b', '+ 3'], { x: 960, y: 660, size: 96, gap: 0.2 });
    total.part(0).show(s.said('Four bracelets cost'));
    total.part(1).show(s.said('Add a gift bag'));
    s.boxAround(total, { color: 'line', pad: 22, radius: 20 }).draw(
      s.said('That is an expression'),
      0.6,
    );
    ['words', 'shapes', 'situations'].forEach((w, i) =>
      s
        .text(w, { x: row(3, 960, 300)[i], y: 810, size: 40, color: 'muted' })
        .show(s.said(i === 0 ? 'from words' : i === 1 ? 'from shapes' : 'from real situations')),
    );
  },

  // Scene 2: The parts of an expression
  (s) => {
    const e = s.math(['3', 'a', '{}+ 5b\\;', '- 2'], { x: 960, y: 440, size: 120, gap: 0.04 });
    e.show(0, 0.4);
    const term = s.said('Each part is a term');
    const b0 = s.bounds(e.part(0));
    const b1 = s.bounds(e.part(1));
    const b2 = s.bounds(e.part(2));
    const b3 = s.bounds(e.part(3));
    [
      [b0.x, b1.x2],
      [b2.x + 50, b2.x2],
      [b3.x + 50, b3.x2],
    ].forEach(([x1, x2], i) => {
      s.bracket(x1, x2, 560, { below: true }).draw(term + i * 0.3, 0.5);
      s.text('term', { x: (x1 + x2) / 2, y: 640, size: 36, color: 'muted' }).show(term + i * 0.3);
    });
    const variable = s.said('the letter a is the variable');
    e.part(1).color(variable, 'skyDeep');
    s.line(b1.cx, b1.y - 10, 1000, 270, { color: 'skyDeep', width: 2 }).draw(variable, 0.4);
    s.text('variable', { x: 1000, y: 230, size: 40, color: 'skyDeep' }).show(variable + 0.3);
    const coef = s.said('The three in front');
    e.part(0).color(coef, 'brassDeep');
    s.line(b0.cx, b0.y - 10, 640, 270, { color: 'brassDeep', width: 2 }).draw(coef, 0.4);
    s.text('coefficient', { x: 640, y: 230, size: 40, color: 'brassDeep' }).show(coef + 0.3);
    s.math('3a = 3 \\times a', { x: 960, y: 740, size: 64 }).show(s.said('Three a means'));
    const constant = s.said('It is called a constant');
    s.line(b3.cx + 20, b3.y - 10, 1300, 270, { color: 'muted', width: 2 }).draw(constant, 0.4);
    s.text('constant', { x: 1300, y: 230, size: 40, color: 'muted' }).show(constant + 0.3);
    s.ringAround(e.part(3), { color: 'danger', pad: 6 }).draw(s.said('The minus belongs'), 0.6);
  },

  // Scene 3: From words to an expression
  (s) => {
    s.text('Words into maths', { x: 960, y: 140, font: 'jost', size: 56 }).show(0, 0.4);
    const rows = [
      ['9 more than $d$', 'd + 9', 'Nine more than d', 'is d plus nine'],
      ['4 less than $d$', 'd - 4', 'Four less than d', 'is d minus four'],
      ['$d$ multiplied by 6', '6d', 'multiplied by six', 'is six d'],
      ['$d$ divided by 8', '\\frac{d}{8}', 'And d divided by eight', 'd over eight'],
    ];
    const maths = rows.map(([words, m, said, ans], i) => {
      const y = 280 + i * 140;
      s.text(words, { x: 360, y, anchor: 'left', size: 48 }).show(s.said(said));
      s.line(840, y, 1080, y, { color: 'line', width: 2 }).draw(s.said(said) + 0.3, 0.4);
      return s.math(m, { x: 1180, y, anchor: 'left', size: 72 }).show(s.said(ans));
    });
    s.math('\\neq 4 - d', { x: 1440, y: 420, anchor: 'left', size: 56, color: 'danger' }).show(
      s.said('Four minus d would be'),
    );
    s.ringAround(maths[2], { color: 'brass', pad: 14 }).draw(s.said('with no times sign'), 0.6);
  },

  // Scene 4: Brackets and the order of operations
  (s) => {
    const machines = (y, a, b, color, first, second, boxA = first + 0.2) => {
      s.math('n', { x: 300, y, size: 72 }).show(first);
      s.arrow(`M 340 ${y} L 440 ${y}`, { width: 3, color: 'muted' }).draw(first, 0.3);
      s.box({ x: 560, y, w: 200, h: 110, color, label: a, size: 60 }).show(boxA);
      s.arrow(`M 680 ${y} L 780 ${y}`, { width: 3, color: 'muted' }).draw(second, 0.3);
      s.box({ x: 900, y, w: 200, h: 110, color, label: b, size: 60 }).show(second + 0.2);
      s.arrow(`M 1020 ${y} L 1150 ${y}`, { width: 3, color: 'muted' }).draw(second + 0.5, 0.3);
    };
    machines(
      260,
      '+ 7',
      '\\times 3',
      'ink',
      0,
      s.said('then multiply by three'),
      s.said('Add seven'),
    );
    s.math('3(n + 7)', { x: 1420, y: 260, size: 80, color: 'brassDeep' }).show(
      s.said('open bracket'),
    );
    machines(
      470,
      '\\times 3',
      '+ 7',
      'skyDeep',
      s.said('Multiply n by three'),
      s.said('then add seven'),
    );
    s.math('3n + 7', { x: 1420, y: 470, size: 80, color: 'skyDeep' }).show(
      s.said('That is three n plus seven'),
    );
    s.math('n = 4', { x: 960, y: 610, size: 60 }).show(s.said('Test both'));
    const withB = s.math(['3(4 + 7) = 3 \\times 11', '= 33'], {
      x: 960,
      y: 690,
      size: 56,
      gap: 0.2,
    });
    withB.part(0).show(s.said('With brackets'));
    withB.part(1).show(s.said('which is thirty-three'));
    const other = s.math(['3 \\times 4 + 7 = 12 + 7', '= 19'], {
      x: 960,
      y: 770,
      size: 56,
      gap: 0.2,
    });
    other.part(0).show(s.said('The other gives'));
    other.part(1).show(s.said('which is nineteen'));
  },

  // Scene 5: Collecting like terms
  (s) => {
    const e = s.math(['7p', '{}+ 2q', '{}- 3p', '{}+ 5q'], {
      x: 960,
      y: 240,
      size: 100,
      gap: 0.15,
    });
    e.show(0, 0.4);
    const p = s.said('Collect the p terms');
    s.underline(e.part(0)).draw(p, 0.4);
    s.underline(e.part(2)).draw(p + 0.3, 0.4);
    const ps = s.math(['7p - 3p', '= 4p'], { x: 600, y: 440, size: 72, gap: 0.2 });
    ps.part(0).show(p + 0.6);
    ps.part(1).show(s.said('is four p'));
    const q = s.said('Collect the q terms');
    e.part(1).color(q, 'skyDeep');
    e.part(3).color(q, 'skyDeep');
    const qs = s.math(['2q + 5q', '= 7q'], {
      x: 1320,
      y: 440,
      size: 72,
      gap: 0.2,
      color: 'skyDeep',
    });
    qs.part(0).show(q + 0.4);
    qs.part(1).show(s.said('is seven q'));
    const ans = s.said('The answer is four p');
    const a = s.math('= 4p + 7q', { x: 960, y: 600, size: 88 }).show(ans);
    s.boxAround(a, { color: 'line', pad: 22, radius: 20 }).draw(ans + 0.2, 0.6);
    const not = s.said('is not eleven');
    const n = s.math('\\neq 11pq', { x: 960, y: 750, size: 72, color: 'danger' }).show(not);
    const nb = s.bounds(n);
    s.cross({ cx: nb.x2 + 60, cy: nb.cy, w: 36, h: 36 }, not + 0.4, { r: 18, width: 4 });
  },

  // Scene 6: Several unknowns, perimeter and area
  (s) => {
    s.text('Perimeter and area', { x: 960, y: 140, font: 'jost', size: 56 }).show(0, 0.4);
    const shape = s.said('Here is an L-shape');
    s.path('M 240 720 H 720 V 560 H 400 V 400 H 240 Z', {
      fill: 'tile',
      width: 3,
      layer: 'under',
    }).draw(shape, 0.8);
    s.line(240, 560, 400, 560, { color: 'skyDeep', width: 2, dash: '10 8', layer: 'under' }).draw(
      shape + 0.8,
      0.3,
    );
    const sides = s.said('A square of side x');
    [
      ['3x', 480, 752],
      ['x', 760, 640],
      ['2x', 560, 520],
      ['x', 435, 480],
      ['x', 320, 360],
      ['2x', 185, 560],
    ].forEach(([t, x, y], i) => s.math(t, { x, y, size: 48 }).show(sides + i * 0.4));
    const sum = s.math(['3x', '+ x', '+ 2x', '+ x', '+ x', '+ 2x'], {
      x: 1300,
      y: 330,
      size: 60,
      gap: 0.12,
    });
    const walk = s.said('add every side') + 0.6;
    [0, 1, 2, 3, 4, 5].forEach((k) => sum.part(k).show(walk + k * 0.45));
    const per = s.said('The perimeter is ten x');
    const p = s.math('= 10x', { x: 1300, y: 430, size: 72, color: 'brassDeep' }).show(per);
    s.boxAround(p, { color: 'line', pad: 18, radius: 20 }).draw(per + 0.2, 0.5);
    s.math('x^2', {
      x: 320,
      y: 480,
      size: 48,
      color: 'skyDeep',
      allow: 'label inside the square',
    }).show(s.said('The square is x squared'));
    s.math('3x^2', {
      x: 560,
      y: 640,
      size: 48,
      color: 'skyDeep',
      allow: 'label inside the rectangle',
    }).show(s.said('which is three x squared'));
    s.math('x^2 + 3x^2', { x: 1300, y: 580, size: 64 }).show(
      s.said('which is three x squared') + 0.6,
    );
    const tog = s.said('Together, that makes');
    const a = s.math('= 4x^2', { x: 1300, y: 710, size: 72, color: 'brassDeep' }).show(tog);
    s.boxAround(a, { color: 'line', pad: 18, radius: 20 }).draw(tog + 0.2, 0.5);
  },

  // Scene 7: Powers, and a common mistake
  (s) => {
    s.text('Powers in expressions', { x: 960, y: 140, font: 'jost', size: 56 }).show(0, 0.4);
    const top = s.group();
    s.math('x \\times x = x^2', { parent: top, x: 660, y: 300, size: 64 }).show(
      s.said('X times x is'),
    );
    s.math('x \\times x \\times x = x^3', { parent: top, x: 1260, y: 300, size: 64 }).show(
      s.said('X times x times x'),
    );
    s.math('x + x = 2x', { parent: top, x: 960, y: 440, size: 64 }).show(s.said('But x plus x'));
    s.math('2x \\neq x^2', { parent: top, x: 960, y: 540, size: 64, color: 'danger' }).show(
      s.said('That is not the same'),
    );
    s.math('x = 5: \\quad 2x = 10, \\quad x^2 = 25', {
      parent: top,
      x: 960,
      y: 660,
      size: 56,
    }).show(s.said('When x is five'));
    const simp = s.said('Now simplify');
    top.hide(simp - 0.4, 0.4);
    s.math('5x^2 + 4x - 2x^2 - x', { x: 960, y: 270, size: 88 }).show(simp);
    s.math('5x^2 - 2x^2 = 3x^2', { x: 960, y: 400, size: 60, color: 'skyDeep' }).show(
      s.said('The x squared terms'),
    );
    s.math('4x - x = 3x', { x: 960, y: 510, size: 60 }).show(s.said('The x terms give'));
    const ans = s.said('The answer is three');
    const a = s.math('= 3x^2 + 3x', { x: 960, y: 640, size: 80, color: 'success' }).show(ans);
    s.boxAround(a, { color: 'success', pad: 20, radius: 20 }).draw(ans + 0.2, 0.6);
    const mis = s.said('A common mistake');
    const m = s.math('6x^3', { x: 1250, y: 770, size: 64, color: 'danger' }).show(mis);
    const mb = s.bounds(m);
    s.cross({ cx: mb.x2 + 50, cy: mb.cy, w: 36, h: 36 }, mis + 0.5, { r: 18, width: 4 });
  },

  // Scene 8: Summary and your turn
  (s) => {
    const list = s.group();
    s.text('Summary', { parent: list, x: 960, y: 160, font: 'jost', size: 56 }).show(0, 0.4);
    const rows = [
      ['Terms; the coefficient is in front', 'An expression is made of terms'],
      ['Words into maths, step by step', 'Turn words into maths'],
      ['Brackets: that step comes first', 'Use brackets when'],
      ['Like terms: same letters, same powers', 'Collect like terms'],
      ['Perimeter: add every side', 'Perimeter adds every side'],
      ['Area: length $\\times$ width', 'Area multiplies length'],
    ];
    rows.forEach(([t, said], i) => {
      const y = 270 + i * 90;
      const at = s.said(said);
      s.text(t, { parent: list, x: 560, y, anchor: 'left', size: 40 }).show(at);
      s.line(560, y + 42, 1360, y + 42, {
        parent: list,
        color: 'line',
        width: 2,
        layer: 'under',
      }).draw(at, 0.5);
    });
    const turn = s.said('Now your turn');
    list.hide(turn - 0.3, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 540, w: 1300, h: 300, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: a rectangle $(2x + 1)$ by $x$', {
      parent: card,
      x: 960,
      y: 500,
      font: 'jost',
      size: 60,
    });
    s.text('Write its perimeter.', { parent: card, x: 960, y: 600, size: 44, color: 'muted' });
    card.show(s.said('A rectangle is two x'), 0.3);
    const pause = s.group();
    s.line(948, 765, 948, 805, { parent: pause, color: 'muted', width: 6 });
    s.line(972, 765, 972, 805, { parent: pause, color: 'muted', width: 6 });
    const pauseAt = s.said('Pause the video');
    pause.show(pauseAt, 0.3);
    s.compassArc(960, 785, 44, pauseAt, 0.6);
  },
]);
