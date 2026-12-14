/* Scenes for "Multiplying and dividing integers" (Year 8, lesson 1.2). One function per scene of
 * script.md; cue times are the script's seconds, and a step that goes with words takes its time
 * from them (s.said), so it appears when the voice says them. Rendered by tooling/lesson-video. */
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
    // A jump starts at o.at[i] when given (as its number is said), else 0.6 s after the last.
    const t = o.at ? o.at[i] : o.t + i * 0.6;
    if (o.dashed) it.show(o.t, 0.26);
    else it.draw(t, 0.6, 'linear');
    items.push(it);
    if (o.labels) {
      s.text(fmt((i + 1) * size), {
        parent: o.parent,
        x: b,
        y: o.up ? Y - 170 : Y + 170,
        font: 'jost',
        size: 36,
        color: 'skyDeep',
      }).pop(t + 0.6);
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
    const first = s.said('Three times negative four');
    title.show(0, 0.3).hide(first - 0.5, 0.4);
    const all = s.group();
    s.math(['3', '\\times', '(-4)', '=', '-12'], {
      parent: all,
      x: 960,
      y: 380,
      size: 96,
      colors: [null, null, null, null, 'danger'],
    }).write(first, 0.4);
    const q = s
      .math(['(-3)', '\\times', '(-4)', '=', '?'], { parent: all, x: 960, y: 560, size: 96 })
      .write(s.said('But why is negative three'), 0.4);
    const qm = q.part(4);
    const why = s.said('equal to positive twelve');
    const two = s.said('Two negatives make');
    qm.color(why, 'brassDeep', 0.2)
      .pulse(why + 0.2)
      .hide(two - 0.2, 0.2);
    const qb = s.bounds(qm);
    s.math('12', {
      parent: all,
      x: qb.x,
      y: qb.cy,
      size: 96,
      anchor: 'left',
      color: 'success',
    }).show(two);
    s.text('why?', {
      parent: all,
      x: 1450,
      y: 560,
      font: 'jost',
      size: 64,
      color: 'muted',
      anchor: 'left',
    }).show(s.said('but why', 2));
    all.hide(s.said('In this lesson') + 1, 0.5);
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
    c1.part(0).show(s.said('Three times four means'));
    const right = ['four, eight', 'eight', 'twelve'].map((w) => s.said(w) - 0.6);
    jumps(s, 3, 4, { up: true, t: right[0], at: right, labels: true });
    const twelve = s.said('twelve') + 0.3;
    const d12 = s.dot(xOf(12), Y, { r: 12, color: 'brass' }).pop(twelve);
    c1.part(1).show(twelve + 0.2);
    c1.part(2).show(twelve + 0.4);
    const c2 = s.math(['3 \\times (-4)', '=', '-12'], {
      x: 160,
      y: 900,
      size: 64,
      anchor: 'left',
      colors: [null, null, 'danger'],
    });
    c2.part(0).show(s.said('Now three times negative four'));
    const left = ['negative four,', 'negative eight', 'negative twelve'].map(
      (w) => s.said(w) - 0.6,
    );
    jumps(s, 3, -4, { up: false, t: left[0], at: left, labels: true });
    const minus12 = s.said('negative twelve') + 0.3;
    d12.color(minus12, 'ink', 0.3, 'fill');
    s.dot(xOf(-12), Y, { r: 12, color: 'brass' }).pop(minus12);
    c2.part(1).show(minus12 + 0.2);
    c2.part(2).show(minus12 + 0.4);
    zero.fade(minus12, 1);
    s.text('positive × negative = negative', { x: 960, y: 1000, size: 36 }).show(
      s.said('A positive times a negative'),
    );
  },

  // Scene 3: A negative multiplier turns you around
  (s) => {
    numberLine(s, 0, false);
    s.dot(xOf(0), Y, { r: 10 });
    const turn = s.said('turn around first');
    const back = s.said('but you turn around');
    turnIcon(s).show(turn, 0.2).rotate(turn, 180, 0.6).rotate(back, 360, 0.6);
    const first = s.group();
    const c1 = s.math(['(-3) \\times 4', '=', '-12'], {
      parent: first,
      x: 160,
      y: 200,
      size: 64,
      anchor: 'left',
      colors: [null, null, 'danger'],
    });
    const ask = s.said('Negative three times four');
    c1.part(0).show(ask);
    jumps(s, 3, 4, { up: true, dashed: true, t: ask, parent: first });
    jumps(s, 3, -4, { up: true, t: s.said('You still make three jumps'), parent: first });
    const land = s.said('So you land on negative twelve');
    s.dot(xOf(-12), Y, { parent: first, r: 12, color: 'brass' }).pop(land);
    c1.part(1).show(land + 0.2);
    c1.part(2).show(land + 0.4);
    const ask2 = s.said('And negative three times negative four');
    first.hide(ask2 - 0.4, 0.4);
    const c2 = s.math(['(-3) \\times (-4)', '=', '12'], {
      x: 160,
      y: 200,
      size: 64,
      anchor: 'left',
      colors: [null, null, 'success'],
    });
    c2.part(0).show(ask2);
    jumps(s, 3, -4, { up: true, dashed: true, t: ask2 });
    jumps(s, 3, 4, { up: true, t: s.said('so they go right') });
    const land2 = s.said('You land on positive twelve');
    s.dot(xOf(12), Y, { r: 12, color: 'brass' }).pop(land2);
    c2.part(1).show(land2 + 0.2);
    c2.part(2).show(land2 + 0.4);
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
    // Each row with its sentence, each answer as it is said.
    const carry = s.said('negative one times negative two');
    const rows = [
      ['3 \\times (-2)', '-6', s.said('Three times negative two'), 'is negative six'],
      ['2 \\times (-2)', '-4', s.said('Two times negative two'), 'two, negative four'],
      ['1 \\times (-2)', '-2', s.said('One times negative two'), 'two, negative two'],
      ['0 \\times (-2)', '0', s.said('Zero times negative two'), 'two, zero'],
      ['(-1) \\times (-2)', '?', carry, 'is two'],
      ['(-2) \\times (-2)', '?', carry + 0.3, 'is four'],
    ];
    rows.forEach(([calc, ans, t, words], i) => {
      const said = s.said(words);
      s.math(calc, { x: 810, y: rowY(i), size: 48 }).show(t);
      const a = s
        .math(ans, { x: 1210, y: rowY(i), size: 48, color: ans.startsWith('-') ? 'danger' : 'ink' })
        .show(ans === '?' ? t + 0.3 : Math.max(t + 0.3, said + 0.3));
      if (ans === '?') {
        a.hide(said, 0.2);
        s.math(i === 4 ? '2' : '4', { x: 1210, y: rowY(i), size: 48, color: 'success' }).show(
          said + 0.2,
        );
      }
      s.line(560, rowY(i) + 36, 1360, rowY(i) + 36, {
        color: 'line',
        width: 2,
        layer: 'under',
      }).show(t);
    });
    s.rect(560, rowY(4) - 36, 800, 144, { color: 'brass', width: 2, radius: 14 }).show(
      s.said('So the pattern must carry on'),
      0.3,
      0.6,
    );
    const up = s.said('Each time, the answer goes up');
    const after = [up, up + 0.4, up + 0.8, s.said('is two'), s.said('is four')];
    for (let i = 0; i < 5; i++) {
      s.text('+2', { x: 1420, y: rowY(i) + 36, size: 28, color: 'muted' }).show(after[i]);
    }
    s.arrow(`M 1480 ${rowY(0)} L 1480 ${rowY(3)}`, { width: 1.5, head: 10, color: 'muted' }).draw(
      up,
      1.2,
    );
    s.arrow(`M 1480 ${rowY(3) + 8} L 1480 ${rowY(5)}`, {
      width: 1.5,
      head: 10,
      color: 'muted',
    }).draw(after[3], 0.8);
    s.text('negative × negative = positive', { x: 960, y: 800, size: 36 }).show(
      s.said('A negative times a negative'),
    );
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
    }).show(s.said('Same signs give'));
    s.text('Different signs: negative', {
      parent: left,
      x: 500,
      y: 850,
      size: 32,
      color: 'danger',
    }).show(s.said('Different signs give'));
    s.math('(-4) \\times (-3) = 12', { parent: left, x: 1380, y: 420, size: 64 }).wipe(
      s.said('Negative four times negative three'),
      0.8,
    );
    const undo = s.said('so twelve divided');
    s.arrow('M 1600 460 C 1700 480 1700 560 1600 580', {
      parent: left,
      color: 'muted',
      width: 2,
      head: 12,
    }).draw(undo, 0.6);
    const div = s.math(['12 \\div (-3)', '= -4'], { parent: left, x: 1380, y: 620, size: 64 });
    div.part(0).show(undo + 0.9);
    div.part(1).show(s.said('is negative four'));
    const many = s.said('With many factors');
    left.hide(many - 0.4, 0.4);
    const factors = [
      'Negative two, times',
      'times three',
      'times negative one',
      'times negative five',
    ];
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
        .show(many + i * 0.15);
      if (i) s.math('\\times', { x: xs[i] - 120, y: 400, size: 56 }).show(many + i * 0.15);
      const t = s.said(factors[i]);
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
    s.text('3 negative factors: odd', { x: 960, y: 620, size: 36 }).show(
      s.said('Three negatives is odd'),
    );
    s.math('(-2) \\times 3 \\times (-1) \\times (-5) = \\danger{-30}', {
      x: 960,
      y: 720,
      size: 64,
    }).show(s.said('the answer is negative thirty'));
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
    const second = s.said('Second, a missing number');
    const third = s.said('Third, the order');
    const last = s.said('Last, a quick estimate');
    const e1 = ex('Example 1', 0, second - 0.4);
    s.math('-56 \\div 7', { parent: e1, x: 960, y: 300, size: 80 }).show(
      s.said('First, negative fifty-six'),
    );
    s.math('56 \\div 7 = 8', { parent: e1, x: 960, y: 430, size: 56 }).show(
      s.said('Fifty-six divided by seven is'),
    );
    s.text('different signs → negative', { parent: e1, x: 960, y: 530, size: 36 }).show(
      s.said('the signs are different'),
    );
    const eight = s.said('the answer is negative eight');
    const a1 = s
      .math('= -8', { parent: e1, x: 960, y: 650, size: 64, color: 'danger' })
      .show(eight);
    s.boxAround(a1, { parent: e1, pad: 14 }).draw(eight + 0.4, 0.5);

    const e2 = ex('Example 2', second, third - 0.4);
    const ask = s.said('Something times negative six');
    const q = s
      .math(['\\square', '\\times (-6) = 42'], { parent: e2, x: 960, y: 300, size: 80 })
      .show(ask);
    q.part(0).color(ask + 1.2, 'brassDeep', 0.3);
    s.math('\\square = 42 \\div (-6) = -7', { parent: e2, x: 960, y: 450, size: 56 }).show(
      s.said('Use the inverse'),
    );
    const check = s.said('Check it');
    const chk = s
      .text('check: $(-7) \\times (-6) = 42$', { parent: e2, x: 960, y: 580, size: 40 })
      .show(check);
    tick(s, s.bounds(chk).x2 + 36, 580, check + 1, e2);

    const e3 = ex('Example 3', third, last - 0.4);
    const m = s
      .math(['-3 +', '4 \\times (-5)'], { parent: e3, x: 960, y: 300, size: 80 })
      .show(s.said('Negative three plus four'));
    const mb = s.bounds(m.part(1));
    const first = s.said('Multiply first');
    const twenty = s.said('is negative twenty.');
    s.line(mb.x, mb.y2 + 6, mb.x2, mb.y2 + 6, { parent: e3, color: 'skyDeep', width: 3 })
      .draw(first, 0.4)
      .hide(twenty, 0.2);
    m.part(1).hide(twenty, 0.3).move(twenty, { scale: 0.6 }, 0.3);
    s.math('(-20)', { parent: e3, x: mb.x, y: mb.cy, size: 80, anchor: 'left' }).show(
      twenty + 0.2,
      0.3,
    );
    s.math('-3 + (-20) = \\danger{-23}', { parent: e3, x: 960, y: 450, size: 64 }).show(
      s.said('Then negative three plus'),
    );

    ex('Estimate', last);
    s.math('(-49) \\times 21 \\brassDeep{\\approx} (-50) \\times 20 = -1000', {
      x: 960,
      y: 400,
      size: 72,
    }).show(s.said('negative forty-nine'));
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
    s.cross({ cx: 1080, cy: 300, w: 40, h: 40 }, s.said('Not so'), { r: 24, parent: a });
    s.text('3 negative factors: odd → negative', {
      parent: a,
      x: 200,
      y: 480,
      anchor: 'left',
      size: 36,
    }).show(s.said('There are three negative factors'));
    s.math('(-2) \\times (-3) \\times (-4) = \\danger{-24}', {
      parent: a,
      x: 200,
      y: 590,
      anchor: 'left',
      size: 64,
    }).show(s.said('so the answer is negative twenty-four'));
    const nine = s.said('Negative nine divided');
    a.hide(nine - 0.4, 0.4);
    const top = s.math('(-9) \\div 12 = -\\dfrac{3}{4}', { x: 960, y: 260, size: 72 }).show(nine);
    const [natural, integers, rational] = [
      'Natural numbers sit',
      'inside the integers',
      'inside the rational numbers',
    ].map((w) => s.said(w));
    const tb = s.bounds(top);
    const nest = [
      [960, 740, 420, 140, 'brass', 'Natural numbers', natural],
      [960, 715, 840, 300, 'skyDeep', 'Integers', integers],
      [960, 700, 1260, 420, 'ink', 'Rational numbers', rational],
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
    s.text('1     2     3', { x: 960, y: 770, font: 'jost', size: 40 }).show(natural + 0.6);
    s.text('−1', { x: 640, y: 770, font: 'jost', size: 40 }).show(integers + 0.6);
    s.text('−5', { x: 1280, y: 770, font: 'jost', size: 40 }).show(integers + 0.8);
    s.math('-\\tfrac{3}{4}', { x: 440, y: 770, size: 48 }).enter(
      rational + 1,
      { dx: tb.x2 - 60 - 440, dy: 260 - 770 },
      0.9,
    );
    s.text('2.5', { x: 1480, y: 770, font: 'jost', size: 40 }).show(rational + 1.4);
  },

  // Scene 8: Recap and your turn
  (s) => {
    const r = s.group();
    s.text('Recap', { parent: r, x: 160, y: 140, anchor: 'left', font: 'jost', size: 56 });
    r.show(0);
    [
      ['Negative multiplier: turn around', 'Multiplying is repeated'],
      ['Same signs +, different signs −', 'Same signs give'],
      ['Count the negatives: even +, odd −', 'With many factors'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      s.dot(214, 280 + i * 100, { parent: r, color: 'brass', r: 7 }).show(at);
      s.text(t, { parent: r, x: 240, y: 280 + i * 100, anchor: 'left', size: 40 }).show(at);
    });
    const turn = s.said('Now your turn');
    r.hide(turn - 0.4, 0.4);
    s.text('Your turn', { x: 960, y: 400, font: 'jost', size: 48, color: 'muted' }).show(turn);
    s.math('(-3) \\times 2 \\times (-1) \\times (-2) \\times (-1) = {?}', {
      x: 960,
      y: 540,
      size: 80,
    }).show(s.said('Work out'));
    const pause = s.group();
    s.line(950, 690, 950, 726, { parent: pause, color: 'muted', width: 5 });
    s.line(970, 690, 970, 726, { parent: pause, color: 'muted', width: 5 });
    const pauseAt = s.said('Pause the video');
    pause.show(pauseAt);
    s.compassArc(960, 708, 40, pauseAt + 0.6, 0.6);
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
