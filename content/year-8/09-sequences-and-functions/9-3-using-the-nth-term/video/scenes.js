/* Scenes for "Using the nth term: part 1" (Year 8, lesson 9.3). One function per scene of
 * script.md; a step that goes with words takes its time from them (s.said), so it appears when
 * the voice says them. Every term shown is computed from its nth term below and checked before it
 * is drawn. Rendered by tooling/lesson-video. */
/* global lessonVideo */

// Terms of an nth term for positions 1, 2, 3, ...; rounded so that decimals print cleanly.
const terms = (f, n) => Array.from({ length: n }, (_, i) => Math.round(f(i + 1) * 1000) / 1000);
const expect = (got, want) => {
  if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`terms ${got} not ${want}`);
};

// Every sequence the video shows, checked against its nth term.
expect(
  terms((n) => 4 * n - 3, 11),
  [1, 5, 9, 13, 17, 21, 25, 29, 33, 37, 41],
);
expect(
  terms((n) => 6 * n - 1, 4),
  [5, 11, 17, 23],
);
expect(
  terms((n) => n + 6, 3),
  [7, 8, 9],
);
expect(
  terms((n) => n / 2 + 3, 3),
  [3.5, 4, 4.5],
);
expect(
  terms((n) => 0.4 * n + 1.5, 4),
  [1.9, 2.3, 2.7, 3.1],
);
expect(
  terms((n) => 43 - 3 * n, 4),
  [40, 37, 34, 31],
);
expect(
  terms((n) => 3 * n + 37, 3),
  [40, 43, 46],
);
expect(
  terms((n) => 6 * n - 5, 4),
  [1, 7, 13, 19],
);
if ((38 + 3) / 4 !== 10.25 || 38 / 4 !== 9.5 || (37 + 3) / 4 !== 10 || (115 + 5) / 6 !== 20)
  throw new Error('is it a term');

// A term in a box; the label is KaTeX.
const term = (s, v, x, y, o = {}) =>
  s.box({ x, y, w: o.w || 130, h: 84, label: String(v), size: 44, ...o });
// A jump between two terms, drawn over the boxes, with its label.
const hop = (s, x1, x2, y, label, o = {}) => {
  const mx = (x1 + x2) / 2;
  const g = s.group({ parent: o.parent });
  s.arrow(`M ${x1 + 30} ${y} Q ${mx} ${y - 70} ${x2 - 30} ${y}`, {
    parent: g,
    color: o.color || 'skyDeep',
    width: 4,
  });
  s.text(label, {
    parent: g,
    x: mx,
    y: y - 62,
    font: 'jost',
    size: 30,
    color: o.color || 'skyDeep',
  });
  return g;
};
const tick = (s, x, y, t) =>
  s
    .path(`M ${x - 14} ${y} L ${x - 4} ${y + 11} L ${x + 16} ${y - 13}`, {
      color: 'success',
      width: 4,
    })
    .draw(t, 0.3);

// A line in two parts: the working at t0, the result at t1 (a result shows when it is said).
const two = (s, parts, o, t0, t1) => {
  const m = s.math(parts, o);
  m.part(0).show(t0);
  m.part(1).show(t1);
  return m;
};
// A line drawn through a wrong rule.
const strike = (s, item, t) => {
  const b = s.bounds(item);
  return s
    .line(b.x - 8, b.cy, b.x2 + 8, b.cy, {
      allow: 'a line through the rule it marks wrong',
      color: 'danger',
      width: 5,
    })
    .draw(t, 0.4);
};

