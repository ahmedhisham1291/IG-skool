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
// One line of a division written out: "70 ÷ 8 =", the digit, " r 6", each part at its own words.
const divLine = (s, y, parts, cues) => {
  const line = s.math(parts, { x: 1180, y, size: 46, anchor: 'left' });
  cues.forEach((t, i) => line.part(i).show(t));
  return line;
};
// A calculator display: a white box and the digits, the last digit a separate part.
const display = (s, x, y, digits, last) => {
  const box = s.rect(x - 300, y - 60, 600, 120, {
    radius: 20,
    width: 3,
    fill: 'surface',
    layer: 'under',
  });
  const text = s.text([digits, last], { x, y, font: 'jost', size: 60, gap: 0 });
  return { box, text };
};

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Fractions and recurring decimals', { x: 960, y: 150, font: 'jost', size: 52 }).show(0);
    const [cx, cy, r] = [600, 580, 170];
    s.circle(cx, cy, r, { color: 'brassDeep', width: 6, fill: 'surface' }).show(0);
    const cut = s.said('each friend gets one third');
    [-90, 30, 150].forEach((deg, i) => {
      const a = (deg * Math.PI) / 180;
      s.line(cx, cy, cx + r * Math.cos(a), cy + r * Math.sin(a), { color: 'brassDeep' }).draw(
        cut + 0.2 * i,
        0.4,
      );
    });
    s.math('\\frac{1}{3} \\text{ each}', { x: cx, y: 340, size: 48 }).show(cut + 0.6);
    s.math('1 \\div 3', { x: 1260, y: 270, size: 44 }).show(s.said('types one divided by three'));
    const one = display(s, 1260, 370, '0.3333333333', '');
    one.box.show(s.said('types one divided by three'));
    one.text.show(s.said('fills up with threes'));
    const two = display(s, 1260, 590, '0.666666666', '7');
    const t2 = s.said('works out two thirds');
    s.math('2 \\div 3', { x: 1260, y: 490, size: 44 }).show(t2);
    two.box.show(t2);
    two.text.part(0).show(t2 + 0.4);
    const seven = s.said('the last digit is a seven');
    two.text.part(1).show(seven);
    s.ringAround(two.text.part(1), { color: 'danger', pad: 8 }).draw(seven + 0.3, 0.5);
    s.text('Khaled: never wrong', {
      x: 1060,
      y: 730,
      size: 34,
      color: 'muted',
      anchor: 'left',
    }).show(s.said('calculator is never wrong'));
    s.text('Menna: out of room', {
      x: 1060,
      y: 790,
      size: 34,
      color: 'skyDeep',
      anchor: 'left',
    }).show(s.said('simply ran out of room'));
    s.text('?', { x: 1660, y: 480, font: 'jost', size: 120, color: 'brassDeep' }).pop(
      s.said('you will know who is right'),
    );
  },

  // Scene 2: A fraction is a division
  (s) => {
    s.text('A fraction is a division', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const d = division(s, { x: 720, y: 600, divisor: 8, n: 7, cols: 3 });
    const means = s.math(['\\frac{7}{8} =', '7 \\div 8'], { x: 960, y: 230, size: 56 });
    means.part(0).show(s.said('so seven eighths means'));
    means.part(1).show(s.said('seven divided by eight'));
    const eq = s.math(['\\frac{7}{25} =', '\\frac{28}{100} =', '0.28'], {
      x: 960,
      y: 350,
      size: 52,
    });
    eq.part(0).show(s.said('Seven twenty-fifths is quicker'));
    eq.part(1).show(s.said('twenty-eight hundredths'));
    eq.part(2).show(s.said('or zero point two eight'));
    const start = s.said('seven point zero zero zero');
    showAll(d.tail, start);
    showAll(d.top, start + 0.6);
    d.carry(0, 7).show(start + 0.6);
    const l1 = s.said('Eight into seventy');
    divLine(
      s,
      520,
      ['70 \\div 8 =', '8', '\\text{ r } 6'],
      [l1, s.said('goes eight times'), s.said('remainder of six')],
    );
    d.digit(0, 8).show(s.said('goes eight times'));
    d.carry(1, 6).show(s.said('remainder of six'));
    divLine(
      s,
      600,
      ['60 \\div 8 =', '7', '\\text{ r } 4'],
      [s.said('Eight into sixty'), s.said('goes seven'), s.said('remainder four')],
    );
    d.digit(1, 7).show(s.said('goes seven'));
    d.carry(2, 4).show(s.said('remainder four'));
    divLine(
      s,
      680,
      ['40 \\div 8 =', '5', '\\text{ r } 0'],
      [s.said('eight into forty'), s.said('goes five exactly'), s.said('The remainder is zero')],
    );
    d.digit(2, 5).show(s.said('goes five exactly'));
    const result = s.math(['\\frac{7}{8} =', '0.875'], { x: 960, y: 800, size: 60 });
    result.part(0).show(s.said('so seven eighths is'));
    result.part(1).show(s.said('zero point eight seven five'));
    s.text('terminating decimal', { x: 960, y: 900, size: 44, color: 'success' }).show(
      s.said('is a terminating decimal'),
    );
  },

  // Scene 3: When the division never ends
  (s) => {
    s.text('When the division never ends', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const d = division(s, { x: 620, y: 440, divisor: 3, n: 1, cols: 4 });
    showAll(d.tail, 0);
    showAll(d.top, 0);
    const first = d.carry(0, 1).show(0);
    divLine(
      s,
      360,
      ['10 \\div 3 =', '3', '\\text{ r } 1'],
      [s.said('Three into ten goes'), s.said('goes three times'), s.said('remainder of one')],
    );
    d.digit(0, 3).show(s.said('goes three times'));
    d.carry(1, 1).show(s.said('remainder of one'));
    const again = s.said('three into ten again');
    divLine(
      s,
      440,
      ['10 \\div 3 =', '3', '\\text{ r } 1'],
      [again, again + 0.4, s.said('remainder is one again')],
    );
    d.digit(1, 3).show(again + 0.4);
    const back = d.carry(2, 1).show(s.said('remainder is one again'));
    const came = s.said('same remainder came back');
    s.ringAround(first, { pad: 10 }).draw(came, 0.5);
    s.ringAround(back, { pad: 10 }).draw(came + 0.3, 0.5);
    const ever = s.said('step repeats for ever');
    d.digit(2, 3).show(ever);
    d.carry(3, 1).show(ever + 0.4);
    d.digit(3, 3).show(ever + 0.8);
    const value = s.math(['\\frac{1}{3} =', '0.333\\ldots'], { x: 960, y: 640, size: 60 });
    value.part(0).show(s.said('One third is'));
    value.part(1).show(s.said('zero point three three three'));
    s.text('recurring decimal', { x: 960, y: 740, size: 44, color: 'brassDeep' }).show(
      s.said('That is a recurring decimal'),
    );
    s.text('a digit or a group of digits repeats for ever', {
      x: 960,
      y: 830,
      size: 34,
      color: 'muted',
    }).show(s.said('a group of digits'));
  },

  // Scene 4: Dot notation
  (s) => {
    s.text('Dot notation', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    s.text('A dot over the first and last digit that repeat', {
      x: 960,
      y: 220,
      size: 40,
    }).show(s.said('put a dot over the first'));
    const row = (y, long, dot, saidLong, saidDot) => {
      s.math(long, { x: 900, y, size: 56, anchor: 'right' }).show(s.said(saidLong));
      const t = s.said(saidDot);
      s.math('=', { x: 960, y, size: 56 }).show(t);
      return s.math(dot, { x: 1020, y, size: 64, anchor: 'left', color: 'skyDeep' }).show(t);
    };
    row(340, '\\frac{1}{3} = 0.333\\ldots', '0.\\dot{3}', 'One third is', 'with a dot over');
    row(
      470,
      '\\frac{3}{11} = 0.2727\\ldots',
      '0.\\dot{2}\\dot{7}',
      'Three elevenths is',
      'seven get dots',
    );
    const sixth = row(
      600,
      '\\frac{1}{6} = 0.1666\\ldots',
      '0.1\\dot{6}',
      'One sixth is',
      'only the six gets a dot',
    );
    s.text('only the 6 repeats', {
      x: 1300,
      y: 600,
      size: 34,
      color: 'muted',
      anchor: 'left',
    }).show(s.said('only the six gets a dot') + 0.5);
    sixth.pulse(s.said('only the six gets a dot') + 0.5);
    row(
      740,
      '\\frac{2}{7} = 0.285714\\,285714\\ldots',
      '0.\\dot{2}8571\\dot{4}',
      'Two sevenths repeats',
      'dots go over the two',
    );
  },

  // Scene 5: Build from a unit fraction
  (s) => {
    s.text('Build from a unit fraction', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    s.text('A unit fraction has a numerator of 1', { x: 960, y: 215, size: 38 }).show(
      s.said('A unit fraction has'),
    );
    const at = (x, y) => ({ x, y, size: 52 });
    s.math('\\frac{1}{16} = 0.0625', at(700, 330)).show(s.said('One sixteenth is'));
    const threeEighths = s.math(['\\frac{3}{16} = 3 \\times 0.0625', '= 0.1875'], at(700, 440));
    threeEighths.part(0).show(s.said('So three sixteenths is'));
    const t375 = s.said('zero point one eight seven five');
    threeEighths.part(1).show(t375);
    s.text('terminating', { x: 700, y: 530, size: 38, color: 'success' }).show(t375 + 0.5);
    s.math('\\frac{1}{11} = 0.\\dot{0}\\dot{9}', at(1240, 330)).show(s.said('One eleventh is'));
    const fourNinths = s.math(
      ['\\frac{3}{11} = 3 \\times 0.\\dot{0}\\dot{9}', '= 0.\\dot{2}\\dot{7}'],
      at(1240, 440),
    );
    fourNinths.part(0).show(s.said('so three elevenths is'));
    const t4 = s.said('zero point two seven recurring');
    fourNinths.part(1).show(t4);
    s.text('recurring', { x: 1240, y: 530, size: 38, color: 'brassDeep' }).show(t4 + 0.5);
    const twoThirds = s.math(['\\frac{2}{3} = 2 \\times 0.\\dot{3}', '= 0.\\dot{6}'], {
      x: 960,
      y: 650,
      size: 56,
    });
    twoThirds.part(0).show(s.said('two times zero point three recurring'));
    twoThirds.part(1).show(s.said('which is zero point six recurring'));
    const room = s.said('only has room for ten digits');
    const screen = display(s, 900, 790, '0.666666666', '7');
    screen.box.show(room);
    screen.text.show(room);
    const up = s.said('rounds the last six up to seven');
    s.ringAround(screen.text.part(1), { color: 'danger', pad: 8 }).draw(up, 0.5);
    s.text('rounded', { x: 1240, y: 790, size: 38, color: 'danger', anchor: 'left' }).show(up);
    s.text('Menna 1, Khaled 0', { x: 960, y: 905, size: 40, color: 'skyDeep' }).show(
      s.said('Menna wins round one'),
    );
  },

  // Scene 6: Which fractions terminate?
  (s) => {
    s.text('Will it terminate?', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    [
      ['1. Write the fraction in its simplest form.', 'First write the fraction'],
      ['2. Write the denominator in prime factors.', 'then write the denominator'],
      ['3. Only 2s and 5s: it terminates. Any other prime: it recurs.', 'If the only primes'],
    ].forEach(([words, cue], i) => {
      s.text(words, { x: 560, y: 230 + i * 66, size: 36, anchor: 'left' }).show(s.said(cue));
    });
    s.math('10 = 2 \\times 5', { x: 960, y: 470, size: 56, color: 'skyDeep' }).show(
      s.said('ten is two times five'),
    );
    const k = s.math(['\\frac{3}{12}', ':\\ 12 = 2^2 \\times', '3'], { x: 960, y: 590, size: 56 });
    k.part(0).show(s.said('Khaled spots a three'));
    const spot = s.said('three in twelve');
    k.part(1).show(spot);
    k.part(2).show(spot);
    s.ringAround(k.part(2), { color: 'danger', pad: 12 }).draw(spot + 0.3, 0.5);
    s.text('Khaled: it recurs, or I wash the dishes', {
      x: 960,
      y: 685,
      size: 34,
      color: 'muted',
    }).show(s.said('promises to wash the dishes'));
    const simp = s.math(['\\frac{3}{12} =', '\\frac{1}{4} =', '0.25'], {
      x: 960,
      y: 790,
      size: 56,
    });
    simp.part(0).show(s.said('But three twelfths simplifies'));
    simp.part(1).show(s.said('to one quarter'));
    simp.part(2).show(s.said('zero point two five'));
    s.text('terminates: Khaled washes the dishes', {
      x: 960,
      y: 895,
      size: 38,
      color: 'success',
    }).show(s.said('Khaled is washing the dishes'));
  },

  // Scene 7: Zero point nine recurring
  (s) => {
    s.text('Zero point nine recurring', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const rows = [];
    for (let k = 1; k <= 8; k += 1) {
      const x = k <= 4 ? 720 : 1200;
      const y = 250 + ((k - 1) % 4) * 90;
      rows.push(s.math(`\\frac{${k}}{9} = 0.\\dot{${k}}`, { x, y, size: 52 }));
    }
    rows[0].show(s.said('One ninth is'));
    rows[1].show(s.said('two ninths is'));
    const more = s.said('and so on');
    for (let k = 3; k <= 7; k += 1) rows[k - 1].show(more + 0.25 * (k - 3));
    rows[7].show(s.said('Eight ninths is'));
    const nine = s.math(['\\frac{9}{9} = 0.\\dot{9}', '= 1'], {
      x: 960,
      y: 640,
      size: 64,
      colors: ['brassDeep', 'success'],
    });
    nine.part(0).show(s.said('so nine ninths must be'));
    nine.part(1).show(s.said('zero point nine recurring equals one'));
    const pizza = s.said('With the pizza');
    rows.forEach((r) => r.hide(pizza));
    const sum = s.math(['\\frac{1}{3} + \\frac{2}{3} =', '1'], { x: 960, y: 300, size: 56 });
    sum.part(0).show(s.said('one third plus two thirds'));
    sum.part(1).show(s.said('is one whole'));
    const dec = s.math(['0.\\dot{3} + 0.\\dot{6} =', '0.\\dot{9}', '= 1'], {
      x: 960,
      y: 430,
      size: 56,
    });
    dec.part(0).show(s.said('In decimals'));
    dec.part(1).show(s.said('makes zero point nine recurring'));
    dec.part(2).show(s.said('which is exactly one'));
  },

  // Scene 8: Recap and your turn
  (s) => {
    s.text('Recap', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const rows = [
      ['Remainder 0: it terminates. A remainder comes back: it recurs.', 'a remainder of zero'],
      ['Dot notation: dots on the first and last digit that repeat.', 'Use dot notation'],
      ['Build new decimals from unit fractions you know.', 'build from unit fractions'],
      ['Simplest form, only 2s and 5s in the denominator: it terminates.', 'check the denominator'],
    ].map(([words, cue], i) => {
      const t = s.said(cue);
      const dot = s.dot(540, 240 + i * 72, { r: 7, color: 'brass' }).show(t);
      const line = s.text(words, { x: 566, y: 240 + i * 72, size: 34, anchor: 'left' }).show(t);
      return [dot, line];
    });
    const challenge = s.said('Your challenge');
    rows.forEach((pair) => pair.forEach((it) => it.hide(challenge)));
    s.rect(510, 230, 900, 190, { radius: 20, width: 3, fill: 'surface', layer: 'under' }).show(
      challenge + 0.3,
    );
    s.text('Challenge: a microbus ride of 25 minutes.', { x: 960, y: 290, size: 38 }).show(
      challenge + 0.3,
    );
    s.text('As a fraction of an hour: terminating or recurring?', {
      x: 960,
      y: 360,
      size: 34,
    }).show(s.said('As a fraction of an hour'));
    s.path('M 1380 210 A 20 20 0 1 1 1360 230', { color: 'brass', width: 4 }).draw(
      s.said('Pause the video'),
      0.6,
    );
    const a = s.math(['\\frac{25}{60} =', '\\frac{5}{12}'], { x: 960, y: 530, size: 56 });
    a.part(0).show(s.said('Twenty-five sixtieths'));
    a.part(1).show(s.said('to five twelfths'));
    const b = s.math(['12 = 2^2 \\times', '3'], { x: 960, y: 640, size: 56 });
    b.part(0).show(s.said('twelve is two squared'));
    b.part(1).show(s.said('twelve is two squared') + 0.8);
    s.ringAround(b.part(1), { color: 'danger', pad: 12 }).draw(s.said('Three is not a two'), 0.5);
    const c = s.math(['\\frac{5}{12} =', '0.41\\dot{6}'], {
      x: 960,
      y: 760,
      size: 60,
      colors: ['ink', 'skyDeep'],
    });
    const recurs = s.said('so it recurs');
    c.part(0).show(recurs);
    c.part(1).show(s.said('zero point four one six'));
    s.text('recurring: only the 6 repeats', { x: 960, y: 860, size: 36, color: 'brassDeep' }).show(
      s.said('with the six recurring'),
    );
  },
]);
