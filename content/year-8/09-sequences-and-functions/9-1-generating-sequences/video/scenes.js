/* Scenes for "Generating sequences" (Year 8, lesson 9.1). One function per scene of script.md; a
 * step that goes with words takes its time from them (s.said), so it appears when the voice says
 * them. Every term shown is computed from its rule below and checked before it is drawn.
 * Rendered by tooling/lesson-video. */
/* global lessonVideo */

// A term in a box; the label is KaTeX.
const term = (s, v, x, y, o = {}) =>
  s.box({ x, y, w: o.w || 130, h: 96, label: String(v), size: 48, ...o });
// A jump between two terms: an arc over (dir -1) or under (dir 1) the boxes, with its label.
// Forward jumps go left to right; a backward jump (x2 < x1) is drawn right to left.
const hop = (s, x1, x2, y, label, o = {}) => {
  const dir = o.dir || -1;
  const side = x2 > x1 ? 1 : -1;
  const mx = (x1 + x2) / 2;
  const g = s.group({ parent: o.parent });
  s.arrow(`M ${x1 + side * 30} ${y} Q ${mx} ${y + dir * 90} ${x2 - side * 30} ${y}`, {
    parent: g,
    color: o.color || 'skyDeep',
    width: 4,
  });
  if (label)
    s.text(label, {
      parent: g,
      x: mx,
      y: y + dir * 82,
      font: 'jost',
      size: 32,
      color: o.color || 'skyDeep',
    });
  return g;
};
// A line of working that replaces the one before it.
const working = (s, lines, x, y, o = {}) => {
  const items = lines.map(([tex, at]) => {
    const it = s.math(tex, { x, y, size: o.size || 40, color: o.color });
    it.show(at);
    return { it, at };
  });
  items.forEach(({ it }, i) => {
    if (i + 1 < items.length) it.hide(items[i + 1].at - 0.3, 0.25);
  });
  return items.map((i) => i.it);
};
const tick = (s, x, y, t) =>
  s
    .path(`M ${x - 14} ${y} L ${x - 4} ${y + 11} L ${x + 16} ${y - 13}`, {
      color: 'success',
      width: 4,
    })
    .draw(t, 0.3);
// Terms of a sequence from a first term and a rule; throws if a drawn value is not the rule's.
const generate = (a, rule, n) => {
  const out = [a];
  while (out.length < n) out.push(rule(out[out.length - 1]));
  return out;
};
const expect = (got, want) => {
  if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`terms ${got} not ${want}`);
};

// Every sequence the video shows, checked against its rule.
expect(
  generate(5, (t) => 2 * t + 1, 4),
  [5, 11, 23, 47],
);
expect(
  generate(3, (t) => t + 1.25, 5),
  [3, 4.25, 5.5, 6.75, 8],
);
expect(
  generate(60, (t) => t - 2.5, 3),
  [60, 57.5, 55],
);
expect(
  generate(4, (t) => t * 3 - 5, 4),
  [4, 7, 16, 43],
);
expect(
  generate(4, (t) => (t - 5) * 3, 3),
  [4, -3, -24],
);
expect(
  generate(2, (t) => t * t + 1, 4),
  [2, 5, 26, 677],
);
expect(
  generate(2, (t) => (t + 1) ** 2, 3),
  [2, 9, 100],
);
expect(
  generate(4, (t) => t * t - 12, 4),
  [4, 4, 4, 4],
);
expect(
  generate(3, (t) => 3 * t - 4, 4),
  [3, 5, 11, 29],
);
expect(
  generate(2, (t) => 3 * t + 1, 4),
  [2, 7, 22, 67],
);
expect(
  generate(47, (t) => t / 2 - 1, 4),
  [47, 22.5, 10.25, 4.125],
);

