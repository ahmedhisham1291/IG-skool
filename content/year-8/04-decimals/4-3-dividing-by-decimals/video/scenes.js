/* Scenes for "Dividing by decimals" (Year 8, lesson 4.3). One function per scene of script.md;
 * a step that goes with words takes its time from them (s.said), so it appears when the voice
 * says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */

const heading = (s, t) => s.text(t, { x: 960, y: 110, font: 'jost', size: 60 }).show(0);

const card = (s, parent, x, y, w, h, color = 'line', stroke = 2) =>
  s.box({ parent, x, y, w, h, radius: 20, color, stroke, fill: 'surface' });

const tick = (s, x, y, t) =>
  s
    .path(`M ${x - 14} ${y} L ${x - 4} ${y + 11} L ${x + 16} ${y - 13}`, {
      color: 'success',
      width: 4,
    })
    .draw(t, 0.3);

// Parts of a line shown one after another at the words given.
const stepLine = (s, parts, words, o) => {
  const m = s.math(parts, o);
  words.forEach((w, i) => m.part(i).show(typeof w === 'number' ? w : s.said(w)));
  return m;
};

lessonVideo([
  // Scene 1: Hook
  (s) => {
    heading(s, 'Dividing by decimals');
    const trip = s.group();
    card(s, trip, 960, 300, 720, 120);
    s.text('Nile boat trip: 40 people', { parent: trip, x: 960, y: 300, font: 'jost', size: 48 });
    trip.show(s.said('boat trip on the Nile'), 0.3);
    s.text('18 litres', { x: 740, y: 470, font: 'jost', size: 48 }).show(
      s.said('eighteen litres of juice'),
    );
    s.text('cup: 0.3 litres', { x: 1180, y: 470, font: 'jost', size: 48, color: 'skyDeep' }).show(
      s.said('each cup holds'),
    );
    s.math('18 \\div 0.3 = \\; ?', { x: 960, y: 620, size: 72 }).show(
      s.said('Is there enough for everyone?'),
    );
    s.text('Adham: 6 cups', { x: 900, y: 760, font: 'jost', size: 52, color: 'danger' }).show(
      s.said('Six cups, he says'),
    );
    s.text('?', { x: 1280, y: 760, font: 'jost', size: 110, color: 'brassDeep' }).show(
      s.said('Six cups for forty people?'),
      0.4,
    );
  },

  // Scene 2: An equivalent calculation
  (s) => {
    heading(s, 'Make the divisor a whole number');
    stepLine(
      s,
      [
        '18 \\div 0.3 =',
        '\\dfrac{18}{0.3}',
        '= \\dfrac{18 \\skyDeep{\\times 10}}{0.3 \\skyDeep{\\times 10}}',
        '= \\dfrac{180}{3}',
      ],
      [0, 'as a fraction', 'Multiply the top and the bottom', 'That gives one hundred and eighty'],
      { x: 960, y: 320, size: 64, gap: 0.3 },
    );
    const eq = s.group();
    const word = s.text('equivalent calculation: same answer', {
      parent: eq,
      x: 960,
      y: 500,
      size: 40,
    });
    s.boxAround(word, { parent: eq, color: 'line', pad: 20, radius: 20 });
    eq.show(s.said('This is an equivalent calculation'));
    // Number line from 0 to 18: 40 px per unit, 0 at x = 600.
    const X0 = 600;
    const k = 40;
    const y = 720;
    s.line(X0, y, X0 + 18 * k, y, { width: 3 }).show(0);
    [0, 6, 12, 18].forEach((v) => {
      s.line(X0 + v * k, y - 10, X0 + v * k, y + 10, { width: 3 }).show(0);
      s.text(String(v), { x: X0 + v * k, y: y + 44, font: 'jost', size: 30, color: 'muted' }).show(
        0,
      );
    });
    let d = '';
    const j = 0.3 * k;
    for (let i = 0; i < 60; i += 1) {
      const a = X0 + i * j;
      d += `M ${a} ${y} Q ${a + j / 2} ${y - 26} ${a + j} ${y} `;
    }
    s.path(d, { color: 'skyDeep', width: 2 }).draw(s.said('How many threes'), 2.2);
    s.text('jumps of 0.3', { x: 960, y: 640, size: 32, color: 'skyDeep' }).show(
      s.said('How many threes'),
    );
    s.math('= 60 \\text{ cups}', { x: 960, y: 850, size: 60, color: 'success' }).show(
      s.said('Sixty'),
    );
  },

  // Scene 3: Adham's mistake
  (s) => {
    const c = s.group();
    card(s, c, 960, 260, 980, 190);
    s.text("Adham's working", {
      parent: c,
      x: 560,
      y: 205,
      anchor: 'left',
      size: 30,
      color: 'muted',
    });
    const w = s.math(['180 \\div 3 = 60,', '\\text{ then } 60 \\div 10 = 6'], {
      parent: c,
      x: 960,
      y: 280,
      size: 56,
    });
    c.show(0);
    const wb = s.bounds(w.part(1));
    s.line(wb.x - 6, wb.cy, wb.x2 + 6, wb.cy, {
      color: 'danger',
      width: 5,
      allow: 'a strike-through on the wrong step',
    }).draw(s.said("It doesn't"), 0.4);
    s.math('\\dfrac{1}{2} = \\dfrac{10}{20}', { x: 960, y: 450, size: 60 }).show(
      s.said('one half and ten twentieths'),
    );
    s.text('Reverse calculation', { x: 960, y: 580, size: 36, color: 'skyDeep' }).show(
      s.said('Check with a reverse calculation'),
    );
    const bad = s.math('6 \\times 0.3 = 1.8', { x: 800, y: 670, size: 52 });
    bad.show(s.said('Six cups times'));
    s.cross({ cx: 1010, cy: 670, w: 36, h: 36 }, s.said('That leaves'), { r: 18, width: 4 });
    s.text('16.2 litres left!', { x: 1250, y: 670, size: 36, color: 'muted' }).show(
      s.said('That leaves'),
    );
    s.math('60 \\times 0.3 = 18', { x: 800, y: 790, size: 52 }).show(s.said('Sixty times'));
    tick(s, 1010, 790, s.said('Correct'));
  },

  // Scene 4: Short division
  (s) => {
    s.text('cost per metre = price ÷ length', { x: 960, y: 110, size: 44 }).show(0);
    stepLine(
      s,
      ['25.2 \\div 0.8', '= 252 \\div 8'],
      ['zero point eight metres', 'Two hundred and fifty-two'],
      {
        x: 960,
        y: 230,
        size: 60,
      },
    );
    // Short division: digits in fixed columns so the points line up.
    const yD = 560;
    const yQ = 460;
    const col = [840, 904, 968];
    const pointX = 1000;
    const c3 = 1048;
    const frame = s.group();
    s.text('8', { parent: frame, x: 740, y: yD, font: 'jost', size: 60 });
    s.path(`M 780 ${yD + 44} Q 806 ${yD} 780 505 L 1090 505`, { parent: frame, width: 3 });
    ['2', '5', '2'].forEach((d, i) =>
      s.text(d, { parent: frame, x: col[i], y: yD, font: 'jost', size: 60 }),
    );
    frame.show(s.said('Use short division'));
    const qd = (t, x, at, color = 'ink') =>
      s.text(t, { x, y: yQ, font: 'jost', size: 60, color }).show(at);
    const carry = (t, x, at) =>
      s.text(t, { x, y: yD - 36, font: 'jost', size: 28, color: 'skyDeep' }).show(at);
    const first = s.said('Eight into twenty-five is three');
    qd('3', col[1], first);
    carry('1', col[2] - 30, s.said('remainder one'));
    qd('1', col[2], s.said('Eight into twelve is one'));
    s.text("Don't stop at a remainder", { x: 1440, y: 400, size: 32, color: 'danger' }).show(
      s.said("Don't stop at a remainder"),
    );
    const zero = s.said('Put a decimal point and a zero');
    s.text('.', { x: pointX, y: yD, font: 'jost', size: 60 }).show(zero);
    s.text('0', { x: c3, y: yD, font: 'jost', size: 60 }).show(zero);
    s.text('.', { x: pointX, y: yQ, font: 'jost', size: 60 }).show(zero);
    carry('4', c3 - 30, zero);
    qd('5', c3, s.said('Eight into forty is five'));
    s.text('31.5 pounds a metre', {
      x: 960,
      y: 760,
      font: 'jost',
      size: 56,
      color: 'success',
    }).show(s.said('So the ribbon costs'));
  },

  // Scene 5: Negative numbers
  (s) => {
    heading(s, 'Negative numbers');
    s.text('Same signs: positive. Different signs: negative.', {
      x: 960,
      y: 220,
      size: 36,
      color: 'skyDeep',
    }).show(s.said('the same sign rules'));
    stepLine(
      s,
      ['-3.6 \\div 0.4', '= -36 \\div 4', '= -9'],
      ['Negative three point six', 'Negative thirty-six divided by four', 'is negative nine'],
      { x: 960, y: 360, size: 64, colors: [null, null, 'success'] },
    );
    s.text('two decimal places: multiply both by 100', {
      x: 960,
      y: 510,
      size: 38,
      color: 'skyDeep',
    }).show(s.said('If the divisor has two decimal places'));
    stepLine(
      s,
      ['1.44 \\div (-0.12)', '= 144 \\div (-12)', '= -12'],
      ['One point four four', 'becomes one hundred and forty-four', 'That is negative twelve'],
      { x: 960, y: 660, size: 64, colors: [null, null, 'success'] },
    );
  },

  // Scene 6: Bigger or smaller?
  (s) => {
    heading(s, 'Bigger or smaller?');
    // Bars to scale: 12 px per unit from x = 560; 18 ends at x = 776.
    const X0 = 560;
    const k = 12;
    s.line(X0 + 18 * k, 200, X0 + 18 * k, 560, { color: 'brass', width: 3, dash: '12 12' }).show(0);
    const bar = (y, v, fill, at, label) => {
      s.rect(X0, y - 32, v * k, 64, { radius: 12, fill, width: 3 }).wipe(at, 0.6);
      s.math(label, { x: 1330, y, anchor: 'left', size: 44 }).show(at + 0.3);
    };
    bar(260, 18, 'tile', 0, '18');
    bar(
      380,
      60,
      'successSoft',
      s.said('Eighteen divided by zero point three'),
      '18 \\div 0.3 = 60',
    );
    bar(500, 12, 'surface', s.said('Eighteen divided by one point five'), '18 \\div 1.5 = 12');
    const rule = s.group();
    const r = s.text('Positive number ÷ (between 0 and 1): bigger', {
      parent: rule,
      x: 960,
      y: 660,
      size: 40,
    });
    s.boxAround(r, { parent: rule, color: 'line', pad: 20, radius: 20 });
    rule.show(s.said('When you divide a positive number'));
    s.math('(-6) \\div 0.5 = -12, \\text{ smaller than } {-6}', { x: 960, y: 800, size: 44 }).show(
      s.said('Negative six divided by zero point five'),
    );
  },

  // Scene 7: Estimate and round
  (s) => {
    heading(s, 'Estimate and round');
    stepLine(
      s,
      ['7.9 \\div 0.38', '\\approx 8 \\div 0.4', '= 80 \\div 4 = 20'],
      ['Seven point nine', 'about eight', 'which is twenty'],
      { x: 960, y: 250, size: 60 },
    );
    stepLine(
      s,
      ['2.3 \\div 0.7', '= 23 \\div 7', '= 3.285\\ldots'],
      ['Two point three', 'becomes twenty-three', 'That is three point two eight five'],
      { x: 960, y: 450, size: 60 },
    );
    s.math('3.2\\skyDeep{8} \\to 3.3', { x: 960, y: 590, size: 60 }).show(
      s.said('work out two decimal places'),
    );
    s.text('3.3 to 1 decimal place', {
      x: 960,
      y: 720,
      font: 'jost',
      size: 52,
      color: 'success',
    }).show(s.said('The answer is three point three'));
  },

  // Scene 8: Recap and your turn
  (s) => {
    heading(s, 'Recap');
    const list = s.group();
    const rows = [
      ['Write the division as a fraction', 'Write the division as a fraction'],
      ['Multiply top and bottom by 10 or 100', 'Multiply the top and the bottom'],
      ['Do not divide by 10 at the end', 'Do not divide by ten'],
      ['Check with a reverse calculation', 'Check with a reverse calculation'],
    ];
    rows.forEach(([t, words], i) => {
      const y = 240 + i * 100;
      const at = s.said(words);
      s.text(t, { parent: list, x: 560, y, anchor: 'left', size: 42 }).show(at);
      s.line(560, y + 46, 1360, y + 46, {
        parent: list,
        color: 'line',
        width: 2,
        layer: 'under',
      }).draw(at, 0.5);
    });
    const turn = s.said('Your turn');
    list.hide(turn - 0.3, 0.4);
    const c = s.group();
    card(s, c, 960, 330, 900, 170, 'brass', 3);
    s.math('\\text{Your turn: } {-2.4} \\div 0.08', { parent: c, x: 960, y: 330, size: 60 });
    c.show(turn, 0.3);
    s.compassArc(960, 210, 28, s.said('Pause the video'), 0.6);
    stepLine(
      s,
      ['= -240 \\div 8', '= -30'],
      ['Multiply both by one hundred', 'is negative thirty'],
      { x: 960, y: 510, size: 60, colors: [null, 'success'] },
    );
    s.math('\\text{Check: } {-30} \\times 0.08 = -2.4', { x: 960, y: 620, size: 48 }).show(
      s.said('Negative thirty times'),
    );
    s.text('60 cups for 40 friends: 20 to spare', {
      x: 960,
      y: 760,
      font: 'jost',
      size: 48,
      color: 'success',
    }).show(s.said('Sixty cups for forty friends'));
  },
]);