// A table row: a label on the left and one value per column, shown at `at`.
const COLS = [760, 980, 1200, 1420];
const row = (s, name, values, y, at, o = {}) => {
  const g = s.group();
  if (name)
    s.text(name, { parent: g, x: 560, y, anchor: 'right', size: 34, color: o.color || 'muted' });
  values.forEach((v, i) =>
    s.math(v, { parent: g, x: COLS[i], y, size: 40, color: o.color || 'ink' }),
  );
  g.show(at);
  return g;
};

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Using the nth term', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    s.box({ x: 960, y: 300, w: 760, h: 150, radius: 28, color: 'line', stroke: 2 }).show(0);
    s.text('School trip: Alexandria', { x: 960, y: 270, size: 34, color: 'muted' }).show(0);
    s.text('Seat 38', { x: 960, y: 330, font: 'jost', size: 44, color: 'brassDeep' }).show(
      s.said('says seat thirty-eight'),
    );
    const at = s.said('window seats on the left');
    ['1', '5', '9', '13', '\\dots'].forEach((v, i) =>
      term(s, v, 620 + i * 170, 520).show(at + i * 0.4),
    );
    s.text('?', { x: 960, y: 660, font: 'jost', size: 90, color: 'brassDeep' }).show(
      s.said('by the window or not'),
    );
    s.text('Fares: 1, 5, 9, 13, 17, 21, …', { x: 720, y: 760, size: 32, color: 'muted' }).show(
      s.said('Fares starts writing'),
    );
    s.text('Zeina: no list needed', { x: 1260, y: 760, size: 32 }).show(
      s.said('Zeina answers before'),
    );
  },

  // Scene 2: The nth term
  (s) => {
    s.text('The nth term', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const at = s.said('With four seats in a row');
    [1, 2].forEach((r) =>
      [0, 1, 2, 3].forEach((i) => {
        const seat = 4 * (r - 1) + i + 1;
        const x = 700 + i * 150 + (i > 1 ? 60 : 0);
        const win = i === 0;
        term(s, seat, x, 160 + r * 90, {
          w: 110,
          h: 70,
          size: 36,
          color: win ? 'brassDeep' : 'ink',
        }).show(at + (r - 1) * 0.6);
      }),
    );
    s.text('Row 1', { x: 560, y: 250, size: 28, color: 'muted' }).show(at);
    s.text('Row 2', { x: 560, y: 340, size: 28, color: 'muted' }).show(at + 0.6);
    s.text('term $= 4 \\times$ position number $- 3$', { x: 960, y: 480, size: 40 }).show(
      s.said('position-to-term rule'),
    );
    const nth = s.math('n\\text{th term} = 4n - 3', { x: 960, y: 570, size: 48 });
    const rep = s.said('Replace the words');
    nth.show(s.said('you get the nth term'));
    s.underline(nth).draw(s.said('you get the nth term') + 0.4, 0.4);
    s.text('position number $\\to n$', { x: 1500, y: 570, size: 30, color: 'muted' }).show(rep);
    s.text('$4 \\times n$ is written $4n$', { x: 960, y: 655, size: 34, color: 'muted' }).show(
      s.said('Four times n is written'),
    );
    two(
      s,
      ['n = 1:\\ 4 \\times 1 - 3 =', '1'],
      { x: 960, y: 760, size: 42 },
      s.said('The first term'),
      s.said('which is one'),
    );
    two(
      s,
      ['n = 10:\\ 4 \\times 10 - 3 =', '37'],
      { x: 960, y: 850, size: 42 },
      s.said('The tenth term'),
      s.said('which is thirty-seven'),
    );
  },

  // Scene 3: Finding the nth term
  (s) => {
    s.text('Finding the nth term', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    row(s, 'Position $n$', ['1', '2', '3', '4'], 270, 0);
    row(s, 'Term', ['5', '11', '17', '23'], 380, s.said('Put the positions and the terms'), {
      color: 'ink',
    });
    const up = s.said('go up by six');
    [0, 1, 2].forEach((i) => hop(s, COLS[i], COLS[i + 1], 350, '$+6$').show(up + i * 0.3));
    row(s, '$6n$', ['6', '12', '18', '24'], 490, s.said('add a row for six n'), {
      color: 'skyDeep',
    });
    const less = s.said('one less than six n');
    row(s, '', ['-1', '-1', '-1', '-1'], 580, less, { color: 'brassDeep' });
    two(
      s,
      ['n\\text{th term} =', '6n - 1'],
      { x: 960, y: 690, size: 48 },
      less + 0.6,
      s.said('six n minus one'),
    );
    const fares = s.text('Fares: $n + 6 \\to 7, 8, 9, \\dots$', {
      x: 960,
      y: 810,
      size: 38,
      color: 'danger',
    });
    fares.show(s.said('wrote n plus six'));
    strike(s, fares, s.said('long look'));
    s.text('The difference goes in front of $n$: $6n$', {
      x: 960,
      y: 890,
      size: 34,
      color: 'success',
    }).show(s.said('the difference goes in front'));
  },

  // Scene 4: Fractions and decimals
  (s) => {
    s.text('Fractions and decimals', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    s.math('n\\text{th term} = \\tfrac{1}{2}n + 3', { x: 960, y: 240, size: 42 }).show(
      s.said('one half n plus three'),
    );
    [
      ['3\\tfrac{1}{2}', 'three and a half'],
      ['4', 'four, four'],
      ['4\\tfrac{1}{2}', 'four and a half'],
      ['\\dots', 'and so on'],
    ].forEach(([v, words], i) => term(s, v, 660 + i * 200, 340, { w: 150 }).show(s.said(words)));
    const find = s.said('Now find the nth term');
    row(s, 'Position $n$', ['1', '2', '3', '4'], 470, find);
    row(s, 'Term', ['1.9', '2.3', '2.7', '3.1'], 560, find + 0.5, { color: 'ink' });
    row(s, '$0.4n$', ['0.4', '0.8', '1.2', '1.6'], 650, s.said('compare each term'), {
      color: 'skyDeep',
    });
    row(s, '', ['+1.5', '+1.5', '+1.5', '+1.5'], 740, s.said('one point five more'), {
      color: 'brassDeep',
    });
    two(
      s,
      ['n\\text{th term} =', '0.4n + 1.5'],
      { x: 960, y: 850, size: 46 },
      s.said('So the nth term is'),
      s.said('plus one point five'),
    );
  },

  // Scene 5: Sequences that go down
  (s) => {
    s.text('Sequences that go down', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    row(s, 'Stop $n$', ['1', '2', '3', '4'], 260, 0);
    row(s, 'Free seats', ['40', '37', '34', '31'], 370, s.said('forty free seats'), {
      color: 'ink',
    });
    const on = s.said('three friends get on');
    [0, 1, 2].forEach((i) => hop(s, COLS[i], COLS[i + 1], 340, '$-3$').show(on + i * 0.3));
    row(s, '$-3n$', ['-3', '-6', '-9', '-12'], 470, s.said('compare them with negative three n'), {
      color: 'skyDeep',
    });
    row(s, '', ['+43', '+43', '+43', '+43'], 560, s.said('forty-three more'), {
      color: 'brassDeep',
    });
    two(
      s,
      ['n\\text{th term} =', '43 - 3n'],
      { x: 960, y: 660, size: 46 },
      s.said('The nth term is'),
      s.said('forty-three minus three n'),
    );
    const fares = s.text('Fares: $3n + 37 \\to 40, 43, 46$', {
      x: 960,
      y: 770,
      size: 38,
      color: 'danger',
    });
    fares.show(s.said('Fares wrote'));
    strike(s, fares, s.said('gets emptier'));
    s.text('Going down: a negative number in front of $n$', {
      x: 960,
      y: 870,
      size: 34,
      color: 'success',
    }).show(s.said('must be negative'));
  },

  // Scene 6: Is it a term?
  (s) => {
    s.text('Is it a term?', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    s.math('4n - 3', { x: 960, y: 230, size: 40, color: 'muted' }).show(0);
    s.text('Fares: 1, 5, 9, 13, 17, 21, 25, 29, 33, 37, 41, …', {
      x: 960,
      y: 320,
      size: 32,
      color: 'muted',
    }).show(s.said('Fares writes out terms'));
    s.math('4n - 3 = 38', { x: 960, y: 430, size: 44 }).show(s.said('Zeina makes an equation'));
    s.math('4n = 41', { x: 960, y: 510, size: 44 }).show(s.said('Adding three gives'));
    const n = two(s, ['n =', '10.25'], { x: 960, y: 590, size: 44 });
    n.show(s.said('so n is ten point two five'));
    s.ringAround(n.part(1)).draw(s.said('no bus has a row'), 0.5);
    s.text('Positions: 1, 2, 3, 4, … (positive whole numbers)', {
      x: 960,
      y: 700,
      size: 36,
      color: 'success',
    }).show(s.said('A position must be'));
    s.text('38 is not a term', { x: 960, y: 820, font: 'jost', size: 44, color: 'danger' }).show(
      s.said('So thirty-eight is not a term'),
    );
  },

  // Scene 7: Back to the bus
  (s) => {
    s.text('Back to the bus', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    s.text('Left window: $4n - 3$', { x: 640, y: 250, size: 36 }).show(0);
    s.text('Right window: $4n$', { x: 1280, y: 250, size: 36 }).show(
      s.said('The window seats on the right'),
    );
    s.math('4n = 38,\\ n = 9.5', { x: 1280, y: 330, size: 38 }).show(
      s.said('Four n equals thirty-eight'),
    );
    s.text('Seat 38: aisle', { x: 960, y: 430, size: 38, color: 'danger' }).show(
      s.said('Zeina is in an aisle seat'),
    );
    s.text('Fares: seat 37', { x: 960, y: 520, size: 38 }).show(s.said('the ticket of Fares'));
    s.math(
      ['4n - 3 = 37,\\ 4n = 40,\\ n =', '\\success{10}'],
      { x: 960, y: 610, size: 40 },
      s.said('Four n minus three equals thirty-seven'),
      s.said('so n is ten'),
    );
    const seats = [37, 38, 39, 40].map((v, i) =>
      term(s, v, 720 + i * 160 + (i > 1 ? 40 : 0), 740, { w: 110, h: 70, size: 36 }),
    );
    const win = s.said('left window seat in row ten');
    seats.forEach((b) => b.show(win - 0.4));
    s.text('Row 10', { x: 560, y: 740, size: 28, color: 'muted' }).show(win - 0.4);
    s.ringAround(seats[0]).draw(win + 0.2, 0.5);
    s.text('Zeina: window seat. Fares: still on his list.', { x: 960, y: 870, size: 34 }).show(
      s.said('happily swaps seats'),
    );
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['Any term: substitute the position for $n$.', 'substitute the position'],
      ['The nth term: the difference in front of $n$, then adjust.', 'To find the nth term'],
      ['A term only when $n$ is a positive whole number.', 'A number is a term only'],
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
    s.text('Your turn: find the nth term of 1, 7, 13, 19, …', {
      parent: card,
      x: 960,
      y: 295,
      size: 36,
    });
    s.text('Is 115 a term?', { parent: card, x: 960, y: 360, size: 36 });
    card.show(turn, 0.4);
    s.compassArc(1560, 260, 30, s.said('pause the video'), 0.6);
    two(
      s,
      ['n\\text{th term} =', '6n - 5'],
      { x: 960, y: 560, size: 46 },
      s.said('The difference is six'),
      s.said('six n minus five fits'),
    );
    two(
      s,
      ['6n - 5 = 115,\\ 6n = 120,\\ n =', '20'],
      { x: 960, y: 680, size: 42 },
      s.said('Six n minus five equals'),
      s.said('so n is twenty'),
    );
    const yes = s.said('it is the twentieth term');
    s.text('115 is the 20th term', { x: 940, y: 820, size: 40, color: 'success' }).show(yes);
    tick(s, 1150, 820, yes + 0.4);
  },
]);