const X4 = [600, 840, 1080, 1320];

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Generating sequences', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    s.box({ x: 960, y: 400, w: 1100, h: 270, radius: 28, color: 'line', stroke: 2 }).show(0);
    s.text('Family group chat', { x: 960, y: 305, size: 28, color: 'muted' }).show(0);
    [
      ['Yehia: I picked a number.', 'I picked a number', 370],
      ['Double it, add 1. Again and again.', 'doubled it', 425],
      ['My 4th number is 47. What was my 1st?', 'My fourth number', 480],
    ].forEach(([t, words, y]) => s.text(t, { x: 960, y, size: 36 }).show(s.said(words)));
    const at = s.said('My fourth number') + 0.3;
    const xs = [660, 860, 1060, 1260];
    const first = term(s, '?', xs[0], 640).show(at);
    term(s, '?', xs[1], 640).show(at);
    term(s, '?', xs[2], 640).show(at);
    term(s, 47, xs[3], 640, { color: 'brassDeep' }).show(at);
    s.text('Rawan: 10? 3.7? 20?', { x: 700, y: 800, size: 32, color: 'muted' }).show(
      s.said('starts guessing wildly'),
    );
    s.text('Teta: one minute', { x: 1220, y: 800, size: 32 }).show(s.said('asks for one minute'));
    first.pulse(s.said('beat Teta'));
  },

  // Scene 2: Term-to-term rules
  (s) => {
    s.text('Term-to-term rules', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const xs = [600, 820, 1040, 1260, 1480];
    const y1 = 330;
    s.text('Mint plant (cm)', { x: 120, y: y1, anchor: 'left', size: 30, color: 'muted' }).show(
      s.said("Rawan's mint plant"),
    );
    const plant = ['3', '4\\tfrac{1}{4}', '5\\tfrac{1}{2}', '6\\tfrac{3}{4}', '8'];
    const said = [
      'The first term is three',
      'four and a quarter',
      'five and a half',
      'six and three quarters',
      'and eight',
    ];
    plant.forEach((v, i) => {
      const at = s.said(said[i]);
      term(s, v, xs[i], y1, { w: 160 }).show(at);
      if (i > 0) hop(s, xs[i - 1], xs[i], y1 - 50, '$+1\\tfrac{1}{4}$').show(at);
    });
    s.text('1st term', { x: xs[0], y: y1 + 80, size: 28, color: 'muted' }).show(
      s.said('The first term is three') + 0.3,
    );
    s.text('Rule: add $1\\tfrac{1}{4}$', { x: 1040, y: y1 + 90, size: 34 }).show(
      s.said('the rule is add one and a quarter'),
    );
    const gen = s.text('Generate: first term + rule', { x: 960, y: 540, size: 38, font: 'jost' });
    const g = s.said('called generating');
    gen.show(g);
    s.underline(gen).draw(g + 0.3, 0.4);
    const y2 = 760;
    s.text('Battery (%)', { x: 120, y: y2, anchor: 'left', size: 30, color: 'muted' }).show(
      s.said("Yehia's phone battery"),
    );
    const drop = s.said('drops two point five');
    ['60', '57.5', '55', '\\dots'].forEach((v, i) => {
      term(s, v, xs[i], y2, { w: 160 }).show(drop + i * 0.6);
      if (i > 0 && i < 3) hop(s, xs[i - 1], xs[i], y2 - 50, '$-2.5$').show(drop + i * 0.6);
    });
  },

  // Scene 3: Two-step rules
  (s) => {
    s.text('Two-step rules', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const ruleA = s.text('Rule: $\\times 3$, then $-5$', { x: 960, y: 230, size: 40 });
    ruleA.show(s.said('multiply by three, then subtract five'));
    const yA = 400;
    [
      [4, 'Start at four'],
      [7, 'minus five is seven'],
      [16, 'sixteen'],
      [43, 'forty-three'],
    ].forEach(([v, words], i) => {
      const at = s.said(words);
      term(s, v, X4[i], yA).show(at);
      if (i > 0) hop(s, X4[i - 1], X4[i], yA - 50, '').show(at);
    });
    working(
      s,
      [
        ['4 \\times 3 = 12,\\ 12 - 5 = 7', s.said('Four times three is twelve')],
        ['7 \\times 3 - 5 = 16', s.said('sixteen')],
        ['16 \\times 3 - 5 = 43', s.said('forty-three')],
      ],
      960,
      520,
    );
    const ruleB = s.text('Rule: $-5$, then $\\times 3$', {
      x: 960,
      y: 630,
      size: 40,
      color: 'skyDeep',
    });
    const swap = s.said('swap the order');
    ruleB.show(swap);
    const yB = 780;
    [
      ['4', swap + 0.6],
      ['-3', s.said('times three is negative three')],
      ['-24', s.said('negative twenty-four')],
    ].forEach(([v, at], i) => {
      term(s, v, X4[i], yB, { color: 'skyDeep' }).show(at);
      if (i > 0) hop(s, X4[i - 1], X4[i], yB - 50, '', { color: 'skyDeep' }).show(at);
    });
    working(
      s,
      [
        ['4 - 5 = -1,\\ -1 \\times 3 = -3', s.said('Four minus five')],
        ['(-3 - 5) \\times 3 = -24', s.said('negative twenty-four')],
      ],
      960,
      900,
      { size: 34, color: 'skyDeep' },
    );
    const diff = s.said('A different order');
    ruleA.pulse(diff);
    ruleB.pulse(diff + 0.4);
  },

  // Scene 4: Linear or non-linear
  (s) => {
    s.text('Linear or non-linear?', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const xs = [600, 820, 1040, 1260];
    const yA = 320;
    const rowA = s.group();
    ['3', '4\\tfrac{1}{4}', '5\\tfrac{1}{2}', '6\\tfrac{3}{4}'].forEach((v, i) =>
      term(s, v, xs[i], yA, { w: 160, parent: rowA }),
    );
    rowA.show(0);
    const every = s.said('every difference is one and a quarter');
    const hopsA = s.group();
    [0, 1, 2].forEach((i) =>
      hop(s, xs[i], xs[i + 1], yA - 50, '$+1\\tfrac{1}{4}$', { parent: hopsA }),
    );
    hopsA.show(every);
    const lin = s.text('Linear: the same difference each time', {
      x: 960,
      y: 440,
      size: 36,
      color: 'success',
    });
    lin.show(s.said('make a linear sequence'));
    const yB = 640;
    const four = s.said('In four, seven');
    [4, 7, 16, 43].forEach((v, i) => term(s, v, xs[i], yB).show(four + i * 0.3));
    ['+3', '+9', '+27'].forEach((d, i) =>
      hop(s, xs[i], xs[i + 1], yB - 50, d).show(s.said('three, nine and twenty-seven') + i * 0.5),
    );
    s.text('Non-linear: the differences change', {
      x: 960,
      y: 760,
      size: 36,
      color: 'skyDeep',
    }).show(s.said('When the differences change'));
    const list = s.said('A rule can even list');
    rowA.hide(list, 0.3);
    hopsA.hide(list, 0.3);
    lin.hide(list, 0.3);
    [
      [5, 'start at five', null],
      [7, 'add two', '+2'],
      [11, 'add four', '+4'],
      [17, 'add six', '+6'],
    ].forEach(([v, words, d], i) => {
      const at = s.said(words) + 0.1;
      term(s, v, xs[i], yA, { color: 'skyDeep' }).show(at);
      if (d) hop(s, xs[i - 1], xs[i], yA - 50, d).show(at);
    });
    s.math('1,\\ 4,\\ 9,\\ 16,\\ \\dots \\qquad 1,\\ 3,\\ 6,\\ 10,\\ \\dots', {
      x: 960,
      y: 880,
      size: 44,
    }).show(s.said('Square and triangular numbers'));
  },

  // Scene 5: Rules with squares
  (s) => {
    s.text('Rules with squares', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    s.text('Rule: square, then $+1$', { x: 960, y: 230, size: 40 }).show(
      s.said('square, then add one'),
    );
    const yA = 380;
    [
      [2, 'Start at two'],
      [5, 'plus one is five'],
      [26, 'plus one is twenty-six'],
      [677, 'six hundred and seventy-seven'],
    ].forEach(([v, words]) => {
      const i = [2, 5, 26, 677].indexOf(v);
      term(s, v, X4[i], yA, { w: 160 }).show(s.said(words));
    });
    working(
      s,
      [
        ['2^2 + 1 = 5', s.said('Two squared plus one')],
        ['5^2 + 1 = 26', s.said('five squared plus one')],
        ['26^2 + 1 = 677', s.said('six hundred and seventy-seven')],
      ],
      960,
      500,
    );
    const rowB = s.group();
    s.text('Rule: $+1$, then square', {
      parent: rowB,
      x: 960,
      y: 620,
      size: 40,
      color: 'skyDeep',
    });
    rowB.show(s.said('add one, then square'));
    const yB = 760;
    [
      [2, 'you get two'],
      [9, 'nine'],
      [100, 'one hundred'],
    ].forEach(([v, words], i) =>
      term(s, v, X4[i], yB, { w: 160, color: 'skyDeep', parent: rowB }).show(s.said(words)),
    );
    const calm = s.said('Teta likes a calmer rule');
    rowB.hide(calm - 0.2, 0.3);
    s.text("Teta's rule: square, then $-12$", {
      x: 960,
      y: 620,
      size: 40,
      color: 'brassDeep',
    }).show(calm + 0.2);
    const startFour = s.said('start at four');
    const again = s.said('four again');
    const fours = X4.map((x, i) =>
      term(s, 4, x, yB, { color: 'brassDeep' }).show(i === 0 ? startFour : again + i * 0.3),
    );
    s.math('4^2 - 12 = 16 - 12 = 4', { x: 960, y: 880, size: 40 }).show(
      s.said('Sixteen minus twelve'),
    );
    const every = s.said('every term is four');
    fours.forEach((f, i) => f.pulse(every + i * 0.15));
  },

  // Scene 6: Working backwards
  (s) => {
    s.text('Working backwards', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    s.text('Rule: $\\times 3$, then $-4$', { x: 960, y: 230, size: 40 }).show(0);
    const y = 400;
    const unknown = [0, 1, 2].map((i) => term(s, '?', X4[i], y).show(0.3));
    term(s, 29, X4[3], y, { color: 'brassDeep' }).show(0.3);
    s.text('4th term', { x: X4[3], y: y - 80, size: 28, color: 'muted' }).show(0.5);
    const undo = s.text('Undo the last step first: $+4$, then $\\div 3$', {
      x: 960,
      y: 620,
      size: 40,
      color: 'brassDeep',
    });
    undo.show(s.said('Undo the last step first'));
    [
      [11, 2, 'divided by three is eleven', 'Twenty-nine plus four'],
      [5, 1, 'eleven gives five', 'eleven gives five'],
      [3, 0, 'five gives three', 'five gives three'],
    ].forEach(([v, i, words, hopWords]) => {
      const at = s.said(words);
      hop(s, X4[i + 1], X4[i], y + 50, '$+4,\\ \\div 3$', { dir: 1, color: 'brassDeep' }).show(
        s.said(hopWords),
      );
      unknown[i].hide(at, 0.2);
      term(s, v, X4[i], y, { color: 'brassDeep' }).show(at + 0.1);
    });
    working(
      s,
      [
        ['29 + 4 = 33,\\ 33 \\div 3 = 11', s.said('Twenty-nine plus four')],
        ['11 + 4 = 15,\\ 15 \\div 3 = 5', s.said('eleven gives five')],
        ['5 + 4 = 9,\\ 9 \\div 3 = 3', s.said('five gives three')],
      ],
      960,
      720,
    );
    const check = s.said('Check it forwards');
    s.math('3 \\to 5 \\to 11 \\to 29', { x: 940, y: 850, size: 44, color: 'success' }).show(check);
    tick(s, 1140, 850, check + 0.5);
  },

  // Scene 7: Back to the riddle
  (s) => {
    s.text('Back to the riddle', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    s.text('Rawan: halve first', { x: 600, y: 250, size: 36, color: 'danger' }).show(
      s.said('Rawan works backwards'),
    );
    const wrong = [
      [['47 \\div 2 - 1 =', '22.5'], 'She halves first'],
      [['22.5 \\div 2 - 1 =', '10.25'], 'then subtracts one'],
      [['10.25 \\div 2 - 1 =', '4.125'], 'four point one two five'],
    ].map(([tex, words], i) =>
      s.math(tex, { x: 600, y: 350 + i * 80, size: 40 }).show(s.said(words)),
    );
    const laugh = s.said('row of laughing faces');
    s.cross(wrong[2].part(1), laugh, { r: 34 });
    s.text('Yehia: ha ha ha ha', { x: 600, y: 620, size: 32, color: 'muted' }).show(laugh);
    s.text('Undo $+1$ first, then halve', { x: 1320, y: 250, size: 36, color: 'success' }).show(
      s.said('undo the add one first'),
    );
    [
      ['47 - 1 = 46,\\ 46 \\div 2 = 23', 'Forty-seven minus one'],
      ['23 - 1 = 22,\\ 22 \\div 2 = 11', 'Twenty-three gives eleven'],
      ['11 - 1 = 10,\\ 10 \\div 2 = 5', 'eleven gives five'],
    ].forEach(([tex, words], i) =>
      s.math(tex, { x: 1320, y: 350 + i * 80, size: 40 }).show(s.said(words)),
    );
    const was = s.said("Yehia's first number was five");
    [5, 11, 23, 47].forEach((v, i) =>
      term(s, v, 720 + i * 160, 760, { color: 'success' }).show(was + i * 0.4),
    );
    s.text('Teta: 5, in under a minute', { x: 960, y: 880, size: 34 }).show(
      s.said('Teta answered five'),
    );
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['Do the steps of a rule in order.', 'do the steps of a rule'],
      ['Equal differences: linear. Changing differences: non-linear.', 'equal differences'],
      ['Backwards: undo the last step first.', 'to go backwards'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      const y = 230 + i * 110;
      s.dot(214, y, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 240, y, anchor: 'left', size: 36 }).show(at, 0.3);
    });
    const turn = s.said('Here is your challenge');
    list.hide(turn - 0.4, 0.3);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 330, w: 1300, h: 220, radius: 28, color: 'line', stroke: 2 });
    s.text('Your turn: first term 2, rule $\\times 3$, then $+1$.', {
      parent: card,
      x: 960,
      y: 295,
      size: 36,
    });
    s.text('What is the 4th term? Is the sequence linear?', {
      parent: card,
      x: 960,
      y: 360,
      size: 36,
    });
    card.show(turn, 0.4);
    s.compassArc(1560, 260, 30, s.said('pause the video'), 0.6);
    const xs = [660, 860, 1060, 1260];
    const y = 580;
    [
      [2, 'Two gives seven'],
      [7, 'gives seven'],
      [22, 'gives twenty-two'],
      [67, 'gives sixty-seven'],
    ].forEach(([v, words], i) => term(s, v, xs[i], y).show(s.said(words) + (i === 0 ? 0 : 0.2)));
    [
      ['+5', 'The differences are five'],
      ['+15', 'fifteen'],
      ['+45', 'forty-five'],
    ].forEach(([d, words], i) =>
      hop(s, xs[i], xs[i + 1], y + 50, d, { dir: 1 }).show(s.said(words)),
    );
    const non = s.said('so it is non-linear');
    s.text('4th term 67: non-linear', { x: 940, y: 800, size: 40, color: 'success' }).show(non);
    tick(s, 1230, 800, non + 0.4);
  },
]);
