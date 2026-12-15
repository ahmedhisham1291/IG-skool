/* Scenes for "Representing functions" (Year 8, lesson 9.4). One function per scene of
 * script.md; a step that goes with words takes its time from them (s.said), so it appears when
 * the voice says them. Number lines and mapping arrows are placed from the values they show.
 * Rendered by tooling/lesson-video. */
/* global lessonVideo */

// An operation box of the machine, centred on x, y.
const opBox = (s, label, x, y, o = {}) =>
  s.box({ x, y, w: 150, h: 84, radius: 20, stroke: 3, size: 46, label, ...o });

// A left-to-right arrow between two x positions on one row.
const rowArrow = (s, x1, x2, y, o = {}) => s.arrow(`M ${x1} ${y} L ${x2} ${y}`, { width: 3, ...o });

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('A secret rule', { x: 960, y: 150, font: 'jost', size: 52 }).show(0, 0.4);
    s.rect(800, 270, 320, 400, { radius: 28, width: 3 }).draw(0, 0.6);
    [
      ['2 \\to 7', 'She types two', 380],
      ['5 \\to 16', 'She types five', 470],
      ['10 \\to 31', 'She types ten', 560],
    ].forEach(([m, words, y]) => s.math(m, { x: 960, y, size: 52 }).show(s.said(words)));
    s.text('?', { x: 1240, y: 470, font: 'jost', size: 96, color: 'brassDeep' }).pop(
      s.said('Can you find the rule'),
    );
    s.text('function', { x: 960, y: 720, font: 'jost', size: 48, color: 'skyDeep' }).show(
      s.said('called a function'),
    );
    s.text('one input, one output', { x: 960, y: 790, size: 36, color: 'muted' }).show(
      s.said('exactly one number out'),
    );
  },

  // Scene 2: A function machine
  (s) => {
    s.text('input', { x: 600, y: 210, size: 30, color: 'muted' }).show(0, 0.3);
    s.text('output', { x: 1340, y: 210, size: 30, color: 'muted' }).show(0, 0.3);
    opBox(s, '\\times 3', 800, 300).show(0, 0.3);
    opBox(s, '+ 1', 1180, 300).show(0, 0.3);
    [
      [640, 715],
      [885, 950],
      [1030, 1095],
      [1265, 1300],
    ].forEach(([a, b]) => rowArrow(s, a, b, 300, { color: 'muted' }).draw(0, 0.4));
    s.math('5', { x: 600, y: 300, size: 56 }).show(s.said('Put in five'));
    s.math('15', { x: 990, y: 300, size: 52 }).show(s.said('is fifteen'));
    s.math('16', { x: 1340, y: 300, size: 56, color: 'success' }).show(s.said('is sixteen'));
    s.math('x', { x: 600, y: 440, size: 52 }).show(s.said('Follow a letter x'));
    s.math('3x', { x: 990, y: 440, size: 48 }).show(s.said('It becomes three x'));
    s.math('3x + 1', { x: 1320, y: 440, size: 48 }).show(s.said('then three x plus one'));
    s.math('y = 3x + 1', { x: 960, y: 570, size: 64 }).show(s.said('So we write'));
    s.math('x \\to 3x + 1', { x: 960, y: 660, size: 60, color: 'brassDeep' }).show(
      s.said('with an arrow'),
    );
    const addFirst = s.math(['5 + 1 = 6,', '\\; 6 \\times 3 = 18'], {
      x: 960,
      y: 760,
      size: 44,
      color: 'skyDeep',
    });
    addFirst.part(0).show(s.said('Add one first'));
    addFirst.part(1).show(s.said('five becomes eighteen'));
    s.math('y = 3(x + 1)', { x: 960, y: 840, size: 48, color: 'skyDeep' }).show(
      s.said('That machine is'),
    );
  },

  // Scene 3: Run it backwards
  (s) => {
    s.text('forwards', { x: 960, y: 190, size: 30, color: 'muted' }).show(0, 0.3);
    opBox(s, '\\times 3', 800, 270).show(0, 0.3);
    opBox(s, '+ 1', 1180, 270).show(0, 0.3);
    s.math('?', { x: 600, y: 270, size: 56, color: 'muted' }).show(0, 0.3);
    s.math('22', { x: 1340, y: 270, size: 56 }).show(0, 0.3);
    [
      [640, 715],
      [885, 1095],
      [1265, 1300],
    ].forEach(([a, b]) => rowArrow(s, a, b, 270, { color: 'muted' }).draw(0, 0.4));
    const back = s.said('Run the machine backwards');
    s.text('backwards: undo the last step first', {
      x: 960,
      y: 410,
      size: 32,
      color: 'skyDeep',
    }).show(back);
    s.math('22', { x: 1340, y: 500, size: 56, color: 'skyDeep' }).show(back);
    const undoAdd = s.said('so take one away');
    opBox(s, '- 1', 1180, 500, { color: 'skyDeep' }).show(undoAdd);
    rowArrow(s, 1300, 1265, 500, { color: 'skyDeep' }).draw(undoAdd, 0.4);
    s.math('21', { x: 990, y: 500, size: 52, color: 'skyDeep' }).show(s.said('is twenty-one'));
    rowArrow(s, 1095, 1030, 500, { color: 'skyDeep' }).draw(
      s.said('Twenty-two minus one is twenty-one'),
      0.3,
    );
    const undoMul = s.said('Then undo times three');
    opBox(s, '\\div 3', 800, 500, { color: 'skyDeep' }).show(undoMul);
    rowArrow(s, 950, 885, 500, { color: 'skyDeep' }).draw(undoMul, 0.3);
    const seven = s.said('Twenty-one divided by three is seven');
    rowArrow(s, 715, 650, 500, { color: 'skyDeep' }).draw(seven, 0.4);
    s.math('7', { x: 610, y: 500, size: 64, color: 'success' }).show(s.said('is seven'));
    s.math('7 \\times 3 + 1 = 22', { x: 960, y: 690, size: 52, color: 'muted' }).show(
      s.said('Check'),
    );
  },

  // Scene 4: Mapping diagrams and tables
  (s) => {
    s.math('y = 3x + 1', { x: 960, y: 150, size: 52, color: 'brassDeep' }).show(0, 0.3);
    const top = s.numberLine({
      x1: 620,
      x2: 1300,
      y: 300,
      min: 0,
      max: 14,
      labelSize: 28,
      labelGap: -40,
    });
    const bot = s.numberLine({
      x1: 620,
      x2: 1300,
      y: 540,
      min: 0,
      max: 14,
      labelSize: 28,
      labelGap: 44,
    });
    top.group.show(0, 0.3);
    bot.group.show(0, 0.3);
    s.text('inputs', { x: 560, y: 220, size: 28, color: 'muted', anchor: 'right' }).show(0, 0.3);
    s.text('outputs', { x: 560, y: 620, size: 28, color: 'muted', anchor: 'right' }).show(0, 0.3);
    const words = [
      'Zero goes to one',
      'One goes to four',
      'Two goes to seven',
      'Three goes to ten',
      'Four goes to thirteen',
    ];
    words.forEach((w, x) => {
      const y = 3 * x + 1;
      const at = s.said(w);
      const ax = top.xOf(x);
      const bx = bot.xOf(y);
      // The arrow runs from 14 px below the input point to 14 px above the output point.
      const len = Math.hypot(bx - ax, 240);
      const ux = (bx - ax) / len;
      const uy = 240 / len;
      s.dot(ax, 300, { r: 8 }).show(at);
      s.arrow(`M ${ax + ux * 14} ${300 + uy * 14} L ${bx - ux * 14} ${540 - uy * 14}`, {
        color: 'skyDeep',
        width: 3,
        head: 14,
      }).draw(at, 0.5);
      s.dot(bx, 540, { r: 8, color: 'brassDeep' }).show(at + 0.5);
    });
    s.text('mapping diagram', { x: 1360, y: 420, size: 30, color: 'muted', anchor: 'left' }).show(
      s.said('This is a mapping diagram'),
    );
    const tab = s.said('table of values');
    const cols = [0, 1, 2, 3, 4];
    const cx = (i) => 790 + i * 110;
    s.math('x', { x: 680, y: 690, size: 40 }).show(tab);
    s.math('y', { x: 680, y: 760, size: 40 }).show(tab);
    s.line(620, 725, 1300, 725, { color: 'line', width: 2, layer: 'under' }).draw(tab, 0.4);
    s.line(730, 660, 730, 790, { color: 'line', width: 2, layer: 'under' }).draw(tab, 0.4);
    cols.forEach((x, i) => {
      s.math(String(x), { x: cx(i), y: 690, size: 40 }).show(tab + 0.1 * i);
      s.math(String(3 * x + 1), { x: cx(i), y: 760, size: 40, color: 'brassDeep' }).show(
        tab + 0.1 * i,
      );
    });
    const up = s.said('They go up by three');
    for (let i = 0; i < 4; i += 1) {
      s.text('+3', { x: cx(i) + 55, y: 800, size: 26, color: 'success' }).show(up + 0.15 * i);
    }
  },

  // Scene 5: Find the function from a table
  (s) => {
    const cx = (i) => 860 + i * 140;
    s.math('x', { x: 700, y: 300, size: 48 }).show(0, 0.3);
    s.math('y', { x: 700, y: 400, size: 48 }).show(0, 0.3);
    s.line(640, 350, 1360, 350, { color: 'line', width: 2, layer: 'under' }).draw(0, 0.4);
    s.line(770, 250, 770, 450, { color: 'line', width: 2, layer: 'under' }).draw(0, 0.4);
    const ins = s.said('The inputs are one');
    const outs = s.said('The outputs are two');
    [1, 2, 3, 4].forEach((x, i) => {
      s.math(String(x), { x: cx(i), y: 300, size: 48 }).show(ins + 0.2 * i);
      s.math(String(5 * x - 3), { x: cx(i), y: 400, size: 48 }).show(outs + 0.3 * i);
    });
    const up = s.said('The outputs go up by five');
    for (let i = 0; i < 3; i += 1) {
      const a = cx(i) + 20;
      const b = cx(i + 1) - 20;
      s.path(`M ${a} 440 Q ${(a + b) / 2} 480 ${b} 440`, { color: 'brass', width: 3 }).draw(
        up + 0.2 * i,
        0.4,
      );
      s.text('+5', { x: (a + b) / 2, y: 500, size: 28, color: 'brassDeep' }).show(up + 0.2 * i);
    }
    s.math('5x', { x: 700, y: 570, size: 44, color: 'skyDeep' }).show(
      s.said('So start with five x'),
    );
    const fx = s.said('Five x gives five');
    [1, 2, 3, 4].forEach((x, i) => {
      s.math(String(5 * x), { x: cx(i), y: 570, size: 44, color: 'skyDeep' }).show(fx + 0.3 * i);
    });
    const less = s.said('Each output is three less');
    [0, 1, 2, 3].forEach((i) => {
      s.math('-3', { x: cx(i), y: 625, size: 32, color: 'success' }).show(less + 0.1 * i);
    });
    s.math('y = 5x - 3', { x: 860, y: 700, size: 56, color: 'success' }).show(
      s.said('So y equals five x minus three'),
    );
    s.math('5 \\times 4 - 3 = 17', { x: 860, y: 780, size: 40, color: 'muted' }).show(
      s.said('Five fours are twenty'),
    );
    const wrong = s.said('Do not just add the first output');
    const w = s.math('y = 5x + 2', { x: 1240, y: 700, size: 48, color: 'danger' }).show(wrong);
    const wb = s.bounds(w);
    s.cross({ cx: wb.x2 + 40, cy: wb.cy, w: 36, h: 36 }, s.said('plus two is wrong'), {
      r: 18,
      width: 4,
    });
  },

  // Scene 6: More forms
  (s) => {
    const rows = [
      { f: 'y = 2(x + 3)', y: 300 },
      { f: 'y = \\frac{x}{2} - 1', y: 470 },
      { f: 'y = x^2', y: 620 },
    ];
    rows.forEach((r) =>
      s.math(r.f, { x: 600, y: r.y, size: 52, color: 'brassDeep', anchor: 'left' }).show(0, 0.3),
    );
    s.text('the order of the steps', { x: 960, y: 190, size: 36, color: 'muted' }).show(
      s.said('tells you the order'),
    );
    s.text('bracket first', { x: 600, y: 365, size: 28, color: 'muted', anchor: 'left' }).show(
      s.said('The bracket comes first'),
    );
    const bracket = s.math(['4 + 3', '= 7'], { x: 980, y: 300, size: 48, anchor: 'left' });
    bracket.part(0).show(s.said('Four plus three is seven'));
    bracket.part(1).show(s.said('three is seven'));
    const times = s.math(['7 \\times 2', '= 14'], {
      x: 1250,
      y: 300,
      size: 48,
      color: 'success',
      anchor: 'left',
    });
    times.part(0).show(s.said('seven times two is fourteen'));
    times.part(1).show(s.said('two is fourteen'));
    s.text('divide first', { x: 600, y: 545, size: 28, color: 'muted', anchor: 'left' }).show(
      s.said('Divide first'),
    );
    const halve = s.math(['10 \\div 2', '= 5'], { x: 980, y: 470, size: 48, anchor: 'left' });
    halve.part(0).show(s.said('Ten over two is five'));
    halve.part(1).show(s.said('two is five'));
    const less = s.math(['5 - 1', '= 4'], {
      x: 1250,
      y: 470,
      size: 48,
      color: 'success',
      anchor: 'left',
    });
    less.part(0).show(s.said('minus one is four'));
    less.part(1).show(s.said('one is four'));
    s.math('3 \\to 9', { x: 1100, y: 620, size: 48 }).show(s.said('Three squared is nine'));
    s.math('-3 \\to 9', { x: 1100, y: 710, size: 48 }).show(s.said('Negative three squared'));
    s.text('two inputs, the same output', {
      x: 1300,
      y: 665,
      size: 28,
      color: 'skyDeep',
      anchor: 'left',
    }).show(s.said('Two inputs can give'));
    s.text('but one output for each input', { x: 960, y: 790, size: 32, color: 'muted' }).show(
      s.said('But each input still'),
    );
  },

  // Scene 7: Two pairs and the inverse
  (s) => {
    const pairs = s.group();
    s.math('2 \\to 11', { parent: pairs, x: 800, y: 230, size: 52 });
    s.math('5 \\to 20', { parent: pairs, x: 1120, y: 230, size: 52 });
    pairs.show(0, 0.3);
    const part1 = s.group();
    s.text('input +3', { parent: part1, x: 800, y: 310, size: 32, color: 'skyDeep' }).show(
      s.said('The input goes up by three'),
    );
    s.text('output +9', { parent: part1, x: 1120, y: 310, size: 32, color: 'brassDeep' }).show(
      s.said('The output goes up by nine'),
    );
    s.math('9 \\div 3 = 3', { parent: part1, x: 960, y: 400, size: 48 }).show(s.said('adds three'));
    s.math('3 \\times 2 = 6,\\; 11 - 6 = 5', { parent: part1, x: 960, y: 490, size: 48 }).show(
      s.said('eleven minus six is five'),
    );
    s.math('y = 3x + 5', { parent: part1, x: 960, y: 590, size: 60, color: 'success' }).show(
      s.said('So y equals three x plus five'),
    );
    const inv = s.said('Now the inverse');
    pairs.hide(inv - 0.4, 0.4);
    part1.hide(inv - 0.4, 0.4);
    s.text('the inverse undoes a function', { x: 960, y: 210, size: 34, color: 'muted' }).show(inv);
    s.math('y = 4x - 3', { x: 960, y: 290, size: 56 }).show(s.said('Take y equals four x'));
    const m = s.said('The machine is times four');
    s.math('x', { x: 700, y: 400, size: 48 }).show(m);
    rowArrow(s, 730, 785, 400, { color: 'muted' }).show(m, 0.1).draw(m, 0.3);
    opBox(s, '\\times 4', 870, 400).show(m);
    rowArrow(s, 955, 1005, 400, { color: 'muted' })
      .show(m + 0.3, 0.1)
      .draw(m + 0.3, 0.3);
    opBox(s, '- 3', 1090, 400).show(m + 0.3);
    const iv = s.said('The inverse is plus three');
    s.math('x', { x: 700, y: 520, size: 48, color: 'skyDeep' }).show(iv);
    rowArrow(s, 730, 785, 520, { color: 'skyDeep' }).show(iv, 0.1).draw(iv, 0.3);
    opBox(s, '+ 3', 870, 520, { color: 'skyDeep' }).show(iv);
    const dv = s.said('then divide by four');
    rowArrow(s, 955, 1005, 520, { color: 'skyDeep' }).show(dv, 0.1).draw(dv, 0.3);
    opBox(s, '\\div 4', 1090, 520, { color: 'skyDeep' }).show(dv);
    s.math('x \\to \\frac{x + 3}{4}', { x: 960, y: 650, size: 56, color: 'success' }).show(
      s.said('So x maps to'),
    );
    s.math('5 \\to 17 \\to 5', { x: 960, y: 760, size: 44, color: 'muted' }).show(
      s.said('Five goes to seventeen'),
    );
  },

  // Scene 8: Mistakes and summary
  (s) => {
    const m = s.group();
    s.text('Two mistakes', { parent: m, x: 960, y: 220, font: 'jost', size: 52 }).show(0, 0.3);
    s.math('22 \\xrightarrow{-1} 21 \\xrightarrow{\\div 3} 7', {
      parent: m,
      x: 960,
      y: 350,
      size: 52,
      color: 'success',
    }).show(s.said('undo the last step first'));
    s.math('3x + 1 \\ne 3(x + 1)', { parent: m, x: 960, y: 470, size: 56, color: 'danger' }).show(
      s.said('And keep the order'),
    );
    const sum = s.said('To sum up');
    m.hide(sum - 0.4, 0.4);
    const list = s.group();
    [
      ['Each input gives one output', 'A function turns each input'],
      ['Forwards in order, backwards with inverses', 'Run it forwards in order'],
      ['Mapping diagram or table of values', 'Show it with a mapping diagram'],
      ['The rise in the outputs gives the multiplier', 'Find the multiplier'],
    ].forEach(([t, words], i) => {
      const y = 260 + i * 120;
      const at = s.said(words);
      s.text(t, { parent: list, x: 560, y, anchor: 'left', size: 40 }).show(at);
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
    s.box({ parent: card, x: 960, y: 460, w: 1000, h: 240, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: $1 \\to 4$ and $3 \\to 14$', {
      parent: card,
      x: 960,
      y: 460,
      font: 'jost',
      size: 56,
    });
    card.show(turn, 0.3);
    const pauseAt = s.said('Pause the video');
    const pause = s.group();
    s.line(948, 660, 948, 700, { parent: pause, color: 'muted', width: 6 });
    s.line(972, 660, 972, 700, { parent: pause, color: 'muted', width: 6 });
    pause.show(pauseAt, 0.3);
    s.compassArc(960, 680, 44, pauseAt, 0.6);
  },
]);
