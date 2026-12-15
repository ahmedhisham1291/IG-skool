/* Scenes for "Constructing expressions" (Year 8, lesson 2.1). One function per scene of
 * script.md; a step that goes with words takes its time from them (s.said), so it appears when
 * the voice says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */

// Bars that make an expression visible: an n bar is a tile box, a number is a white block.
const nBar = (s, cx, y, w = 300, o = {}) =>
  s.box({
    x: cx,
    y,
    w,
    h: 70,
    radius: 12,
    color: 'skyDeep',
    fill: 'tile',
    label: 'n',
    size: 44,
    ...o,
  });
const numBlock = (s, v, cx, y, w, o = {}) =>
  s.box({
    x: cx,
    y,
    w,
    h: 70,
    radius: 12,
    color: 'brassDeep',
    fill: 'surface',
    label: String(v),
    size: 40,
    ...o,
  });
const tick = (s, x, y, t) =>
  s
    .path(`M ${x - 14} ${y} L ${x - 4} ${y + 11} L ${x + 16} ${y - 13}`, {
      color: 'success',
      width: 4,
    })
    .draw(t, 0.3);

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Constructing expressions', { x: 960, y: 140, font: 'jost', size: 60 }).show(0);
    s.line(760, 200, 1160, 200, { color: 'brass', width: 3 }).draw(0.3, 0.6, 'out');
    const xs = [360, 660, 960, 1260, 1560];
    [
      ['Your number', 'Think of a number'],
      ['Double it', 'Double it'],
      ['Add 10', 'Add ten'],
      ['Halve it', 'Halve the answer'],
      ['Take away your number', 'Now take away'],
    ].forEach(([label, words], i) =>
      s.text(label, { x: xs[i], y: 300, size: 30, color: 'muted' }).show(s.said(words)),
    );
    const chain = (vals, y, start, five) => {
      vals.forEach((v, i) =>
        s.text(String(v), { x: xs[i], y, font: 'jost', size: 56 }).show(start + i * 0.5),
      );
      s.text('5', { x: xs[4], y, font: 'jost', size: 56, color: 'success' }).show(five);
    };
    chain([17, 34, 44, 22], 430, s.said('Adham picked seventeen'), s.said('He got five'));
    chain([1000, 2000, 2010, 1005], 570, s.said('He tries one thousand'), s.said('Five again'));
    s.text('?', { x: 960, y: 740, font: 'jost', size: 120, color: 'brassDeep' }).show(
      s.said('Is Jana magic'),
      0.4,
    );
  },

  // Scene 2: A letter for the unknown
  (s) => {
    const q = s.box({ x: 960, y: 290, w: 160, h: 120, radius: 20, label: '?', size: 64 }).show(0);
    s.text("Adham's number", { x: 960, y: 395, size: 30, color: 'muted' }).show(0);
    const named = s.said('she calls it n');
    q.hide(named, 0.2);
    s.box({
      x: 960,
      y: 290,
      w: 160,
      h: 120,
      radius: 20,
      color: 'skyDeep',
      label: 'n',
      size: 64,
    }).show(named);
    s.text('variable', { x: 1180, y: 290, anchor: 'left', size: 36, color: 'skyDeep' }).show(
      s.said('is a variable'),
    );
    s.math('2 \\times n = 2n', { x: 960, y: 500, size: 60 }).show(s.said('Two times n'));
    const e = s.math(['2', 'n', '+ 10'], { x: 960, y: 670, size: 96, gap: 0.12 });
    e.part(0).show(s.said('Now we have'));
    e.part(1).show(s.said('Now we have'));
    e.part(2).show(s.said('two n plus ten'));
    const terms = s.said('two terms');
    const b0 = s.bounds(e.part(0));
    const b1 = s.bounds(e.part(1));
    const b2 = s.bounds(e.part(2));
    [
      [b0.x, b1.x2],
      [b2.x + 60, b2.x2],
    ].forEach(([x1, x2], i) => {
      s.brace(x1, x2, 740).draw(terms + i * 0.4, 0.4);
      s.text('term', { x: (x1 + x2) / 2, y: 800, size: 32, color: 'skyDeep' }).show(
        terms + i * 0.4,
      );
    });
    const coef = s.said('is the coefficient');
    e.part(0).color(coef, 'brassDeep');
    s.text('coefficient', { x: 580, y: 670, size: 36, color: 'brassDeep' }).show(coef);
    s.text('constant', { x: 1340, y: 670, size: 36, color: 'muted' }).show(
      s.said('it is a constant'),
    );
    s.text('No = sign, so nothing to solve', { x: 960, y: 900, size: 34, color: 'muted' }).show(
      s.said('no equals sign'),
    );
  },

  // Scene 3: Order and brackets
  (s) => {
    const machine = (y, steps, result) => {
      const g = s.group();
      s.box({
        parent: g,
        x: 300,
        y,
        w: 110,
        h: 90,
        radius: 14,
        color: 'skyDeep',
        label: 'n',
        size: 48,
      });
      steps.forEach((st, i) => {
        const x = 620 + i * 300;
        s.line(x - 245, y, x - 85, y, { parent: g, color: 'line', width: 3 });
        s.box({ parent: g, x, y, w: 160, h: 90, radius: 14, label: st, size: 44 });
      });
      s.line(1135, y, 1235, y, { parent: g, color: 'line', width: 3 });
      return { g, result };
    };
    const top = machine(300, ['\\times 2', '+ 10']);
    const low = machine(560, ['+ 10', '\\times 2']);
    top.g.show(0);
    low.g.show(0);
    s.math('2n + 10', { x: 1290, y: 300, anchor: 'left', size: 60 }).show(
      s.said('gives two n plus ten'),
    );
    const br = s
      .math('2(n + 10)', { x: 1290, y: 560, anchor: 'left', size: 60 })
      .show(s.said('you need brackets'));
    const three = s.said('Try n equals three');
    s.text('n = 3', { x: 300, y: 380, size: 32, color: 'muted' }).show(three);
    s.text('n = 3', { x: 300, y: 640, size: 32, color: 'muted' }).show(three);
    const val = (v, x, y, t) => s.text(String(v), { x, y, font: 'jost', size: 48 }).show(t);
    val(6, 620, 390, s.said('Two n plus ten is'));
    const v16 = val(16, 920, 390, s.said('is sixteen'));
    val(13, 620, 650, s.said('Two times thirteen'));
    const v26 = val(26, 920, 650, s.said('twenty-six'));
    const diff = s.said('Different answers');
    s.ringAround(v16, { color: 'danger', pad: 12 }).draw(diff, 0.4);
    s.ringAround(v26, { color: 'danger', pad: 12 }).draw(diff + 0.3, 0.4);
    [
      ['Brackets', 'Brackets first', 430],
      ['Indices', 'then indices', 700],
      ['Divide and multiply', 'Then divide and multiply', 1020],
      ['Add and subtract', 'Then add and subtract', 1390],
    ].forEach(([label, words, x], i) => {
      const t = s.said(words);
      s.text(`${i + 1}. ${label}`, { x, y: 760, size: 34 }).show(t);
    });
    s.boxAround(br, { pad: 12 }).draw(s.said('Brackets show what must happen first'), 0.5);
  },

  // Scene 4: Halving and fractions
  (s) => {
    const bar = s.group();
    [
      nBar(s, 740, 240, 300, { parent: bar }),
      nBar(s, 1040, 240, 300, { parent: bar }),
      numBlock(s, 10, 1260, 240, 140, { parent: bar }),
    ].forEach(() => {});
    bar.show(0);
    const f = s.math(['\\dfrac{2n + 10}{2}', '= n + 5'], { x: 640, y: 440, size: 64 });
    f.part(0).show(s.said('all over two'));
    s.text('Adham', { x: 1340, y: 360, size: 30, color: 'muted' }).show(s.said('Adham writes'));
    s.math('2n + 10 \\div 2', { x: 1340, y: 430, size: 56 }).show(s.said('Adham writes'));
    s.math('= 2n + 5', { x: 1340, y: 520, size: 56, color: 'danger' }).show(
      s.said('His version is'),
    );
    s.math('2 \\times 1000 + 5 = 2005', { x: 1340, y: 610, size: 48, color: 'danger' }).show(
      s.said('two thousand and five'),
    );
    const whole = s.said('Halving the whole thing');
    f.part(1).color(whole, 'success').show(whole);
    [640, 730].forEach((y) => {
      nBar(s, 450, y, 300).show(whole + 0.3);
      numBlock(s, 5, 635, y, 70).show(whole + 0.3);
    });
    s.text('Equivalent: equal for every value of n', { x: 960, y: 850, size: 36 }).show(
      s.said('equivalent expressions'),
    );
    s.math('\\dfrac{n}{2} = \\tfrac{1}{2}n', { x: 1340, y: 720, size: 56 }).show(
      s.said('A half of n'),
    );
  },

  // Scene 5: Linear or not
  (s) => {
    s.text('Linear', { x: 600, y: 230, font: 'jost', size: 48, color: 'success' }).show(0);
    s.text('Not linear', { x: 1320, y: 230, font: 'jost', size: 48, color: 'danger' }).show(0);
    s.math('2n + 10', { x: 600, y: 330, size: 52 }).show(s.said('In two n plus ten'));
    s.math('\\dfrac{n}{3}', { x: 600, y: 440, size: 52 }).show(s.said('or n over three'));
    s.math('n \\times n = n^2', { x: 1320, y: 330, size: 52 }).show(s.said('n times n'));
    s.math('n^3', { x: 1320, y: 420, size: 52 }).show(s.said('Neither is n cubed'));
    s.math('\\sqrt{n} + 5', { x: 1320, y: 500, size: 52 }).show(s.said('the square root of n'));
    const careful = s.said('N plus n is two n');
    nBar(s, 635, 640, 150).show(careful);
    nBar(s, 785, 640, 150).show(careful + 0.3);
    s.math(['n + n = 2n', '\\ne n^2'], { x: 710, y: 730, size: 44 }).part(0).show(careful);
    s.rect(1180, 560, 150, 150, { color: 'skyDeep', width: 3 }).show(careful + 0.5);
    s.math('n^2', { x: 1385, y: 635, size: 44, color: 'skyDeep' }).show(careful + 0.5);
    const five = s.said('Try n equals five');
    s.tiles({ x: 1180, y: 560, rows: 5, cols: 5, size: 30, fill: 'tile', t: five, dur: 1 });
    s.math('2n = 10', { x: 710, y: 820, size: 48 }).show(s.said('Two n is ten'));
    s.math('n^2 = 25', { x: 1255, y: 820, size: 48 }).show(s.said('is twenty-five'));
  },

  // Scene 6: Several letters and shapes
  (s) => {
    const costs = s.group();
    s.text('sandwich: s pounds', { parent: costs, x: 600, y: 230, size: 40 });
    s.text('juice: j pounds', { parent: costs, x: 1320, y: 230, size: 40 });
    costs.show(0);
    const total = s
      .math('3s + 2j', { x: 960, y: 340, size: 80 })
      .show(s.said('three s plus two j'));
    const terms = s
      .text('in terms of s and j', { x: 960, y: 430, size: 34, color: 'muted' })
      .show(s.said('is in terms of s and j'));
    const photo = s.said('Now a class photo');
    [costs, total, terms].forEach((g) => g.hide(photo - 0.4, 0.3));
    // 24 px for each unit at x = 5: x + 4 = 9 units wide, 3x = 15 units high.
    s.rect(340, 330, 216, 360, { color: 'ink', width: 3, fill: 'tile' }).show(photo);
    s.math('x + 4', { x: 448, y: 730, size: 44 }).show(photo + 0.3);
    s.math('3x', { x: 280, y: 510, size: 44 }).show(photo + 0.3);
    const p = s.math(['P = (x + 4) + 3x + (x + 4) + 3x', '= 8x + 8'], {
      x: 1140,
      y: 360,
      size: 44,
    });
    p.part(0).show(s.said('The perimeter adds'));
    p.part(1).show(s.said('to get eight x plus eight'));
    const a = s.math(['A = 3x(x + 4)', '= 3x^2 + 12x'], { x: 1140, y: 500, size: 44 });
    a.part(0).show(s.said('The area is'));
    a.part(1).show(s.said('three x squared plus twelve x'));
    s.math('x = 5', { x: 1140, y: 630, size: 44, color: 'skyDeep' }).show(
      s.said('Check with x equals five'),
    );
    s.math('\\text{sides } 9 \\text{ and } 15', { x: 1140, y: 710, size: 40 }).show(
      s.said('The sides are'),
    );
    s.math('P = 9 + 15 + 9 + 15 = 48', { x: 1140, y: 790, size: 40 }).show(
      s.said('The perimeter is forty-eight'),
    );
    const same = s.said('is forty-eight too');
    s.math('8 \\times 5 + 8 = 48', { x: 1140, y: 870, size: 40, color: 'success' }).show(same);
    tick(s, 1320, 870, same + 0.3);
  },

  // Scene 7: Jana's secret
  (s) => {
    const ys = [260, 380, 500, 620];
    ['Start', 'Double, add 10', 'Halve it', 'Take away your number'].forEach((t, i) =>
      s.text(t, { x: 260, y: ys[i], anchor: 'left', size: 34, color: 'muted' }).show(0),
    );
    s.math('n', { x: 760, y: ys[0], anchor: 'left', size: 56 }).show(s.said('Start with n'));
    s.math('2n + 10', { x: 760, y: ys[1], anchor: 'left', size: 56 }).show(
      s.said('two n plus ten'),
    );
    s.math('n + 5', { x: 760, y: ys[2], anchor: 'left', size: 56 }).show(s.said('Halve it'));
    const last = s.math(['n + 5 - n', '= 5'], { x: 760, y: ys[3], anchor: 'left', size: 56 });
    const minus = s.said('minus n');
    last.part(0).show(minus);
    const nb = nBar(s, 1310, ys[3], 200).show(minus);
    numBlock(s, 5, 1450, ys[3], 70).show(minus);
    const cancel = s.said('The n cancels out');
    s.cross(nb, cancel);
    last.part(1).color(cancel, 'success').show(s.said('Five is left'));
    s.text('1 000 000  →  5', { x: 960, y: 770, font: 'jost', size: 48, color: 'muted' }).show(
      s.said('Still five'),
    );
    s.math('\\dfrac{2n + 20}{2} - n = 10', { x: 960, y: 900, size: 52 }).show(
      s.said('Add twenty instead'),
    );
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['A letter stands for an unknown number', 'A letter stands'],
      ['Brackets: this step comes first', 'Use brackets'],
      ['Equivalent expressions: equal for every value', 'Equivalent expressions'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      const y = 240 + i * 120;
      s.dot(574, y, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 600, y, anchor: 'left', size: 36 }).show(at, 0.3);
    });
    const turn = s.said('Your turn');
    list.hide(turn - 0.4, 0.3);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 320, w: 1100, h: 240, radius: 28, color: 'line', stroke: 2 });
    [
      ['(a) one third of x, plus 6', 270],
      ['(b) x plus 6, all divided by 3', 330],
      ['Find both when x = 9.', 390],
    ].forEach(([t, y]) => s.text(t, { parent: card, x: 960, y, size: 36 }));
    card.show(turn, 0.4);
    s.compassArc(960, 500, 30, s.said('Pause the video'), 0.6);
    const a = s.math(['\\dfrac{x}{3} + 6', '= 3 + 6 = 9'], { x: 960, y: 640, size: 52 });
    a.part(0).show(s.said('x over three'));
    a.part(1).color(s.said('is nine', 2), 'success').show(s.said('is nine', 2));
    const b = s.math(['\\dfrac{x + 6}{3}', '= \\dfrac{15}{3} = 5'], { x: 960, y: 780, size: 52 });
    b.part(0).show(s.said('x plus six, over three'));
    b.part(1).color(s.said('is five'), 'success').show(s.said('is five'));
    s.text('Same steps, different order, different answers', {
      x: 960,
      y: 900,
      size: 34,
      color: 'muted',
    }).show(s.said('Same steps'));
  },
]);
