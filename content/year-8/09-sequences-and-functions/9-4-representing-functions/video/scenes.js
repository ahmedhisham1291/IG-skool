/* Scenes for "Representing functions" (Year 8, lesson 9.4). One function per scene of
 * script.md; a step that goes with words takes its time from them (s.said), so it appears when
 * the voice says them. Every value shown is computed from its function below and checked before
 * it is drawn; number lines and mapping arrows are placed from the values they show.
 * Rendered by tooling/lesson-video. */
/* global lessonVideo */

// Every function and value the video shows, checked.
const code = (x) => 2 * x + 5;
const decode = (y) => (y - 5) / 2;
const newCode = (x) => 7 * x - 4;
const check = (ok, what) => {
  if (!ok) throw new Error(`wrong value: ${what}`);
};
check(code(9) === 23 && code(4) === 13 && decode(23) === 9, 'the trip code');
check((23 / 2 - 5) * 60 === 390, "Bassel's decoding is 6:30");
check(decode(31) === 13 && code(13) === 31, 'the reverse equation');
check([0, 1, 2, 3].map(code).join() === '5,7,9,11', 'the table of values');
check([1, 2, 3, 4].map(newCode).join() === '3,10,17,24', 'the new code');
check(7 * 1 + 3 === 10, "Bassel's guess");
check(2 * (3 + 5) === 16 && 3 ** 2 + 4 === 13 && (3 + 4) ** 2 === 49, 'order and powers');
check(29 - 4 === 25 && 5 ** 2 === 25 && (-5) ** 2 === 25, 'a square backwards');
check(3 * 14 - 4 === 38 && (38 + 4) / 3 === 14, 'your turn');

// An operation box of the machine, centred on x, y.
const opBox = (s, label, x, y, o = {}) =>
  s.box({ x, y, w: 150, h: 84, radius: 20, stroke: 3, size: 44, label, ...o });
// A straight arrow along one row, from x1 to x2.
const rowArrow = (s, x1, x2, y, o = {}) =>
  s.arrow(`M ${x1} ${y} L ${x2} ${y}`, { width: 3, color: 'muted', ...o });
// The code machine "× 2 then + 5" on one row, with its arrows, shown at `at`. With `o.mid` the
// middle arrow leaves room for a value between the boxes.
const BOX1 = 780;
const BOX2 = 1140;
const machine = (s, y, at, ops = ['\\times 2', '+ 5'], { mid, ...o } = {}) => {
  const g = s.group();
  const middle = mid
    ? [
        [860, 915],
        [1005, 1060],
      ]
    : [[860, 1060]];
  opBox(s, ops[0], BOX1, y, { parent: g, ...o });
  opBox(s, ops[1], BOX2, y, { parent: g, ...o });
  [[600, 700], ...middle, [1220, 1320]].forEach(([a, b]) =>
    rowArrow(s, a, b, y, { parent: g, ...o }),
  );
  g.show(at, 0.3);
  return g;
};
// A line in two parts: the working at t0, the result at t1 (a result shows when it is said).
const two = (s, parts, o, t0, t1) => {
  const m = s.math(parts, o);
  m.part(0).show(t0);
  m.part(1).show(t1);
  return m;
};
// A line drawn through wrong working.
const strike = (s, item, t) => {
  const b = s.bounds(item);
  return s
    .line(b.x - 8, b.cy, b.x2 + 8, b.cy, {
      allow: 'a line through the working it marks wrong',
      color: 'danger',
      width: 5,
    })
    .draw(t, 0.4);
};
const tick = (s, x, y, t) =>
  s
    .path(`M ${x - 14} ${y} L ${x - 4} ${y + 11} L ${x + 16} ${y - 13}`, {
      color: 'success',
      width: 4,
    })
    .draw(t, 0.3);
