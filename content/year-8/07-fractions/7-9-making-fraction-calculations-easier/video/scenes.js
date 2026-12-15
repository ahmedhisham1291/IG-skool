/* Scenes for "Making fraction calculations easier: part 1" (Year 8, lesson 7.9). One function per
 * scene of script.md; a step that goes with words takes its time from them (s.said), so it appears
 * when the voice says them. Bars and the ribbon are placed from their values, so every picture is
 * to scale. Rendered by tooling/lesson-video. */
/* global lessonVideo */
const heading = (s, words) => s.text(words, { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
// A bar of one whole from x0 to x0 + w at height y, cut into n equal parts, the first k shaded.
const bar = (s, { x0, w, y, n, k, fill = 'tile', h = 70 }) => {
  const parts = [];
  for (let i = 0; i < n; i += 1) {
    parts.push(
      s.rect(x0 + (i * w) / n, y - h / 2, w / n, h, {
        width: 2,
        fill: i < k ? fill : 'surface',
        layer: 'under',
      }),
    );
  }
  return parts;
};
const showAll = (items, t, step = 0) => items.forEach((it, i) => it.show(t + i * step));

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Making fraction calculations easier', { x: 960, y: 150, font: 'jost', size: 52 }).show(
      0,
    );
    s.rect(500, 280, 400, 100, { radius: 20, width: 3, fill: 'surface', layer: 'under' }).show(0);
    s.text('Marwan: in his head', { x: 700, y: 330, size: 36 }).show(0);
    s.rect(1020, 280, 400, 100, { radius: 20, width: 3, fill: 'surface', layer: 'under' }).show(0);
    s.text('Reem: calculator', { x: 1220, y: 330, size: 36 }).show(0);
    s.math(['\\frac{3}{4} + \\frac{3}{8} =', '?'], { x: 960, y: 520, size: 72 }).show(
      s.said('three quarters plus three eighths'),
    );
    s.math('1\\frac{1}{8}\\,!', { x: 960, y: 660, size: 72, color: 'skyDeep' }).pop(
      s.said('Marwan shouts one and an eighth'),
    );
    s.text('?', { x: 960, y: 790, font: 'jost', size: 96, color: 'brassDeep' }).pop(
      s.said('the one race he lost'),
    );
  },

  // Scene 2: One denominator is a multiple of the other
  (s) => {
    heading(s, 'One denominator is a multiple of the other');
    const quarters = bar(s, { x0: 660, w: 600, y: 270, n: 4, k: 3 });
    showAll(quarters, 0);
    const change = s.said('change three quarters into six eighths');
    const eighths = bar(s, { x0: 660, w: 600, y: 270, n: 8, k: 6 });
    quarters.forEach((q) => q.hide(change));
    showAll(eighths, change);
    s.math('\\frac{3}{4} = \\frac{6}{8}', { x: 960, y: 380, size: 52 }).show(change);
    const plus = s.said('Six eighths plus three eighths');
    showAll(bar(s, { x0: 660, w: 600, y: 480, n: 8, k: 3, fill: 'successSoft' }), plus);
    const sum = s.math(['\\frac{6}{8} + \\frac{3}{8} =', '\\frac{9}{8} =', '1\\frac{1}{8}'], {
      x: 960,
      y: 600,
      size: 56,
    });
    sum.part(0).show(plus);
    sum.part(1).show(s.said('is nine eighths'));
    sum.part(2).show(s.said('which is one and one eighth'));
    const minus = s.math(
      [
        '\\frac{5}{6} - \\frac{1}{3} =',
        '\\frac{5}{6} - \\frac{2}{6} =',
        '\\frac{3}{6} =',
        '\\frac{1}{2}',
      ],
      { x: 960, y: 760, size: 52 },
    );
    minus.part(0).show(s.said('five sixths minus one third'));
    minus.part(1).show(s.said('five sixths minus two sixths'));
    minus.part(2).show(s.said('That is three sixths'));
    minus.part(3).show(s.said('simplifies to one half'));
  },

  // Scene 3: A shortcut for any two fractions
  (s) => {
    heading(s, 'A shortcut for any two fractions');
    s.math('\\frac{\\skyDeep{2}}{\\brassDeep{3}} + \\frac{\\brassDeep{1}}{\\skyDeep{5}}', {
      x: 700,
      y: 330,
      size: 96,
    }).show(s.said('Take two thirds plus one fifth'));
    const at = { x: 1060, size: 44, anchor: 'left' };
    s.math('\\skyDeep{2 \\times 5 = 10}', { ...at, y: 250 }).show(s.said('two times five is ten'));
    s.math('\\brassDeep{1 \\times 3 = 3}', { ...at, y: 320 }).show(
      s.said('one times three is three'),
    );
    s.text('top: 13', { ...at, y: 390 }).show(s.said('thirteen, the new numerator'));
    s.text('bottom: 3 × 5 = 15', { ...at, y: 450 }).show(s.said('three times five'));
    s.math('= \\frac{13}{15}', { x: 700, y: 490, size: 64, color: 'success' }).show(
      s.said('the answer is thirteen fifteenths'),
    );
    const wrong = s.math(['\\frac{1}{2} + \\frac{1}{3} =', '\\frac{2}{5}'], {
      x: 960,
      y: 640,
      size: 56,
      color: 'danger',
    });
    wrong.part(0).show(s.said('Marwan once rushed'));
    wrong.part(1).show(s.said('He got two fifths'));
    s.math('\\frac{2}{5} < \\frac{1}{2}', { x: 1340, y: 640, size: 44, color: 'danger' }).show(
      s.said('less than the one half'),
    );
    const right = s.math(['\\frac{1}{2} + \\frac{1}{3} =', '\\frac{3 + 2}{6} =', '\\frac{5}{6}'], {
      x: 960,
      y: 790,
      size: 56,
      color: 'success',
    });
    right.part(0).show(s.said('The right answer is'));
    right.part(1).show(s.said('three plus two, over six'));
    right.part(2).show(s.said('which is five sixths'));
  },

  // Scene 4: Dividing a whole number by a fraction
  (s) => {
    heading(s, 'Dividing a whole number by a fraction');
    const [x0, x1, y] = [360, 1560, 300];
    const M = (m) => x0 + ((x1 - x0) * m) / 9;
    s.rect(x0, y - 14, x1 - x0, 28, { width: 2, fill: 'dangerSoft', layer: 'under' }).show(0);
    for (let m = 0; m <= 9; m += 1) {
      s.line(M(m), y + 20, M(m), y + 36, { width: 2, color: 'muted' }).show(0);
      s.text(String(m), { x: M(m), y: y + 62, size: 28, color: 'muted' }).show(0);
    }
    s.text('9 m of ribbon', { x: 960, y: 220, size: 36 }).show(s.said('nine metres of ribbon'));
    const bows = s.said('three fifths of a metre');
    for (let b = 1; b <= 15; b += 1) {
      s.line(M((3 * b) / 5), y - 26, M((3 * b) / 5), y + 14, { width: 3, color: 'ink' }).show(
        bows + 0.1 * b,
      );
    }
    const div = s.math(['9 \\div \\frac{3}{5}', '= 9 \\times 5 \\div 3', '= 45 \\div 3', '= 15'], {
      x: 960,
      y: 500,
      size: 60,
    });
    div.part(0).show(s.said('work out nine divided by three fifths'));
    div.part(1).show(s.said('Multiply nine by the denominator'));
    div.part(2).show(s.said('to get forty-five'));
    div.part(3).show(s.said('to get fifteen bows'));
    s.text('15 bows', { x: 960, y: 590, size: 40, color: 'success' }).show(
      s.said('to get fifteen bows'),
    );
    s.math('9 \\times \\frac{3}{5} = 5.4 \\text{ bows}', {
      x: 960,
      y: 700,
      size: 52,
      color: 'danger',
    }).show(s.said('Marwan multiplied nine by three fifths'));
    s.text('0.4 of a bow?', { x: 960, y: 800, size: 38, color: 'muted' }).show(
      s.said('four tenths of a bow'),
    );
  },

  // Scene 5: Brackets first
  (s) => {
    heading(s, 'Brackets first');
    s.math('\\frac{3}{4} \\times \\left(\\frac{1}{2} + \\frac{5}{6}\\right)', {
      x: 960,
      y: 260,
      size: 72,
    }).show(s.said('The question was'));
    const wrong = s.math(['\\frac{3}{4} \\times \\frac{1}{2} + \\frac{5}{6} =', '1\\frac{5}{24}'], {
      x: 960,
      y: 410,
      size: 52,
      color: 'danger',
    });
    wrong.part(0).show(s.said('Marwan multiplied first'));
    wrong.part(1).show(s.said('one and five twenty-fourths'));
    s.line(740, 410, 1180, 410, {
      color: 'danger',
      width: 4,
      allow: 'a strike-through over the wrong working',
    }).draw(s.said('brackets always come first'), 0.5);
    const br = s.math(['\\frac{1}{2} + \\frac{5}{6} =', '\\frac{8}{6} =', '\\frac{4}{3}'], {
      x: 960,
      y: 560,
      size: 56,
    });
    br.part(0).show(s.said('One half plus five sixths'));
    br.part(1).show(s.said('is eight sixths'));
    br.part(2).show(s.said('which is four thirds'));
    const res = s.math(['\\frac{3}{4} \\times \\frac{4}{3} =', '1'], {
      x: 960,
      y: 690,
      size: 60,
      color: 'success',
    });
    res.part(0).show(s.said('Three quarters times four thirds'));
    res.part(1).show(s.said('is exactly one'));
    s.text('Calculator 1, Marwan 1', { x: 960, y: 820, size: 40, color: 'skyDeep' }).show(
      s.said('the calculator won this race'),
    );
  },

  // Scene 6: Make wholes and take out a common factor
  (s) => {
    heading(s, 'Make wholes, take out a common factor');
    s.math('\\frac{2}{7} + \\frac{3}{5} + \\frac{5}{7}', { x: 960, y: 250, size: 60 }).show(
      s.said('Two sevenths plus three fifths plus five sevenths'),
    );
    const whole = s.math(
      [
        '\\left(\\frac{2}{7} + \\frac{5}{7}\\right) + \\frac{3}{5} =',
        '1 + \\frac{3}{5} =',
        '1\\frac{3}{5}',
      ],
      { x: 960, y: 380, size: 56 },
    );
    whole.part(0).show(s.said('the sevenths make one'));
    whole.part(1).show(s.said('the sevenths make one') + 0.6);
    whole.part(2).show(s.said('the answer is one and three fifths'));
    const sum = s.math(['\\frac{3}{4}', '\\times 17 +', '\\frac{3}{4}', '\\times 3'], {
      x: 960,
      y: 540,
      size: 60,
    });
    sum.write(s.said('Reem buys seventeen'), 0.3);
    const cf = s.said('is a common factor of both parts');
    s.ringAround(sum.part(0), { pad: 8 }).draw(cf, 0.4);
    s.ringAround(sum.part(2), { pad: 8 }).draw(cf + 0.3, 0.4);
    s.math('= \\frac{3}{4} \\times (17 + 3)', { x: 960, y: 650, size: 56 }).show(
      s.said('add the cartons first'),
    );
    s.math('= \\frac{3}{4} \\times 20 = 15', { x: 960, y: 760, size: 56, color: 'success' }).show(
      s.said('three quarters times twenty gives fifteen'),
    );
    s.text('litres', { x: 1230, y: 760, size: 40, color: 'success', anchor: 'left' }).show(
      s.said('fifteen litres of juice'),
    );
  },

  // Scene 7: A word problem
  (s) => {
    heading(s, 'A word problem');
    const [x0, w, y] = [480, 960, 320];
    const parts = bar(s, { x0, w, y, n: 12, k: 0, h: 80 });
    showAll(parts, 0);
    const walk = s.said('one third of the students walk');
    for (let i = 0; i < 4; i += 1) parts[i].color(walk, 'skyDeep', 0.3);
    s.rect(x0, y - 40, (4 * w) / 12, 80, { width: 0, fill: 'tile', layer: 'under' }).show(walk);
    s.text('walk: 1/3', { x: x0 + (2 * w) / 12, y: y + 75, size: 32 }).show(walk);
    const bus = s.said('one quarter take the microbus');
    s.rect(x0 + (4 * w) / 12, y - 40, (3 * w) / 12, 80, {
      width: 0,
      fill: 'successSoft',
      layer: 'under',
    }).show(bus);
    s.text('microbus: 1/4', { x: x0 + (5.5 * w) / 12, y: y + 75, size: 32 }).show(bus);
    const carQ = s.text('car: ?', { x: x0 + (9.5 * w) / 12, y: y + 75, size: 32 });
    carQ.show(s.said('The rest come by car'));
    const add = s.math(['\\frac{1}{3} + \\frac{1}{4} =', '\\frac{4 + 3}{12} =', '\\frac{7}{12}'], {
      x: 960,
      y: 540,
      size: 56,
    });
    add.part(0).show(s.said('First add one third and one quarter'));
    add.part(1).show(s.said('Four plus three is seven'));
    add.part(2).show(s.said('so seven twelfths walk or ride'));
    const rest = s.math(['1 - \\frac{7}{12} =', '\\frac{5}{12}'], {
      x: 960,
      y: 670,
      size: 60,
      color: 'success',
    });
    const t = s.said('one whole minus seven twelfths');
    rest.part(0).show(t);
    const five = s.said('which is five twelfths');
    rest.part(1).show(five);
    carQ.hide(five);
    s.text('car: 5/12', { x: x0 + (9.5 * w) / 12, y: y + 75, size: 32, color: 'success' }).show(
      five + 0.3,
    );
  },

  // Scene 8: Recap and your turn
  (s) => {
    s.text('Recap', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const rows = [
      [
        'One denominator a multiple of the other: change one. Otherwise multiply across.',
        'To recap',
      ],
      ['Whole number ÷ fraction: × the denominator, ÷ the numerator.', 'To divide a whole number'],
      ['Brackets first. Look for wholes and common factors.', 'Brackets come first'],
    ].map(([words, cue], i) => {
      const t = s.said(cue);
      const dot = s.dot(540, 240 + i * 72, { r: 7, color: 'brass' }).show(t);
      const line = s.text(words, { x: 566, y: 240 + i * 72, size: 32, anchor: 'left' }).show(t);
      return [dot, line];
    });
    const challenge = s.said('Your challenge');
    rows.forEach((pair) => pair.forEach((it) => it.hide(challenge)));
    s.rect(510, 230, 900, 190, { radius: 20, width: 3, fill: 'surface', layer: 'under' }).show(
      challenge + 0.3,
    );
    s.text('Challenge: 12 litres of juice, glasses of 2/3 litre.', {
      x: 960,
      y: 290,
      size: 36,
    }).show(challenge + 0.3);
    s.text('How many glasses can Reem fill?', { x: 960, y: 360, size: 34 }).show(
      s.said('how many glasses can she fill'),
    );
    s.path('M 1380 210 A 20 20 0 1 1 1360 230', { color: 'brass', width: 4 }).draw(
      s.said('Pause the video'),
      0.6,
    );
    const a = s.math(['12 \\div \\frac{2}{3}', '= 12 \\times 3 \\div 2', '= 36 \\div 2', '= 18'], {
      x: 960,
      y: 560,
      size: 60,
    });
    a.part(0).show(s.said('Twelve times three'));
    a.part(1).show(s.said('Twelve times three'));
    a.part(2).show(s.said('thirty-six divided by two'));
    a.part(3).show(s.said('is eighteen'));
    s.text('18 glasses', { x: 960, y: 660, size: 40, color: 'success' }).show(
      s.said('she fills eighteen glasses'),
    );
    s.text('Marwan 2, Calculator 1', { x: 960, y: 760, size: 40, color: 'skyDeep' }).show(
      s.said('Marwan finally beats the calculator'),
    );
  },
]);
