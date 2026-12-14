/* Scenes for "Fractions and recurring decimals" (Year 8, lesson 7.1). One function per scene of
 * script.md; a step that goes with words takes its time from them (s.said), so it appears when
 * the voice says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */
const COL = 64; // the width of one digit column in a division
const big = { font: 'jost', size: 72 };

// A short division: the divisor, the bracket, the dividend n . 0 0 0 … and the "0." on top.
// Returns the x of digit column j (j = 0 is the first decimal place) and the parts to show later.
const division = (s, { x, y, divisor, n, cols }) => {
  const col = (j) => x + 150 + j * COL;
  s.text(String(divisor), { ...big, x: x - 110, y }).show(0);
  s.path(
    `M ${x - 50} ${y + 46} Q ${x - 20} ${y} ${x - 50} ${y - 56} L ${col(cols - 1) + 50} ${y - 56}`,
    { width: 4 },
  ).show(0);
  s.text(String(n), { ...big, x: x + 20, y }).show(0);
  const tail = [s.text('.', { ...big, x: x + 80, y })];
  for (let j = 0; j < cols; j += 1) tail.push(s.text('0', { ...big, x: col(j), y }));
  const top = [
    s.text('0', { ...big, x: x + 20, y: y - 110, color: 'skyDeep' }),
    s.text('.', { ...big, x: x + 80, y: y - 110, color: 'skyDeep' }),
  ];
  // the answer digit in column j, and the remainder carried in front of the zero of column j
  const digit = (j, d) => s.text(String(d), { ...big, x: col(j), y: y - 110, color: 'skyDeep' });
  const carry = (j, r) =>
    s.text(String(r), { x: col(j) - 36, y: y - 40, size: 32, color: 'brassDeep', font: 'jost' });
  return { col, tail, top, digit, carry };
};
const showAll = (items, t) => items.forEach((it) => it.show(t));

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.rect(480, 335, 440, 130, { radius: 20, width: 3, fill: 'surface', layer: 'under' }).show(0);
    s.rect(1000, 335, 440, 130, { radius: 20, width: 3, fill: 'surface', layer: 'under' }).show(0);
    s.math('1 \\div 3', { x: 700, y: 280, size: 56 }).show(s.said('divides one by three'));
    s.text('0.3333333333', { x: 700, y: 400, font: 'jost', size: 50 }).show(
      s.said('fills with threes'),
    );
    s.math('1 \\div 4', { x: 1220, y: 280, size: 56 }).show(s.said('tries four cousins'));
    s.text('0.25', { x: 1220, y: 400, font: 'jost', size: 50 }).show(s.said('zero point two five'));
    s.text('Why does one stop, while the other goes on for ever?', {
      x: 960,
      y: 620,
      size: 44,
    }).show(s.said('Why does one division stop'));
    s.text('Fractions and recurring decimals', { x: 960, y: 140, font: 'jost', size: 60 }).show(
      s.said('Today we turn fractions'),
    );
  },

  // Scene 2: A fraction is a division
  (s) => {
    s.text('A fraction is a division', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const d = division(s, { x: 720, y: 520, divisor: 8, n: 3, cols: 3 });
    s.math('\\frac{3}{8} = 3 \\div 8', { x: 960, y: 250, size: 60 }).show(
      s.said('three divided by eight'),
    );
    showAll(d.tail, s.said('three point zero zero zero'));
    const start = s.said('So write zero point');
    showAll(d.top, start);
    d.carry(0, 3).show(start + 0.5);
    const list = (y, tex) => s.math(tex, { x: 1180, y, size: 46, anchor: 'left' });
    [
      ['Eight into thirty', 'goes three', 'remainder six', 3, 6, '30'],
      ['Eight into sixty', 'goes seven', 'remainder four', 7, 4, '60'],
      ['Eight into forty', 'goes five', 'remainder zero', 5, 0, '40'],
    ].forEach(([words, goes, left, digit, rem, tens], j) => {
      const line = list(400 + j * 80, [`${tens} \\div 8 =`, `${digit}`, `\\text{ r } ${rem}`]);
      line.part(0).show(s.said(words));
      line.part(1).show(s.said(goes));
      d.digit(j, digit).show(s.said(goes));
      line.part(2).show(s.said(left));
      if (j < 2) d.carry(j + 1, rem).show(s.said(left));
    });
    s.text('remainder 0: it stops', { x: 900, y: 690, size: 40, color: 'success' }).show(
      s.said('the division stops'),
    );
    const result = s.math(['\\frac{3}{8} =', '0.375'], { x: 960, y: 820, size: 64 });
    result.part(0).show(s.said('Three eighths is'));
    result.part(1).show(s.said('zero point three seven five'));
    s.text('terminating decimal', { x: 960, y: 920, size: 44, color: 'success' }).show(
      s.said('terminating decimal'),
    );
  },

  // Scene 3: When the division never ends
  (s) => {
    s.text('When the division never ends', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const d = division(s, { x: 720, y: 440, divisor: 11, n: 5, cols: 4 });
    showAll(d.tail, 0);
    showAll(d.top, 0);
    const first = d.carry(0, 5).show(0);
    const list = (y, tex) => s.math(tex, { x: 1180, y, size: 46, anchor: 'left' });
    const one = list(330, ['50 \\div 11 =', '4', '\\text{ r } 6']);
    one.part(0).show(s.said('Eleven into fifty'));
    one.part(1).show(s.said('goes four'));
    d.digit(0, 4).show(s.said('goes four'));
    one.part(2).show(s.said('remainder six'));
    d.carry(1, 6).show(s.said('remainder six'));
    const two = list(410, ['60 \\div 11 =', '5', '\\text{ r } 5']);
    two.part(0).show(s.said('Eleven into sixty'));
    two.part(1).show(s.said('goes five'));
    d.digit(1, 5).show(s.said('goes five'));
    two.part(2).show(s.said('remainder five'));
    const again = d.carry(2, 5).show(s.said('remainder five'));
    const before = s.said('remainder five before');
    s.ringAround(first, { pad: 10 }).draw(before, 0.5);
    s.ringAround(again, { pad: 10 }).draw(before + 0.3, 0.5);
    const repeat = s.said('Four, five, four, five');
    d.digit(2, 4).show(repeat);
    d.carry(3, 6).show(repeat + 0.4);
    d.digit(3, 5).show(repeat + 0.8);
    const value = s.math(['\\frac{5}{11} =', '0.454545\\ldots'], { x: 960, y: 660, size: 60 });
    value.part(0).show(s.said('Five elevenths is'));
    value.part(1).show(s.said('zero point four five four five'));
    s.text('recurring decimal', { x: 960, y: 760, size: 44, color: 'brassDeep' }).show(
      s.said('This is a recurring decimal'),
    );
    s.text('remainders when dividing by 11: 0, 1, 2, … , 10', { x: 960, y: 880, size: 40 }).show(
      s.said('only be zero to ten'),
    );
  },

  // Scene 4: Dot notation
  (s) => {
    s.text('Dot notation', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    s.text('Dots on the first and last digit of the block that repeats', {
      x: 960,
      y: 220,
      size: 40,
    }).show(s.said('Put a dot over the first'));
    const row = (y, long, dot, saidLong, saidDot) => {
      s.math(long, { x: 900, y, size: 60, anchor: 'right' }).show(s.said(saidLong));
      const t = s.said(saidDot);
      s.math('=', { x: 960, y, size: 60 }).show(t);
      s.math(dot, { x: 1020, y, size: 60, anchor: 'left', color: 'skyDeep' }).show(t);
    };
    row(
      350,
      '0.777\\ldots',
      '0.\\dot{7}',
      'Zero point seven seven seven',
      'with a dot over the seven',
    );
    row(
      480,
      '0.4545\\ldots',
      '0.\\dot{4}\\dot{5}',
      'Zero point four five four five',
      'dots over the four',
    );
    row(
      610,
      '\\frac{1}{6} = 0.1666\\ldots',
      '0.1\\dot{6}',
      'One sixth is',
      'only the six gets a dot',
    );
    const careful = s.said('A dot in the wrong place');
    const warn = s.math('0.4\\dot{5} = 0.4555\\ldots \\text{, not } 0.4545\\ldots', {
      x: 960,
      y: 760,
      size: 52,
      color: 'danger',
    });
    warn.show(careful);
  },

  // Scene 5: Which fractions terminate?
  (s) => {
    s.text('Will it terminate?', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    [
      ['1. Simplify the fraction.', 'simplify the fraction'],
      ['2. Write the denominator in prime factors.', 'write the denominator'],
      ['3. Only 2s and 5s: it terminates. Another prime: it recurs.', 'If the only primes'],
    ].forEach(([words, cue], i) => {
      s.text(words, { x: 560, y: 240 + i * 66, size: 38, anchor: 'left' }).show(s.said(cue));
    });
    const at = { x: 560, size: 56, anchor: 'left' };
    s.math('\\frac{7}{40}', { ...at, y: 500 }).show(s.said('Seven fortieths'));
    const forty = s.math(['40 =', '2 \\times 2 \\times 2 \\times 5'], {
      ...at,
      x: 700,
      y: 500,
      size: 52,
    });
    forty.part(0).show(s.said('Forty is'));
    forty.part(1).show(s.said('two times two times two times five'));
    s.text('terminates', { x: 1300, y: 500, size: 42, color: 'success', anchor: 'left' }).show(
      s.said('so it terminates'),
    );
    s.math('\\frac{5}{12}', { ...at, y: 630 }).show(s.said('Five twelfths'));
    const twelve = s.math(['12 =', '2 \\times 2 \\times', '3'], {
      ...at,
      x: 700,
      y: 630,
      size: 52,
    });
    twelve.part(0).show(s.said('Twelve is'));
    const factors = s.said('two times two times three');
    twelve.part(1).show(factors);
    twelve.part(2).show(factors);
    const three = s.said('That three means');
    s.ringAround(twelve.part(2), { color: 'danger', pad: 12 }).draw(three, 0.5);
    s.text('recurs', { x: 1300, y: 630, size: 42, color: 'danger', anchor: 'left' }).show(three);
    s.math('10 = 2 \\times 5', { x: 960, y: 770, size: 60, color: 'skyDeep' }).show(
      s.said('Because ten is'),
    );
  },

  // Scene 6: Ordering
  (s) => {
    s.text('Put them in order', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const nums = [
      [660, '0.\\dot{6}', '0.6666\\ldots', 2 / 3, 'is zero point six six six six'],
      [860, '0.66', '0.6600', 0.66, 'is zero point six six zero zero'],
      [1060, '\\frac{5}{8}', '0.6250', 0.625, 'is zero point six two five zero'],
      [1260, '0.\\dot{6}\\dot{5}', '0.6565\\ldots', 65 / 99, 'is zero point six five six five'],
    ];
    const four = [];
    nums.forEach(([x, tex, long, , cue]) => {
      s.math(tex, { x, y: 260, size: 60 }).show(0);
      four.push(s.math(long, { x, y: 360, size: 44, color: 'skyDeep' }).show(s.said(cue)));
    });
    // the number line from 0.62 to 0.67, each point at its true place
    const [x0, x1, y, lo, hi] = [560, 1360, 600, 0.62, 0.67];
    const X = (v) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
    const compare = s.said('compare from the left');
    s.line(x0 - 20, y, x1 + 20, y, { width: 3 }).show(compare);
    for (let k = 0; k <= 10; k += 1) {
      const v = lo + (k * (hi - lo)) / 10;
      s.line(X(v), y - 12, X(v), y + 12, { width: 2, color: 'muted' }).show(compare);
      if (k % 2 === 0)
        s.text(v.toFixed(2), { x: X(v), y: y + 50, size: 30, color: 'muted' }).show(compare);
    }
    nums.forEach(([, , , v], i) =>
      s.dot(X(v), y, { r: 11, color: 'brass' }).show(compare + 0.2 * i),
    );
    // labels just above their points; the two close ones lean apart
    [
      ['\\frac{5}{8}', X(0.625), 'center'],
      ['0.\\dot{6}\\dot{5}', X(65 / 99) + 20, 'right'],
      ['0.66', X(0.66) - 15, 'left'],
      ['0.\\dot{6}', X(2 / 3), 'center'],
    ].forEach(([tex, x, anchor]) =>
      s.math(tex, { x, y: 535, size: 40, anchor, color: 'skyDeep' }).show(compare + 0.8),
    );
    s.ringAround(four[2], { pad: 12 }).draw(s.said('the two is smallest'), 0.5);
    const order = s.math(['\\frac{5}{8}', '< 0.\\dot{6}\\dot{5}', '< 0.66', '< 0.\\dot{6}'], {
      x: 960,
      y: 820,
      size: 60,
    });
    order.part(0).show(s.said('five eighths comes first'));
    order.part(1).show(s.said('Next comes'));
    order.part(2).show(s.said('Then zero point six six'));
    order.part(3).show(s.said('is the largest'));
  },

  // Scene 7: Back to a fraction
  (s) => {
    s.text('From a recurring decimal to a fraction', {
      x: 960,
      y: 120,
      font: 'jost',
      size: 52,
    }).show(0);
    s.text('one digit: times 10', { x: 760, y: 220, size: 36, color: 'muted' }).show(0);
    s.text('two digits: times 100', { x: 1240, y: 220, size: 36, color: 'muted' }).show(0);
    const left = { x: 560, size: 52, anchor: 'left' };
    s.math('x = 0.555\\ldots', { ...left, y: 320 }).show(s.said('Let x be zero point five'));
    s.math('10x = 5.555\\ldots', { ...left, y: 410 }).show(s.said('Ten x'));
    s.line(560, 460, 900, 460, { width: 3 }).show(s.said('Now subtract x'));
    s.math('9x = 5', { ...left, y: 520 }).show(s.said('nine x equals five'));
    const five = s.math('x = \\frac{5}{9}', { ...left, y: 630, color: 'skyDeep' });
    five.show(s.said('So x is five ninths'));
    const right = { x: 1030, size: 52, anchor: 'left' };
    s.math('x = 0.181818\\ldots', { ...right, y: 320 }).show(
      s.said('Let x be zero point one eight'),
    );
    s.math('100x = 18.181818\\ldots', { ...right, y: 410 }).show(s.said('One hundred x is'));
    s.line(1030, 460, 1500, 460, { width: 3 }).show(s.said('Subtract x again'));
    s.math('99x = 18', { ...right, y: 520 }).show(s.said('ninety-nine x equals eighteen'));
    const end = s.math(['x = \\frac{18}{99}', '= \\frac{2}{11}'], {
      ...right,
      y: 630,
      color: 'skyDeep',
    });
    end.part(0).show(s.said('eighteen over ninety-nine'));
    end.part(1).show(s.said('two elevenths'));
  },

  // Scene 8: Summary and your turn
  (s) => {
    s.text('Summary', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const at = { x: 560, anchor: 'left', size: 38 };
    [
      ['$\\frac{a}{b} = a \\div b$', 'A fraction is a division'],
      ['Remainder 0: it terminates.', 'reaches zero'],
      ['A remainder comes back: it recurs.', 'If a remainder comes back'],
      ['Dots over the first and last digits: $0.\\dot{4}\\dot{5}$', 'Use dots'],
      ['Only 2s and 5s in the denominator: it terminates.', 'Only twos and fives'],
      ['To order: the same number of places.', 'To order numbers'],
      ['To a fraction: multiply, subtract, simplify.', 'and simplify'],
    ].forEach(([words, cue], i) => {
      s.text(words, { ...at, y: 230 + i * 74 }).show(s.said(cue));
    });
    const turn = s.said('Your turn');
    const card = s.math('\\text{Your turn: write } 0.\\dot{4} \\text{ as a fraction.}', {
      x: 900,
      y: 880,
      size: 52,
    });
    card.show(turn);
    s.boxAround(card, { pad: 22, radius: 20, color: 'brass', width: 3 }).show(turn);
    s.compassArc(1360, 880, 36, s.said('check it in the quiz'), 0.6);
  },
]);
