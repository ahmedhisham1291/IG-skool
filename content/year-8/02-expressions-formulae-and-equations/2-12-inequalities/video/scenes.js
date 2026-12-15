/* Scenes for "Inequalities: part 1" (Year 8, lesson 2.12). One function per scene of script.md;
 * a step that goes with words takes its time from them (s.said), so it appears when the voice
 * says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */

// A circle at the end of a range: closed (filled) when the end is included, open when not.
const ring = (s, x, y, closed, o = {}) =>
  s.circle(x, y, 17, {
    color: 'skyDeep',
    fill: closed ? 'skyDeep' : 'surface',
    width: 6,
    ...o,
  });
// A thick line from a circle at x to toX; with an arrow head when the values go on for ever.
const span = (s, x, y, toX, head, o = {}) => {
  const d = `M ${x + (toX > x ? 21 : -21)} ${y} L ${toX + (toX > x ? -21 : 21) * (head ? 0 : 1)} ${y}`;
  return head
    ? s.arrow(d, { color: 'skyDeep', width: 7, head: 20, ...o })
    : s.path(d, { color: 'skyDeep', width: 7, ...o });
};
const line = (s, tex, x, y, t, o = {}) => s.math(tex, { x, y, size: 52, ...o }).show(t);

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Inequalities: part 1', { x: 960, y: 110, font: 'jost', size: 60 }).show(0);
    s.line(760, 170, 1160, 170, { color: 'brass', width: 3 }).draw(0.3, 0.6, 'out');
    s.box({ x: 960, y: 380, w: 900, h: 250, radius: 28, color: 'line', stroke: 2 }).show(0);
    s.text('Nile Cup', { x: 960, y: 320, font: 'jost', size: 52 }).show(0);
    s.text('Level: at least 15 and less than 30', { x: 960, y: 420, size: 40 }).show(
      s.said('at least fifteen and less than thirty'),
    );
    s.text('Lina: level 15', { x: 700, y: 620, font: 'jost', size: 40 }).show(
      s.said('His sister Lina'),
    );
    const sure = s.said('Tarek is sure');
    s.text('Tarek: level 30', { x: 1220, y: 620, font: 'jost', size: 40 }).show(sure);
    s.text('"I\'m in!"', { x: 1220, y: 690, size: 36, color: 'danger' }).show(sure + 0.5);
    s.text('?', { x: 960, y: 830, font: 'jost', size: 110, color: 'brassDeep' }).show(
      s.said('who can play'),
      0.4,
    );
  },

  // Scene 2: Four signs
  (s) => {
    const signs = [
      ['<', 'less than', 'The first means is less than'],
      ['>', 'greater than', 'the second means is greater than'],
      ['≤', 'less than or equal to', 'they mean less than or equal to'],
      ['≥', 'greater than or equal to', 'and greater than or equal to'],
    ];
    signs.forEach(([sign, words, said], i) => {
      const x = 390 + i * 380;
      s.box({ x, y: 360, w: 300, h: 180, radius: 20, color: 'line', stroke: 2 }).show(0);
      s.text(sign, { x, y: 360, font: 'jost', size: 96 }).show(0);
      s.text(words, { x, y: 490, size: 30 }).show(s.said(said));
    });
    s.math('\\text{at least } 15:\\ L \\ge 15', { x: 640, y: 610, size: 44 }).show(
      s.said('So at least fifteen means'),
    );
    s.math('\\text{at most } 15:\\ L \\le 15', { x: 1280, y: 610, size: 44 }).show(
      s.said('at most fifteen means'),
    );
    line(s, 'x > 7:', 700, 740, s.said('And x greater than seven'), { size: 48 });
    [
      ['7.1', 880, 'like seven point one'],
      ['9', 1010, 'nine'],
      ['1000', 1150, 'or a thousand'],
    ].forEach(([v, x, said]) => line(s, v, x, 740, s.said(said), { size: 48, color: 'success' }));
  },

  // Scene 3: Circles on a number line
  (s) => {
    const top = s.numberLine({ x1: 560, x2: 1360, y: 400, min: -5, max: 5 });
    const bot = s.numberLine({ x1: 560, x2: 1360, y: 700, min: -5, max: 5 });
    top.group.show(0);
    bot.group.show(0);
    line(s, 'x \\ge -2', 300, 340, 0, { size: 48 });
    line(s, 'x < 3', 300, 640, 0, { size: 48 });
    ring(s, top.xOf(-2), 340, true).show(s.said('put a closed circle on negative two'));
    span(s, top.xOf(-2), 340, 1430, true).draw(s.said('draw a line to the right'), 0.7);
    ring(s, bot.xOf(3), 640, false).show(s.said('put an open circle on three'));
    span(s, bot.xOf(3), 640, 490, true).draw(s.said('draw the arrow to the left'), 0.7);
    const rule = s.said('Closed circles go with');
    s.text('closed circle: ≤ and ≥', { x: 760, y: 880, size: 36 }).show(rule);
    s.text('open circle: < and >', { x: 1180, y: 880, size: 36 }).show(rule + 0.8);
  },

  // Scene 4: Two-sided inequalities and intervals
  (s) => {
    const nl = s.numberLine({ x1: 560, x2: 1360, y: 470, min: 10, max: 35, step: 5 });
    nl.group.show(0);
    line(s, '15 \\le L < 30', 960, 220, s.said('the rule becomes fifteen'), { size: 60 });
    const lo = s.said('a closed circle on fifteen');
    ring(s, nl.xOf(15), 410, true).show(lo);
    span(s, nl.xOf(15), 410, nl.xOf(30), false).draw(lo + 0.3, 0.6);
    ring(s, nl.xOf(30), 410, false).show(s.said('an open circle on thirty'));
    s.text('Lina ✓', { x: nl.xOf(15), y: 580, size: 34, color: 'success' }).show(
      s.said('So Lina, on level fifteen'),
    );
    s.text('Tarek ✗', { x: nl.xOf(30), y: 580, size: 34, color: 'danger' }).show(
      s.said('Tarek, on level thirty, is out'),
    );
    s.math('-2 \\le x \\le 3:\\ \\text{closed interval}', { x: 960, y: 690, size: 42 }).show(
      s.said('If both ends are included'),
    );
    s.math('-2 < x < 3:\\ \\text{open interval}', { x: 960, y: 775, size: 42 }).show(
      s.said('if neither end is'),
    );
    s.math('15 \\le L < 30:\\ \\text{neither}', {
      x: 960,
      y: 860,
      size: 42,
      color: 'brassDeep',
    }).show(s.said('neither open nor closed'));
  },

  // Scene 5: Integers between the ends
  (s) => {
    line(s, '-3.5 < x \\le 2', 960, 220, 0, { size: 60 });
    const nl = s.numberLine({ x1: 560, x2: 1360, y: 480, min: -5, max: 3 });
    nl.group.show(0);
    ring(s, nl.xOf(-3.5), 420, false).show(0);
    span(s, nl.xOf(-3.5), 420, nl.xOf(2), false).show(0);
    ring(s, nl.xOf(2), 420, true).show(0);
    s.circle(nl.xOf(-4), 480, 30, { color: 'danger', width: 4 }).show(
      s.said('Negative four is to the left'),
    );
    const dot = (v, t) => s.dot(nl.xOf(v), 480, { color: 'brassDeep', r: 12 }).show(t);
    dot(-3, s.said('so the smallest integer is negative three'));
    dot(2, s.said('so the largest integer is two'));
    const list = s.said('That gives six integers');
    [-2, -1, 0, 1].forEach((v, i) => dot(v, list + i * 0.2));
    s.math('-3,\\ -2,\\ -1,\\ 0,\\ 1,\\ 2', { x: 960, y: 650, size: 48 }).show(list);
    s.text('six integers', { x: 960, y: 730, size: 36, color: 'success' }).show(list + 0.6);
    const wrong = s.math('\\text{Tarek: } {-4},\\ {-3},\\ \\ldots', {
      x: 820,
      y: 850,
      size: 42,
      color: 'danger',
    });
    wrong.show(s.said('Tarek started his list'));
    s.text('✗ not included', { x: 1180, y: 850, size: 34, color: 'danger' }).show(
      s.said('grabbing an end'),
    );
  },

  // Scene 6: Equivalent inequalities
  (s) => {
    line(s, 'x > 4', 560, 230, s.said('Start with x greater than four'));
    s.text('+3 on both sides', { x: 560, y: 300, size: 30, color: 'muted' }).show(
      s.said('add three to both sides'),
    );
    line(s, 'x + 3 > 7', 560, 365, s.said('to get x plus three'));
    s.text('×2 on both sides', { x: 560, y: 435, size: 30, color: 'muted' }).show(
      s.said('multiply both sides by two'),
    );
    line(s, '2x > 8', 560, 500, s.said('to get two x'));
    const same = s.said('All three have exactly the same solutions');
    const nl = s.numberLine({ x1: 260, x2: 860, y: 700, min: 0, max: 8 });
    nl.group.show(same, 0.4);
    ring(s, nl.xOf(4), 640, false).show(same + 0.3);
    span(s, nl.xOf(4), 640, 920, true).draw(same + 0.5, 0.6);
    s.text('same solutions', { x: 560, y: 575, size: 34, color: 'success' }).show(same);
    line(s, '15 \\le L < 30', 1380, 300, s.said('read a rule from right to left'));
    s.text('turn both signs round', { x: 1380, y: 380, size: 30, color: 'muted' }).show(
      s.said('if you turn both signs round'),
    );
    const rule = s.said('Thirty is greater than L');
    line(s, '30 > L \\ge 15', 1380, 460, rule);
    s.text('the same rule', { x: 1380, y: 540, size: 34, color: 'success' }).show(
      s.said('is still the Nile Cup rule'),
    );
  },

  // Scene 7: Joining two inequalities
  (s) => {
    const nl = s.numberLine({ x1: 560, x2: 1360, y: 640, min: -5, max: 8 });
    nl.group.show(0);
    const one = s.group();
    s.math('p > -1 \\text{ and } p \\le 6', { parent: one, x: 960, y: 200, size: 52 });
    one.show(0);
    const turn = s.math('-1 < p', { x: 960, y: 290, size: 52 });
    turn.show(s.said('Write the first one as negative one is less than p'));
    const both = s.said('Negative one is less than p, which');
    turn.hide(both - 0.3, 0.3);
    const joined = s.math('-1 < p \\le 6', { x: 960, y: 290, size: 52, color: 'success' });
    joined.show(both);
    const arrows = s.group();
    ring(s, nl.xOf(-1), 460, false, { parent: arrows });
    span(s, nl.xOf(-1), 460, 1430, true, { parent: arrows });
    ring(s, nl.xOf(6), 530, true, { parent: arrows });
    span(s, nl.xOf(6), 530, 490, true, { parent: arrows });
    arrows.show(s.said('like p greater than negative one'), 0.5);
    const over = s.said('where the two arrows overlap');
    const overlap = s.line(nl.xOf(-1), 590, nl.xOf(6), 590, { color: 'success', width: 9 });
    overlap.draw(over, 0.6);
    const apart = s.said('But p less than negative three');
    [one, arrows, overlap, joined].forEach((it) => it.hide(apart - 0.4, 0.3));
    line(s, 'p < -3 \\text{ and } p > 5', 960, 200, apart);
    const two = s.group();
    ring(s, nl.xOf(-3), 500, false, { parent: two });
    span(s, nl.xOf(-3), 500, 490, true, { parent: two });
    ring(s, nl.xOf(5), 500, false, { parent: two });
    span(s, nl.xOf(5), 500, 1430, true, { parent: two });
    two.show(apart + 0.5, 0.4);
    s.text('no number fits both', { x: 960, y: 780, size: 38, color: 'danger' }).show(
      s.said('the two arrows never meet'),
    );
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['Open circle: < and >. Closed circle: ≤ and ≥', 'To recap'],
      ['Listing integers: check whether each end is included', 'Before you list integers'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      const y = 280 + i * 120;
      s.dot(474, y, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 500, y, anchor: 'left', size: 38 }).show(at, 0.3);
    });
    const turn = s.said('Now it is your turn');
    list.hide(turn - 0.4, 0.3);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 300, w: 1000, h: 180, radius: 28, color: 'line', stroke: 2 });
    s.math('\\text{Join } x \\ge -1.5 \\text{ and } x < 4.', {
      parent: card,
      x: 960,
      y: 270,
      size: 44,
    });
    s.text('List the integers.', { parent: card, x: 960, y: 335, size: 36 });
    card.show(turn, 0.4);
    s.compassArc(960, 460, 30, s.said('Pause the video'), 0.6);
    line(s, '-1.5 \\le x < 4', 960, 580, s.said('The answer is'));
    line(s, '-1,\\ 0,\\ 1,\\ 2,\\ 3', 960, 670, s.said('so the integers are'), {
      color: 'success',
    });
    s.text('Tarek: level 30, next cup, 10 seconds', {
      x: 960,
      y: 770,
      size: 34,
      color: 'muted',
    }).show(s.said('And Tarek was put'));
  },
]);
