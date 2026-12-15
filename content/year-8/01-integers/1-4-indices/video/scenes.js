/* Scenes for "Indices" (Year 8, lesson 1.4). One function per scene of script.md; cue times are
 * the script's seconds, and a step that goes with words takes its time from them (s.said), so it
 * appears when the voice says them. Rendered by tooling/lesson-video. */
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
const strike = (s, item, t, o = {}) => {
  const b = s.bounds(item);
  return s
    .line(b.x - 12, b.cy, b.x2 + 12, b.cy, {
      color: 'danger',
      width: 4,
      allow: 'a strike-through over the wrong working',
      ...o,
    })
    .draw(t, 0.4, 'out');
};
// A row of small boxes, each holding the base, centred on (cx, y).
const bases = (s, n, label, cx, y, o = {}) =>
  Array.from({ length: n }, (_, i) =>
    s.box({
      x: cx + (i - (n - 1) / 2) * 76,
      y,
      w: 64,
      h: 64,
      radius: 14,
      stroke: 2,
      color: o.color || 'ink',
      label,
      size: 40,
      ...o,
    }),
  );

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Indices', { x: 960, y: 140, font: 'jost', size: 56 }).show(0);
    s.line(880, 200, 1040, 200, { color: 'brass', width: 3 }).draw(0.3, 0.6, 'out');
    s.box({ x: 700, y: 560, w: 260, h: 420, radius: 36, stroke: 3 }).show(0);
    s.text('cat video', { x: 700, y: 430, size: 30, color: 'muted' }).show(0);
    const one = s.said('After one hour it has ten views');
    const views = s.math(['10', '\\text{ views}'], { x: 700, y: 560, size: 52 }).show(one);
    s.text('× 10 every hour', {
      x: 1100,
      y: 400,
      anchor: 'left',
      size: 40,
      color: 'skyDeep',
    }).show(s.said('multiplied by ten'));
    views.part(0).pulse(s.said('multiplied by ten') + 0.4);
    s.text('Khaled: 100 million in 600 hours', {
      x: 1100,
      y: 520,
      anchor: 'left',
      size: 34,
      color: 'muted',
    }).show(s.said('So he says'));
    s.text('?', { x: 1300, y: 690, font: 'jost', size: 120, color: 'brassDeep' }).show(
      s.said('How long will it really take'),
      0.4,
    );
  },

  // Scene 2: Base, index and power
  (s) => {
    heading(s, 'Base, index, power');
    const p = s.math(['10 \\times 10 \\times 10', '= 10^3'], { x: 960, y: 300, size: 64 });
    p.part(0).show(s.said('ten times ten times ten'));
    p.part(1).show(s.said('is ten to the power three'));
    const at = s.said('Ten is the base');
    s.text('base', { x: 830, y: 460, size: 36, color: 'skyDeep' }).show(at);
    s.text('index', { x: 1160, y: 400, size: 36, color: 'brassDeep' }).show(at + 0.6);
    s.math('10^3', { x: 980, y: 460, size: 72 }).show(at);
    s.arrow('M 870 460 L 905 460', { color: 'skyDeep', width: 3 }).draw(at, 0.3);
    s.arrow('M 1110 410 L 1060 420', { color: 'brassDeep', width: 3 }).draw(at + 0.6, 0.3);
    s.math('10^6 = 1\\,000\\,000 \\text{ views}', { x: 960, y: 600, size: 56 }).show(
      s.said('after six hours'),
    );
    const k = s.said('Khaled says ten to the six');
    const wrong = s.math('10^6 = 60\\ ?', { x: 760, y: 730, size: 52, color: 'danger' }).show(k);
    strike(s, wrong, s.said("that's ten times six"));
    s.math('10 \\times 6 = 60', { x: 1200, y: 730, size: 44, color: 'muted' }).show(
      s.said("that's ten times six"),
    );
    s.text('Powers: 10³, 2⁵, 7¹', { x: 960, y: 860, font: 'jost', size: 44 }).show(
      s.said('is called a power'),
    );
  },

  // Scene 3: The zero index
  (s) => {
    heading(s, 'Counting backwards');
    const xs = [560, 760, 960, 1160, 1360];
    const cells = [
      ['2^4', '16', 'two to the four is sixteen'],
      ['2^3', '8', 'two cubed is eight'],
      ['2^2', '4', 'two squared is four'],
      ['2^1', '2', 'two to the one is two'],
    ];
    cells.forEach(([p, v, w], i) => {
      const t = s.said(w);
      s.math(p, { x: xs[i], y: 290, size: 56 }).show(t);
      s.text(v, { x: xs[i], y: 390, font: 'jost', size: 52 }).show(t + 0.3);
    });
    const left = s.said('Each step to the left');
    [0, 1, 2].forEach((i) => {
      s.text('÷ 2', { x: (xs[i] + xs[i + 1]) / 2, y: 450, size: 30, color: 'skyDeep' }).show(
        left + i * 0.3,
      );
    });
    const zero = s.said('two to the power zero is one');
    s.math('2^0', { x: xs[4], y: 290, size: 56, color: 'success' }).show(zero);
    s.text('1', { x: xs[4], y: 390, font: 'jost', size: 52, color: 'success' }).show(zero);
    s.text('÷ 2', { x: (xs[3] + xs[4]) / 2, y: 450, size: 30, color: 'skyDeep' }).show(zero);
    s.math('n^0 = 1', { x: 960, y: 580, size: 56 }).show(s.said('any positive integer'));
    s.text('10⁰ = 1 view: Karma herself', { x: 960, y: 680, size: 36, color: 'muted' }).show(
      s.said('ten to the zero views'),
    );
    const fact = s.math(['2^{10} = 1024,', '\\text{ so } 2^{11} = 2048'], {
      x: 960,
      y: 810,
      size: 48,
    });
    fact.part(0).show(s.said('Since two to the ten'));
    fact.part(1).show(s.said('two to the eleven is double that'));
  },

  // Scene 4: Multiplying powers
  (s) => {
    heading(s, 'Multiplying: add the indices');
    const start = s.said('Three squared times three to the four');
    const a = bases(s, 2, '3', 640, 300).map((b) => b.show(start));
    const b = bases(s, 4, '3', 1160, 300, { color: 'skyDeep' }).map((x) => x.show(start + 0.4));
    const push = s.said('Push them together');
    a.forEach((x, k) => x.move(push, { x: 770 + k * 76 }, 0.5));
    b.forEach((x, k) => x.move(push, { x: 922 + k * 76 }, 0.5));
    const m = s.math(['3^2 \\times 3^4', '= 3^6'], { x: 960, y: 440, size: 56 });
    m.part(0).show(start);
    m.part(1).show(s.said('so three to the power six'));
    s.math('2^3 \\times 2 \\times 2^4 = 2^8', { x: 960, y: 560, size: 52 }).show(
      s.said('two cubed times two times two to the four'),
    );
    const g = s.said('In general');
    s.box({ x: 960, y: 690, w: 620, h: 110, radius: 20, color: 'brass', stroke: 2 }).show(g);
    s.math('a^m \\times a^n = a^{m+n}', { x: 960, y: 690, size: 56 }).show(g);
    s.text('Same base only', { x: 960, y: 820, size: 36, color: 'danger' }).show(
      s.said('only works when the bases are the same'),
    );
  },

  // Scene 5: Dividing powers
  (s) => {
    heading(s, 'Dividing: subtract the indices');
    const t = s.said('five sevens over two sevens');
    const top = bases(s, 5, '7', 760, 280).map((b) => b.show(t));
    s.line(560, 340, 960, 340, { width: 3 }).show(t);
    const bot = bases(s, 2, '7', 760, 400).map((b) => b.show(t + 0.3));
    const c = s.said('Two sevens cancel');
    [top[0], top[1], bot[0], bot[1]].forEach((b, i) =>
      s.cross(b, c + i * 0.2, { color: 'danger', r: 24, width: 4 }),
    );
    s.math('7^5 \\div 7^2 = 7^3', { x: 1330, y: 340, size: 56 }).show(
      s.said('So the answer is seven cubed'),
    );
    s.math('a^m \\div a^n = a^{m-n}', { x: 960, y: 540, size: 56 }).show(s.said('In general'));
    s.math('5^6 \\div 5^6 = 5^0 = 1', { x: 960, y: 660, size: 52 }).show(
      s.said('Divide five to the six'),
    );
    const miss = s.math(['4^9 \\div 4^{?} = 4^2', '\\Rightarrow\\ ? = 7'], {
      x: 960,
      y: 800,
      size: 52,
    });
    miss.part(0).show(s.said('And a missing index'));
    miss.part(1).show(s.said('that power is seven'));
  },

  // Scene 6: A power of a power
  (s) => {
    heading(s, 'A power of a power: multiply');
    const p = s.math(['(6^3)^2 = 6^3 \\times 6^3', '= 6^6'], { x: 960, y: 290, size: 60 });
    p.part(0).show(s.said('six cubed, all squared'));
    p.part(1).show(s.said('so six to the power six'));
    s.math('(a^m)^n = a^{m \\times n}', { x: 960, y: 430, size: 56 }).show(s.said('In general'));
    s.math('(6^2)^3 = 6^6 \\text{ too}', { x: 960, y: 550, size: 52 }).show(
      s.said('Swapping the two indices'),
    );
    s.math('14 = 2 \\times 7', { x: 960, y: 690, size: 52 }).show(
      s.said('fourteen is two times seven'),
    );
    s.math('14^2 = 2^2 \\times 7^2', { x: 960, y: 790, size: 52 }).show(
      s.said('so fourteen squared'),
    );
  },

  // Scene 7: A common mistake, and the payoff
  (s) => {
    heading(s, 'Khaled again');
    const wrong = s
      .math('3^4 \\times 3^2 = 9^6', { x: 860, y: 270, size: 56 })
      .show(s.said('is nine to the six'));
    strike(s, wrong, s.said('the base never changes'));
    s.math('= 3^6', { x: 1200, y: 270, size: 56, color: 'success' }).show(
      s.said('The answer is three to the six'),
    );
    s.math('2^4 = 4^2 = 16', { x: 960, y: 400, size: 48 }).show(
      s.said('Two to the four and four squared'),
    );
    s.math('2^3 = 8, \\ 3^2 = 9', { x: 960, y: 480, size: 48 }).show(s.said('two cubed is eight'));
    const big = s.math(['100\\,000\\,000 = 10^2 \\times 10^6', '= 10^8'], {
      x: 960,
      y: 640,
      size: 52,
    });
    big.part(0).show(s.said('ten squared times ten to the six'));
    big.part(1).show(s.said('ten to the power eight'));
    const eight = s.said('after eight hours');
    s.text('8 hours', { x: 900, y: 780, font: 'jost', size: 56, color: 'success' }).show(eight);
    tick(s, 1050, 780, eight + 0.3);
    s.text('not 600', { x: 960, y: 870, size: 34, color: 'muted' }).show(s.said('not six hundred'));
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['A power is a base and an index; n⁰ = 1', 'a power is a base and an index'],
      ['Multiply: add the indices. Divide: subtract them', 'To multiply powers'],
      ['Power of a power: multiply the indices', 'for a power of a power'],
    ].forEach(([t, w], i) => {
      const at = s.said(w);
      s.dot(540, 280 + i * 110, { parent: list, color: 'brass', r: 7 }).show(at);
      s.text(t, { parent: list, x: 566, y: 280 + i * 110, anchor: 'left', size: 36 }).show(at);
    });
    const turn = s.said('Your challenge');
    list.hide(turn - 0.5, 0.4);
    const c = s.group();
    s.box({ parent: c, x: 960, y: 330, w: 1100, h: 180, radius: 28, color: 'line', stroke: 2 });
    s.text('Challenge: write (5²)³ ÷ 5⁴ as one power of 5', {
      parent: c,
      x: 960,
      y: 330,
      size: 38,
    });
    c.show(turn, 0.4);
    s.compassArc(1450, 300, 30, s.said('Pause the video'), 0.6);
    s.math('(5^2)^3 = 5^6', { x: 960, y: 520, size: 52 }).show(s.said('is five to the six'));
    s.math('5^6 \\div 5^4 = 5^2', { x: 960, y: 620, size: 52 }).show(
      s.said('six minus four is two'),
    );
    s.math('= 25', { x: 960, y: 720, size: 60, color: 'success' }).show(
      s.said('which is twenty-five'),
    );
  },
]);
