/* Scenes for "Inequalities: part 2" (Year 8, unit 2). One function per scene of script.md; a
 * step that goes with words takes its time from them (s.said), so it appears when the voice says
 * them. Rendered by tooling/lesson-video. */
/* global lessonVideo */

// A circle at the end of a solution set: closed (filled) when the end is included, open when not.
const ring = (s, x, y, closed, o = {}) =>
  s.circle(x, y, 17, {
    color: 'skyDeep',
    fill: closed ? 'skyDeep' : 'surface',
    width: 6,
    ...o,
  });
// A thick line from a circle at x to toX; with an arrow head when the values go on for ever.
const span = (s, x, y, toX, head, o = {}) => {
  const out = toX > x ? 1 : -1;
  const d = `M ${x + 21 * out} ${y} L ${head ? toX : toX - 21 * out} ${y}`;
  return head
    ? s.arrow(d, { color: 'skyDeep', width: 7, head: 20, ...o })
    : s.path(d, { color: 'skyDeep', width: 7, ...o });
};
const line = (s, tex, x, y, t, o = {}) => s.math(tex, { x, y, size: 52, ...o }).show(t);
const note = (s, words, x, y, t) => s.text(words, { x, y, size: 30, color: 'muted' }).show(t);

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Inequalities: part 2', { x: 960, y: 110, font: 'jost', size: 60 }).show(0);
    s.line(760, 170, 1160, 170, { color: 'brass', width: 3 }).draw(0.3, 0.6, 'out');
    s.box({ x: 960, y: 400, w: 760, h: 280, radius: 28, color: 'line', stroke: 2 }).show(0);
    s.text('Data left: 2000 MB', { x: 960, y: 320, font: 'jost', size: 52 }).show(0);
    s.text('keep at least 500 MB for maps', { x: 960, y: 420, size: 38 }).show(
      s.said('keep at least five hundred megabytes'),
    );
    s.text('each clip: 120 MB', { x: 960, y: 480, size: 38 }).show(
      s.said('uses one hundred and twenty megabytes'),
    );
    s.text('Eyad: "13 clips!"', { x: 960, y: 640, font: 'jost', size: 44, color: 'danger' }).show(
      s.said('He says thirteen'),
    );
    s.text('?', { x: 960, y: 800, font: 'jost', size: 110, color: 'brassDeep' }).show(
      s.said('the real answer'),
      0.4,
    );
  },

  // Scene 2: Solve it like an equation
  (s) => {
    line(s, '3x - 4 < 11', 560, 240, s.said('Take three x minus four'));
    note(s, '+4 on both sides', 560, 315, s.said('Add four to both sides'));
    line(s, '3x < 15', 560, 390, s.said('to get three x is less than fifteen'));
    note(s, '÷3 on both sides', 560, 465, s.said('divide both sides by three'));
    line(s, 'x < 5', 560, 540, s.said('so x is less than five'));
    s.text('equation: one value', { x: 1360, y: 300, size: 36 }).show(
      s.said('An equation has one answer'),
    );
    s.text('inequality: a range', { x: 1360, y: 380, size: 36 }).show(
      s.said('every number below five works'),
    );
    const set = s.said('called the solution set');
    s.math('\\text{solution set: } x < 5', { x: 1360, y: 480, size: 44, color: 'success' }).show(
      set,
    );
    const nl = s.numberLine({ x1: 560, x2: 1360, y: 720, min: 0, max: 8 });
    nl.group.show(set, 0.4);
    const open = s.said('an open circle at five');
    ring(s, nl.xOf(5), 660, false).show(open);
    span(s, nl.xOf(5), 660, 490, true).draw(open + 0.3, 0.7);
  },

  // Scene 3: The unknown on both sides
  (s) => {
    line(s, '5x + 2 \\ge 2x + 14', 560, 230, s.said('Take five x plus two'));
    const sub = s.said('Subtract two x, then subtract two');
    line(s, '3x + 2 \\ge 14', 560, 340, sub);
    line(s, '3x \\ge 12', 560, 450, sub + 1.2);
    line(s, 'x \\ge 4', 560, 560, s.said('So x is greater than or equal to four'), {
      color: 'success',
    });
    const nl = s.numberLine({ x1: 260, x2: 860, y: 700, min: 0, max: 8 });
    const cl = s.said('with a closed circle at four');
    nl.group.show(cl, 0.4);
    ring(s, nl.xOf(4), 640, true).show(cl + 0.2);
    span(s, nl.xOf(4), 640, 920, true).draw(cl + 0.4, 0.6);
    s.text('Check', { x: 1360, y: 220, font: 'jost', size: 40 }).show(
      s.said('Check it with three values'),
    );
    line(s, 'x = 4:\\ 22 \\ge 22\\ \\checkmark', 1360, 320, s.said('four gives twenty-two'), {
      size: 44,
      color: 'success',
    });
    line(s, 'x = 5:\\ 27 \\ge 24\\ \\checkmark', 1360, 420, s.said('and five works too'), {
      size: 44,
      color: 'success',
    });
    line(s, 'x = 3:\\ 17 \\ge 20 \\text{ is false}', 1360, 520, s.said('but three does not'), {
      size: 44,
      color: 'danger',
    });
  },

  // Scene 4: A negative number reverses the sign
  (s) => {
    const first = s.group();
    const top = s.numberLine({ parent: first, x1: 560, x2: 1360, y: 330, min: -4, max: 4 });
    const bot = s.numberLine({ parent: first, x1: 560, x2: 1360, y: 600, min: -4, max: 4 });
    first.show(0);
    const pos = s.said('Three is greater than one');
    s.dot(top.xOf(1), 330, { parent: first, color: 'brassDeep', r: 13 }).show(pos);
    s.dot(top.xOf(3), 330, { parent: first, color: 'brassDeep', r: 13 }).show(pos);
    s.math('3 > 1', { parent: first, x: 1580, y: 270, size: 48 }).show(pos);
    const neg = s.said('negative three is less than negative one');
    s.dot(bot.xOf(-1), 600, { parent: first, color: 'brassDeep', r: 13 }).show(neg);
    s.dot(bot.xOf(-3), 600, { parent: first, color: 'brassDeep', r: 13 }).show(neg);
    s.math('-3 < -1', { parent: first, x: 1580, y: 540, size: 48 }).show(neg);
    s.text('× or ÷ by a negative number: reverse the sign', {
      parent: first,
      x: 960,
      y: 760,
      size: 40,
      color: 'brassDeep',
    }).show(s.said('reverses the sign'));
    const go = s.said('So for negative two x');
    first.hide(go - 0.4, 0.3);
    line(s, '-2x > 6', 560, 260, go);
    note(s, '÷(−2): reverse the sign', 560, 335, s.said('turn the sign round'));
    line(s, 'x < -3', 560, 410, s.said('so x is less than negative three'), { color: 'success' });
    line(s, '\\text{Eyad: } x > -3', 1360, 260, s.said('Eyad forgot to turn it'), {
      color: 'danger',
    });
    line(s, 'x = 0:\\ -2 \\times 0 = 0', 1360, 380, s.said('Test zero'), { size: 46 });
    line(s, '0 > 6 \\text{ is false}', 1360, 480, s.said('zero is not greater than six'), {
      size: 46,
      color: 'danger',
    });
  },

  // Scene 5: Two-sided inequalities
  (s) => {
    const parts = s.math(['3 <', '2x + 1', '\\le 11'], { x: 960, y: 230, size: 60 });
    parts.show(s.said('Take three is less than'));
    const sub = s.said('Subtract one from all three parts');
    note(s, '−1 from all three parts', 960, 305, sub);
    line(s, '2 < 2x \\le 10', 960, 380, s.said('to get two is less than two x'), { size: 60 });
    note(s, '÷2 for all three parts', 960, 455, s.said('Divide all three parts by two'));
    line(s, '1 < x \\le 5', 960, 530, s.said('so one is less than x'), {
      size: 60,
      color: 'success',
    });
    const nl = s.numberLine({ x1: 560, x2: 1360, y: 760, min: -1, max: 7 });
    const show = s.said('that is an open circle at one');
    nl.group.show(show - 0.3, 0.3);
    ring(s, nl.xOf(1), 700, false).show(show);
    span(s, nl.xOf(1), 700, nl.xOf(5), false).draw(show + 0.3, 0.5);
    ring(s, nl.xOf(5), 700, true).show(s.said('a closed circle at five'));
  },

  // Scene 6: Brackets, and a check that catches a mistake
  (s) => {
    line(s, '4(x + 2) \\le 3x - 1', 960, 220, 0, { size: 56 });
    line(s, '\\text{Farah: } x \\le -3', 560, 340, s.said('She got x is less than'));
    line(s, '4(-3 + 2) = -4', 560, 450, s.said('The left side is negative four'), { size: 46 });
    line(s, '3(-3) - 1 = -10', 560, 540, s.said('the right side is negative ten'), { size: 46 });
    line(s, '-4 \\le -10 \\text{ is false}', 560, 630, s.said('and negative four is not'), {
      size: 46,
      color: 'danger',
    });
    line(s, '4(x + 2) = 4x + 8', 1360, 340, s.said('four times two is eight'), {
      size: 46,
      color: 'success',
    });
    line(s, '4x + 8 \\le 3x - 1', 1360, 450, s.said('With four x plus eight'), { size: 46 });
    line(
      s,
      'x \\le -9',
      1360,
      560,
      s.said('the answer is x is less than or equal to negative nine'),
      {
        size: 52,
        color: 'success',
      },
    );
  },

  // Scene 7: Eyad's data
  (s) => {
    s.math('\\text{at least: } \\ge', { x: 640, y: 220, size: 44 }).show(
      s.said('At least means greater than or equal to'),
    );
    s.math('\\text{not more than: } \\le', { x: 1280, y: 220, size: 44 }).show(
      s.said('not more than means less than or equal to'),
    );
    line(s, '2000 - 120c \\ge 500', 960, 340, s.said('so two thousand minus'));
    line(s, '-120c \\ge -1500', 960, 450, s.said('Take two thousand from both sides'));
    note(s, '÷(−120): reverse the sign', 1380, 450, s.said('reverse the sign'));
    line(s, 'c \\le 12.5', 960, 560, s.said('That gives c is less than or equal to'));
    const most = s.said('Eyad can watch twelve clips');
    s.text('12 clips at most', { x: 960, y: 670, font: 'jost', size: 44, color: 'success' }).show(
      most,
    );
    for (let i = 0; i < 12; i++) {
      s.box({
        x: 630 + i * 60,
        y: 760,
        w: 44,
        h: 32,
        radius: 6,
        color: 'skyDeep',
        fill: 'tile',
      }).show(most + 0.3 + i * 0.08);
    }
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['Solve like an equation: the same to both sides', 'To recap'],
      ['× or ÷ by a negative number: reverse the sign', 'and reverse the sign when'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      const y = 280 + i * 120;
      s.dot(474, y, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 500, y, anchor: 'left', size: 38 }).show(at, 0.3);
    });
    const turn = s.said('Now it is your turn');
    list.hide(turn - 0.4, 0.3);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 300, w: 900, h: 150, radius: 28, color: 'line', stroke: 2 });
    s.math('\\text{Solve } 7 - 3x \\ge 19.', { parent: card, x: 960, y: 300, size: 48 });
    card.show(turn, 0.4);
    s.compassArc(960, 450, 30, s.said('Pause the video'), 0.6);
    line(s, '-3x \\ge 12', 960, 570, s.said('Take seven from both sides'));
    line(s, 'x \\le -4', 960, 670, s.said('so x is less than or equal to negative four'), {
      color: 'success',
    });
    line(s, '2000 - 13 \\times 120 = 440 < 500', 960, 770, s.said('And Eyad watched thirteen'), {
      size: 44,
      color: 'danger',
    });
  },
]);
