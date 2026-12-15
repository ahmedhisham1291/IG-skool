/* Scenes for "Square roots and cube roots" (Year 8, lesson 1.3). One function per scene of
 * script.md; cue times are the script's seconds, and a step that goes with words takes its time
 * from them (s.said), so it appears when the voice says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */

const heading = (s, t) => s.text(t, { x: 960, y: 140, font: 'jost', size: 52 }).show(0);
const tick = (s, x, y, t, o = {}) =>
  s
    .path(`M ${x - 14} ${y} L ${x - 4} ${y + 11} L ${x + 16} ${y - 13}`, {
      color: 'success',
      width: 4,
      ...o,
    })
    .draw(t, 0.3);
const card = (s, x, y, w, label, o = {}) =>
  s.box({ x, y, w, h: 96, radius: 20, color: o.color || 'line', stroke: 2, label, size: 48, ...o });

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Square roots and cube roots', { x: 960, y: 140, font: 'jost', size: 56 }).show(0);
    s.line(780, 200, 1140, 200, { color: 'brass', width: 3 }).draw(0.3, 0.6, 'out');
    s.text('Nadine', { x: 700, y: 330, font: 'jost', size: 40, color: 'skyDeep' }).show(0);
    s.text('Mazen', { x: 1220, y: 330, font: 'jost', size: 40 }).show(0);
    card(s, 700, 440, 300, 'n^2 = 49', { textColor: 'ink' }).show(s.said('says forty-nine'));
    card(s, 1220, 440, 300, 'n = 7', { textColor: 'ink' }).show(s.said('your number is seven'));
    s.math('n = -7', { x: 700, y: 580, size: 52, color: 'danger' }).show(
      s.said('it was negative seven'),
    );
    s.text('?', { x: 960, y: 760, font: 'jost', size: 120, color: 'brassDeep' }).show(
      s.said('which of the two cousins'),
      0.4,
    );
  },

  // Scene 2: Squares of positive and negative integers
  (s) => {
    const t0 = s.tiles({ x: 560, y: 260, rows: 8, cols: 8, size: 50 });
    t0.group.show(0);
    s.text('8', { x: 760, y: 225, font: 'jost', size: 34, color: 'muted' }).show(0);
    s.text('8', { x: 525, y: 460, font: 'jost', size: 34, color: 'muted' }).show(0);
    const a = s.math(['8^2 = 8 \\times 8', '= 64'], { x: 1080, y: 330, size: 52, anchor: 'left' });
    a.part(0).show(s.said('eight squared is eight times eight'));
    a.part(1).show(s.said('which is sixty-four'));
    const b = s.math(['(-8)^2 = (-8) \\times (-8)', '= 64'], {
      x: 1080,
      y: 430,
      size: 52,
      anchor: 'left',
    });
    b.part(0).show(s.said('Now square negative eight'));
    b.part(1).show(s.said('is also sixty-four'));
    s.text('Square numbers: 1, 4, 9, 16, 25, …', {
      x: 1080,
      y: 560,
      anchor: 'left',
      size: 34,
    }).show(s.said('Square numbers like'));
    s.math('0^2 = 0', { x: 1080, y: 650, size: 44, anchor: 'left' }).show(
      s.said('Zero squared is zero'),
    );
    s.text('A square is never negative', {
      x: 1080,
      y: 730,
      anchor: 'left',
      size: 34,
      color: 'brassDeep',
    }).show(s.said('a square is never negative'));
  },

  // Scene 3: Two square roots
  (s) => {
    card(s, 960, 280, 200, '49', { color: 'ink', stroke: 3 }).show(0);
    const nl = s.numberLine({ x1: 560, x2: 1360, y: 560, min: -10, max: 10, step: 1 });
    nl.group.show(0);
    nl.labels.forEach((l, i) => {
      if ((i - 10) % 5 !== 0 && Math.abs(i - 10) !== 7) l.fade(0, 0, 0.01);
    });
    const both = s.said('seven and negative seven');
    [-7, 7].forEach((v, i) => {
      s.dot(nl.xOf(v), 560, { color: 'skyDeep', r: 12 }).show(both + i * 0.5);
      s.arrow(`M ${nl.xOf(v)} 540 Q ${(nl.xOf(v) + 960) / 2} 400 ${960 + (v < 0 ? -60 : 60)} 335`, {
        color: 'skyDeep',
      }).draw(both + i * 0.5, 0.6);
    });
    s.text('Two square roots: 7 and −7', { x: 960, y: 690, font: 'jost', size: 44 }).show(
      s.said('two square roots, one positive'),
    );
    const root = s
      .math('\\sqrt{49} = 7', { x: 960, y: 790, size: 56 })
      .show(s.said('The square root sign'));
    s.underline(root, { gap: 10 }).draw(s.said('the square root of forty-nine is seven'), 0.6);
    const eq = s.math(['x^2 = 225', '\\Rightarrow x = 15 \\text{ or } x = -15'], {
      x: 960,
      y: 910,
      size: 48,
    });
    eq.part(0).show(s.said('When you solve'));
    eq.part(1).show(s.said('x is fifteen'));
  },

  // Scene 4: A negative number has no square root
  (s) => {
    heading(s, "Mazen's number");
    s.math('n^2 = -16\\ ?', { x: 960, y: 270, size: 60, color: 'danger' }).show(
      s.said('got negative sixteen'),
    );
    s.math('4^2 = 16', { x: 760, y: 400, size: 52, color: 'success' }).show(
      s.said('four squared is sixteen'),
    );
    s.math('(-4)^2 = 16', { x: 1160, y: 400, size: 52, color: 'success' }).show(
      s.said('negative four squared'),
    );
    s.text('A square is never negative', { x: 960, y: 540, font: 'jost', size: 44 }).show(
      s.said('No number squares'),
    );
    s.math('x^2 = -16 \\text{: no solution}', { x: 960, y: 660, size: 52, color: 'danger' }).show(
      s.said('has no solution'),
    );
    s.text('−16 has no square root', { x: 960, y: 760, size: 40, color: 'danger' }).show(
      s.said('has no square root'),
    );
    s.text('Nice try, Mazen', { x: 960, y: 860, size: 34, color: 'muted' }).show(
      s.said('Nice try'),
    );
  },

  // Scene 5: Cubes and cube roots
  (s) => {
    heading(s, 'Cubes');
    const a = s.math(['6^3 = 6 \\times 6 \\times 6', '= 216'], { x: 960, y: 260, size: 52 });
    a.part(0).show(s.said('six cubed is six times six times six'));
    a.part(1).show(s.said('which is two hundred and sixteen'));
    const b = s.math(['(-6)^3 = 36 \\times (-6)', '= -216'], {
      x: 960,
      y: 360,
      size: 52,
      colors: [null, 'danger'],
    });
    b.part(0).show(s.said('Negative six cubed'));
    b.part(1).show(s.said('which is negative two hundred and sixteen'));
    s.text('A cube keeps the sign: one cube root', {
      x: 960,
      y: 470,
      font: 'jost',
      size: 40,
      color: 'brassDeep',
    }).show(s.said('A cube keeps the sign'));
    s.math('\\sqrt[3]{216} = 6', { x: 720, y: 580, size: 52 }).show(
      s.said('The cube root of two hundred and sixteen'),
    );
    s.math('\\sqrt[3]{-216} = -6', { x: 1200, y: 580, size: 52 }).show(
      s.said('the cube root of negative two hundred and sixteen'),
    );
    s.math('x^3 + 1000 = 0', { x: 960, y: 700, size: 48 }).show(s.said('To solve'));
    s.math('x^3 = -1000', { x: 960, y: 790, size: 48 }).show(s.said('write x cubed equals'));
    s.math('x = -10', { x: 960, y: 880, size: 52, color: 'success' }).show(
      s.said('x is negative ten'),
    );
  },

  // Scene 6: Brackets, and negative solutions
  (s) => {
    heading(s, 'Watch the brackets');
    const a = s.math(['(-9)^2', '= 81'], { x: 640, y: 280, size: 56, colors: [null, 'success'] });
    a.part(0).show(s.said('Negative nine, in brackets'));
    a.part(1).show(s.said('squared is eighty-one'));
    const b = s.math(['-9^2 = -(9^2)', '= -81'], {
      x: 1260,
      y: 280,
      size: 56,
      colors: [null, 'danger'],
    });
    b.part(0).show(s.said('without brackets'));
    b.part(1).show(s.said('so it is negative eighty-one'));
    s.math('-4^3 = (-4)^3 = -64', { x: 960, y: 420, size: 52 }).show(s.said('With cubes'));
    s.math('x^2 + x = 30', { x: 960, y: 560, size: 56 }).show(s.said('Negative solutions matter'));
    const five = s.said('five works');
    s.math('x = 5: \\ 25 + 5 = 30', { x: 920, y: 680, size: 48 }).show(five);
    tick(s, 1180, 680, five + 0.4);
    const six = s.said('Negative six works');
    s.math('x = -6: \\ 36 + (-6) = 30', { x: 920, y: 790, size: 48 }).show(six);
    tick(s, 1240, 790, six + 0.4);
  },

  // Scene 7: Natural numbers, integers and rational numbers
  (s) => {
    const box = (x1, y1, x2, y2, color, label, t) => {
      s.rect(x1, y1, x2 - x1, y2 - y1, { radius: 24, color, width: 3 }).draw(t, 0.6);
      s.text(label, { x: x1 + 24, y: y1 + 36, anchor: 'left', size: 32, color }).show(t + 0.3);
    };
    const num = (v, x, y, t, o = {}) => s.math(v, { x, y, size: 48, ...o }).show(t);
    s.text('Where do the answers live?', { x: 960, y: 140, font: 'jost', size: 48 }).show(0);
    const nat = s.said('The natural numbers are');
    box(720, 430, 1200, 740, 'brassDeep', 'Natural numbers', nat);
    num('0', 820, 560, nat + 0.6);
    num('3', 960, 640, nat + 0.6);
    num('17', 1100, 560, nat + 0.6);
    const int = s.said('The integers add');
    box(600, 330, 1320, 820, 'skyDeep', 'Integers', int);
    const four = num('-4', 660, 600, s.said('like negative four'));
    const rat = s.said('The rational numbers are');
    box(480, 230, 1440, 900, 'ink', 'Rational numbers', rat);
    num('\\tfrac{1}{2}', 540, 500, s.said('like one half'));
    num('-4.8', 1380, 560, s.said('negative four point eight'), { size: 40 });
    s.math('-4 = \\tfrac{-4}{1}', { x: 960, y: 970, size: 44 }).show(
      s.said('because negative four is'),
    );
    four.pulse(s.said('So negative four is'));
  },

  // Scene 8: Round two, recap and your turn
  (s) => {
    const first = s.group();
    s.text('Round two', { parent: first, x: 960, y: 140, font: 'jost', size: 52 });
    first.show(0);
    card(s, 960, 280, 340, 'n^3 = -343', { parent: first, textColor: 'ink' }).show(
      s.said('says negative three hundred'),
    );
    const seven = s.said('Mazen says negative seven');
    s.math('n = -7', { parent: first, x: 960, y: 410, size: 56, color: 'success' }).show(seven);
    tick(s, 1100, 410, seven + 0.3, { parent: first });
    s.text('Mazen wins a round', { parent: first, x: 960, y: 500, size: 34, color: 'muted' }).show(
      s.said("he's right at last"),
    );
    [
      ['Squares are never negative', 'squares are never negative'],
      ['Positive integer: two square roots; negative: none', 'A positive integer has two'],
      ['One cube root, with the same sign', 'Every number has exactly one'],
    ].forEach(([t, w], i) => {
      const at = s.said(w);
      s.dot(540, 620 + i * 90, { parent: first, color: 'brass', r: 7 }).show(at);
      s.text(t, { parent: first, x: 566, y: 620 + i * 90, anchor: 'left', size: 34 }).show(at);
    });
    const turn = s.said('Your challenge');
    first.hide(turn - 0.5, 0.4);
    const c = s.group();
    s.box({ parent: c, x: 960, y: 330, w: 1100, h: 200, radius: 28, color: 'line', stroke: 2 });
    s.text('Challenge: n² = 121, and n³ is negative.', { parent: c, x: 960, y: 300, size: 38 });
    s.text('What is n?', { parent: c, x: 960, y: 365, size: 38 });
    c.show(turn, 0.4);
    s.compassArc(1450, 300, 30, s.said('Pause the video'), 0.6);
    s.math('n = 11 \\text{ or } n = -11', { x: 960, y: 560, size: 52 }).show(
      s.said('The square roots of one hundred'),
    );
    s.text('The cube is negative', { x: 960, y: 650, size: 34, color: 'muted' }).show(
      s.said('The cube is negative'),
    );
    s.math('n = -11', { x: 960, y: 750, size: 60, color: 'success' }).show(
      s.said('the number is negative eleven'),
    );
  },
]);