// A jump between two outputs, drawn above them, with its label.
const hop = (s, x1, x2, y, label, at) => {
  const mx = (x1 + x2) / 2;
  const g = s.group();
  s.arrow(`M ${x1 + 30} ${y} Q ${mx} ${y - 60} ${x2 - 30} ${y}`, {
    parent: g,
    color: 'brassDeep',
    width: 4,
  });
  s.text(label, { parent: g, x: mx, y: y - 52, font: 'jost', size: 28, color: 'brassDeep' });
  return g.show(at);
};
// Grid lines of a two-row table, drawn under the numbers.
const tableLines = (s, x1, x2, xSplit, yTop, yMid, yBottom, at) => {
  s.line(x1, yMid, x2, yMid, { color: 'line', width: 2, layer: 'under' }).draw(at, 0.4);
  s.line(xSplit, yTop, xSplit, yBottom, { color: 'line', width: 2, layer: 'under' }).draw(at, 0.4);
};

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('The secret code', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    s.box({ x: 960, y: 320, w: 760, h: 170, radius: 28, color: 'line', stroke: 2 }).show(0);
    s.text('Felucca trip: start time in code', { x: 960, y: 285, size: 34, color: 'muted' }).show(
      0,
    );
    s.text('Message: 23', { x: 960, y: 350, font: 'jost', size: 44, color: 'brassDeep' }).show(
      s.said('the message says twenty-three'),
    );
    const at = s.said('multiplies the time by two');
    machine(s, 520, at);
    s.text('time', { x: 560, y: 520, size: 32, color: 'muted' }).show(at);
    s.text('code', { x: 1360, y: 520, size: 32, color: 'muted' }).show(at);
    s.text('Bassel: 6:30', { x: 900, y: 700, font: 'jost', size: 48, color: 'danger' }).show(
      s.said('half past six'),
    );
    s.text('?', { x: 1180, y: 700, font: 'jost', size: 90, color: 'brassDeep' }).pop(
      s.said('wait on the Corniche'),
    );
  },

  // Scene 2: A function machine
  (s) => {
    s.text('A function machine', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    s.text('Function: each input gives exactly one output', {
      x: 960,
      y: 200,
      size: 34,
      color: 'muted',
    }).show(s.said('a rule that turns every input'));
    s.text('input', { x: 560, y: 260, size: 28, color: 'muted' }).show(0);
    s.text('output', { x: 1360, y: 260, size: 28, color: 'muted' }).show(0);
    machine(s, 330, 0, undefined, { mid: true });
    s.text('two boxes: a two-step function', {
      x: 780,
      y: 420,
      size: 28,
      color: 'brassDeep',
    }).show(s.said('two-step function'));
    s.text('one box: a one-step function', { x: 1240, y: 420, size: 28, color: 'muted' }).show(
      s.said('one-step function'),
    );
    s.math('4', { x: 560, y: 330, size: 52 }).show(s.said('Put in four'));
    s.math('8', { x: 960, y: 330, size: 48 }).show(s.said('four times two is eight'));
    s.math('13', { x: 1360, y: 330, size: 52, color: 'success' }).show(s.said('is thirteen'));
    s.math('x', { x: 560, y: 510, size: 52 }).show(s.said('follow the letter x'));
    s.math('2x', { x: 960, y: 510, size: 48 }).show(s.said('it becomes two x'));
    s.math('2x + 5', { x: 1340, y: 510, size: 48 }).show(s.said('then two x plus five'));
    const eq = s.math('y = 2x + 5', { x: 960, y: 630, size: 60 });
    const at = s.said('write the equation');
    eq.show(at);
    s.underline(eq).draw(at + 0.4, 0.4);
    s.math('2x + 5 = y', { x: 760, y: 740, size: 42, color: 'muted' }).show(
      s.said('Two x plus five equals y'),
    );
    s.text('usually: $y = \\dots$', { x: 1180, y: 740, size: 36 }).show(s.said('we usually start'));
  },

  // Scene 3: Tables and mapping diagrams
  (s) => {
    s.math('y = 2x + 5', { x: 960, y: 130, size: 48, color: 'brassDeep' }).show(0);
    const cx = (i) => 820 + i * 140;
    const tab = s.said('table of values');
    s.math('x', { x: 700, y: 225, size: 38 }).show(tab);
    s.math('y', { x: 700, y: 300, size: 38 }).show(tab);
    tableLines(s, 650, 1300, 750, 190, 262, 335, tab);
    const ins = s.said('The inputs zero');
    const outs = s.said('the outputs five');
    [0, 1, 2, 3].forEach((x, i) => {
      s.math(String(x), { x: cx(i), y: 225, size: 38 }).show(ins + 0.3 * i);
      s.math(String(code(x)), { x: cx(i), y: 300, size: 38 }).show(outs + 0.4 * i);
    });
    const up = s.said('goes up by two');
    [0, 1, 2].forEach((i) =>
      s.text('+2', { x: cx(i) + 70, y: 360, size: 28, color: 'brassDeep' }).show(up + 0.2 * i),
    );
    const lines = s.said('two number lines');
    const opts = { x1: 640, x2: 1360, min: 0, max: 12, labelSize: 28 };
    const top = s.numberLine({ ...opts, y: 480, labelGap: -40 });
    const bot = s.numberLine({ ...opts, y: 700, labelGap: 44 });
    top.group.show(lines, 0.3);
    bot.group.show(lines, 0.3);
    s.text('inputs', { x: 600, y: 480, size: 28, color: 'muted', anchor: 'right' }).show(lines);
    s.text('outputs', { x: 600, y: 700, size: 28, color: 'muted', anchor: 'right' }).show(lines);
    s.text('mapping diagram', { x: 1390, y: 590, size: 30, color: 'muted', anchor: 'left' }).show(
      s.said('A mapping diagram'),
    );
    const t0 = s.said('zero maps to five');
    const t1 = s.said('one maps to seven');
    [t0, t1, t1 + 1.2, t1 + 2.0].forEach((at, x) => {
      const ax = top.xOf(x);
      const bx = bot.xOf(code(x));
      // The arrow runs from 14 px below the input point to 14 px above the output point.
      const len = Math.hypot(bx - ax, 220);
      const ux = (bx - ax) / len;
      const uy = 220 / len;
      s.dot(ax, 480, { r: 8 }).show(at);
      s.arrow(`M ${ax + ux * 14} ${480 + uy * 14} L ${bx - ux * 14} ${700 - uy * 14}`, {
        color: 'skyDeep',
        width: 3,
        head: 14,
      }).draw(at, 0.5);
      s.dot(bx, 700, { r: 8, color: 'brassDeep' }).show(at + 0.5);
    });
  },

  // Scene 4: Run it backwards
  (s) => {
    s.text('forwards', { x: 960, y: 170, size: 30, color: 'muted' }).show(0);
    machine(s, 250, 0);
    s.math('?', { x: 560, y: 250, size: 52, color: 'muted' }).show(0);
    s.math('23', { x: 1360, y: 250, size: 52 }).show(0);
    s.text('backwards: undo the last step first', {
      x: 960,
      y: 360,
      size: 32,
      color: 'skyDeep',
    }).show(s.said('undo the last step first'));
    const y = 450;
    const sub = s.said('so subtract five');
    s.math('23', { x: 1360, y, size: 52, color: 'skyDeep' }).show(sub);
    opBox(s, '- 5', BOX2, y, { color: 'skyDeep' }).show(sub);
    rowArrow(s, 1320, 1220, y, { color: 'skyDeep' }).draw(sub, 0.3);
    rowArrow(s, 1060, 1000, y, { color: 'skyDeep' }).draw(sub + 0.4, 0.3);
    s.math('18', { x: 960, y, size: 48, color: 'skyDeep' }).show(s.said('is eighteen'));
    const div = s.said('Then undo times two');
    rowArrow(s, 920, 860, y, { color: 'skyDeep' }).draw(div, 0.3);
    opBox(s, '\\div 2', BOX1, y, { color: 'skyDeep' }).show(div);
    rowArrow(s, 700, 600, y, { color: 'skyDeep' }).draw(div + 0.4, 0.3);
    s.math('9', { x: 560, y, size: 56, color: 'success' }).show(s.said('is nine'));
    s.text('Trip: 9:00', { x: 960, y: 580, font: 'jost', size: 46, color: 'success' }).show(
      s.said('The trip starts at nine'),
    );
    s.math('9 \\times 2 + 5 = 23', { x: 960, y: 665, size: 42, color: 'muted' }).show(
      s.said('so it checks'),
    );
    const bassel = s.math(['\\text{Bassel: } 23 \\div 2 = 11.5,', '\\ 11.5 - 5 = 6.5'], {
      x: 960,
      y: 765,
      size: 40,
      color: 'danger',
    });
    bassel.part(0).show(s.said('Bassel divided first'));
    bassel.part(1).show(s.said('subtracted second'));
    strike(s, bassel, s.said('two and a half hours'));
    s.text('6:30 to 9:00 on the Corniche', { x: 960, y: 860, size: 34, color: 'danger' }).show(
      s.said('waited on the Corniche'),
    );
  },

  // Scene 5: The inverse function
  (s) => {
    s.text('The inverse function', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    s.math('y = 2x + 5', { x: 960, y: 210, size: 40, color: 'muted' }).show(0);
    const y = 340;
    const at = s.said('Start with the output y');
    machine(s, y, at, ['- 5', '\\div 2'], { color: 'skyDeep' });
    s.math('y', { x: 560, y, size: 52, color: 'skyDeep' }).show(at);
    s.math('x', { x: 1360, y, size: 52, color: 'skyDeep' }).show(at);
    s.math('y - 5', { x: 960, y: 440, size: 36, color: 'skyDeep' }).show(s.said('subtract five'));
    s.math('\\dfrac{y - 5}{2}', { x: 1360, y: 450, size: 36, color: 'skyDeep' }).show(
      s.said('then divide by two'),
    );
    const eq = s.math('x = \\dfrac{y - 5}{2}', { x: 960, y: 575, size: 54 });
    const so = s.said('So x equals');
    eq.show(so);
    s.underline(eq).draw(so + 0.6, 0.4);
    s.text('reverse equation', { x: 1150, y: 575, size: 30, color: 'muted', anchor: 'left' }).show(
      so,
    );
    two(
      s,
      ['y = 31:\\ x = \\dfrac{31 - 5}{2}', '= 13'],
      { x: 960, y: 715, size: 42 },
      s.said('For the message thirty-one'),
      s.said('is thirteen'),
    );
    s.math('13 \\times 2 + 5 = 31', { x: 960, y: 830, size: 40, color: 'muted' }).show(
      s.said('Check it forwards'),
    );
  },

  // Scene 6: Find the function from a table
  (s) => {
    s.text('Find the function', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const COLS = [800, 1000, 1200, 1400];
    const name = (t, y, color, at) =>
      s.math(t, { x: 640, y, size: 38, color, anchor: 'right' }).show(at);
    name('x', 230, 'ink', 0);
    name('y', 390, 'ink', 0);
    tableLines(s, 560, 1460, 690, 190, 285, 425, 0);
    [1, 2, 3, 4].forEach((x, i) => s.math(String(x), { x: COLS[i], y: 230, size: 40 }).show(0));
    ['One gives three', 'two gives ten', 'three gives seventeen', 'four gives twenty-four'].forEach(
      (words, i) =>
        s.math(String(newCode(i + 1)), { x: COLS[i], y: 390, size: 40 }).show(s.said(words)),
    );
    const up = s.said('go up by seven');
    [0, 1, 2].forEach((i) => hop(s, COLS[i], COLS[i + 1], 362, '$+7$', up + 0.3 * i));
    const sev = s.said('Seven x gives');
    name('7x', 490, 'skyDeep', sev);
    [1, 2, 3, 4].forEach((x, i) =>
      s.math(String(7 * x), { x: COLS[i], y: 490, size: 40, color: 'skyDeep' }).show(sev + 0.4 * i),
    );
    const less = s.said('four less');
    [0, 1, 2, 3].forEach((i) =>
      s.math('-4', { x: COLS[i], y: 572, size: 36, color: 'brassDeep' }).show(less + 0.2 * i),
    );
    two(
      s,
      ['y =', '7x - 4'],
      { x: 960, y: 670, size: 52, color: 'success' },
      s.said('So the new function'),
      s.said('seven x minus four'),
    );
    const guess = s.text('Bassel: $y = 7x + 3$, so $1 \\to 10$', {
      x: 960,
      y: 790,
      size: 38,
      color: 'danger',
    });
    guess.show(s.said('Bassel guessed'));
    strike(s, guess, s.said('fails on the first line'));
  },

  // Scene 7: Order and powers
  (s) => {
    s.text('Order and powers', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    s.text('$+\\,5$ then $\\times 2$:  $y = 2(x + 5)$', { x: 960, y: 220, size: 38 }).show(
      s.said('Add five first'),
    );
    s.text('square then $+\\,4$:  $y = x^2 + 4$', { x: 780, y: 320, size: 38 }).show(
      s.said('square then add four'),
    );
    s.math('3 \\to 13', { x: 1260, y: 320, size: 38, color: 'success' }).show(
      s.said('three gives thirteen'),
    );
    s.text('$+\\,4$ then square:  $y = (x + 4)^2$', { x: 780, y: 410, size: 38 }).show(
      s.said('Add four first, then square'),
    );
    s.math('3 \\to 49', { x: 1260, y: 410, size: 38, color: 'success' }).show(
      s.said('three gives forty-nine'),
    );
    two(
      s,
      ['x^2 + 4 = 29,', '\\ x^2 = 25'],
      { x: 960, y: 535, size: 44 },
      s.said('Backwards from'),
      s.said('to get twenty-five'),
    );
    const sq = s.said('Five squared and negative');
    s.math('5^2 = 25', { x: 760, y: 635, size: 42 }).show(sq);
    s.math('(-5)^2 = 25', { x: 1160, y: 635, size: 42 }).show(sq + 1.0);
    s.text('$x = 5$ or $x = -5$', { x: 960, y: 735, size: 40 }).show(
      s.said('two inputs give the same output'),
    );
    s.text('Positive inputs only: $x = 5$', { x: 960, y: 840, size: 38, color: 'success' }).show(
      s.said('unless the inputs must be positive'),
    );
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['A function gives each input exactly one output.', 'a function turns every input'],
      ['Forwards in order; backwards with inverse steps, last step first.', 'Run its machine'],
      ['Show it as an equation, a table of values or a mapping diagram.', 'Show it as an'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      const y = 230 + i * 110;
      s.dot(214, y, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 240, y, anchor: 'left', size: 36 }).show(at, 0.3);
    });
    const turn = s.said('Now it is your turn');
    list.hide(turn - 0.4, 0.3);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 330, w: 1300, h: 220, radius: 28, color: 'line', stroke: 2 });
    s.text('Your turn: Bassel codes with $\\times 3$, then $-4$.', {
      parent: card,
      x: 960,
      y: 295,
      size: 36,
    });
    s.text('His message is 38. What did he code?', { parent: card, x: 960, y: 360, size: 36 });
    card.show(turn, 0.4);
    s.compassArc(1560, 260, 30, s.said('pause the video'), 0.6);
    two(
      s,
      ['38 + 4 =', '42'],
      { x: 960, y: 540, size: 46 },
      s.said('Add four to get'),
      s.said('forty-two'),
    );
    two(
      s,
      ['42 \\div 3 =', '14'],
      { x: 960, y: 640, size: 46 },
      s.said('then divide by three'),
      s.said('to get fourteen'),
    );
    const yes = s.said('fourteen sandwiches');
    s.text('14 sandwiches, at the Nile at 9:00', {
      x: 940,
      y: 770,
      size: 40,
      color: 'success',
    }).show(yes);
    tick(s, 1290, 770, yes + 0.4);
  },
]);
