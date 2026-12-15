/* Scenes for "Multiplying and dividing integers" (Year 8, lesson 1.2). One function per scene of
 * script.md; cue times are the script's seconds, and a step that goes with words takes its time
 * from them (s.said), so it appears when the voice says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */

const heading = (s, t, y = 140) => s.text(t, { x: 960, y, font: 'jost', size: 52 }).show(0);

// A jump above a number line from x1 to x2, drawn as an arc with an arrow head.
const jump = (s, x1, x2, y, t, o = {}) =>
  s
    .arrow(`M ${x1} ${y - 20} Q ${(x1 + x2) / 2} ${y - 120} ${x2} ${y - 20}`, {
      color: 'skyDeep',
      width: 4,
      ...o,
    })
    .draw(t, 0.6);

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Multiplying and dividing integers', { x: 960, y: 140, font: 'jost', size: 56 }).show(0);
    s.line(760, 200, 1160, 200, { color: 'brass', width: 3 }).draw(0.3, 0.6, 'out');
    s.box({ x: 700, y: 520, w: 220, h: 380, radius: 32, stroke: 3 }).show(0);
    const noon = s.said('At noon it shows');
    s.text('40%', { x: 700, y: 450, font: 'jost', size: 72 }).show(noon);
    s.text('noon', { x: 700, y: 530, size: 30, color: 'muted' }).show(noon);
    s.rect(630, 600, 140, 50, { radius: 8, width: 3 }).show(noon);
    s.rect(636, 606, 51, 38, { radius: 4, fill: 'success', stroke: null }).show(noon + 0.3);
    s.rect(772, 614, 10, 22, { radius: 2, fill: 'ink', stroke: null }).show(noon);
    const col = (t, y, at, o = {}) =>
      s.text(t, { x: 1000, y, anchor: 'left', size: 36, ...o }).show(at);
    col('−4% every hour', 300, s.said('drops four percent'), { color: 'danger' });
    col('3 hours ago: ?', 380, s.said('What did it show three hours ago'));
    col('Yassin:', 460, s.said('Yassin is sure'), { color: 'muted', size: 32 });
    const wrong = s.math(['(-3) \\times (-4) =', '-12'], {
      x: 1000,
      y: 540,
      size: 52,
      gap: 0.6,
      anchor: 'left',
    });
    wrong.part(0).show(s.said('Negative three times negative four'));
    wrong.part(1).show(s.said('is negative twelve'));
    s.math('40 - 12 = 28\\%', { x: 1000, y: 630, size: 52, anchor: 'left' }).show(
      s.said('twenty-eight percent'),
    );
    col('Jana: it charged itself?', 720, s.said('charges itself'), { color: 'skyDeep' });
    s.ringAround(wrong.part(1), { pad: 12, color: 'danger' }).draw(
      s.said("fix Yassin's maths"),
      0.5,
    );
  },

  // Scene 2: A pattern with subtraction
  (s) => {
    heading(s, 'A sequence');
    const nl = s.numberLine({ x1: 600, x2: 1320, y: 760, min: 0, max: 8 });
    nl.group.show(0);
    const dot = s.dot(nl.xOf(3), 760, { color: 'brass', r: 13 });
    const rows = [
      ['5 - 2 =', '3', 'Five minus two', 'is three', 3],
      ['5 - 1 =', '4', 'Five minus one', 'is four', 4],
      ['5 - 0 =', '5', 'Five minus zero', 'is five', 5],
      ['5 - (-1) =', '6', 'Five minus negative one', 'is six', 6],
      ['5 - (-2) =', '7', 'Five minus negative two', 'is seven', 7],
    ];
    rows.forEach(([q, a, qWords, aWords, v], i) => {
      const m = s.math([q, a], { x: 560, y: 240 + i * 90, size: 52, anchor: 'left' });
      m.part(0).show(s.said(qWords));
      const at = s.said(aWords);
      m.part(1).show(at);
      if (i === 0) dot.show(at);
      else dot.move(at, { x: nl.xOf(v) }, 0.4);
    });
    s.text('answer: +1 each time', {
      x: 1000,
      y: 330,
      anchor: 'left',
      size: 34,
      color: 'skyDeep',
    }).show(s.said('goes up by one'));
    const same = s
      .math('5 - (-2) = 5 + 2', { x: 1000, y: 510, size: 52, anchor: 'left' })
      .show(s.said('the same as adding two'));
    s.underline(same, { gap: 10 }).draw(s.said('the same as adding two') + 0.5, 0.6);
  },

  // Scene 3: A positive times a negative
  (s) => {
    const nl = s.numberLine({ x1: 400, x2: 1520, y: 600, min: -14, max: 2, step: 2 });
    nl.group.show(0);
    s.dot(nl.xOf(0), 600, { r: 10 }).show(0);
    const top = s.math(['3 \\times (-4)', '= -12'], {
      x: 960,
      y: 220,
      size: 60,
      colors: [null, 'danger'],
    });
    top.part(0).show(s.said('three lots of negative four'));
    [
      [0, -4, 'Negative four,'],
      [-4, -8, 'negative eight'],
      [-8, -12, 'negative twelve.'],
    ].forEach(([a, b, words]) => {
      const t = s.said(words);
      jump(s, nl.xOf(a), nl.xOf(b), 600, t);
      s.text(b < 0 ? '−' + -b : String(b), {
        x: nl.xOf(b),
        y: 450,
        font: 'jost',
        size: 36,
        color: 'skyDeep',
      }).show(t + 0.5);
    });
    const end = s.said('So three times negative four');
    s.dot(nl.xOf(-12), 600, { color: 'brass', r: 13 }).show(end);
    top.part(1).show(s.said('is negative twelve'));
    s.text('3 hours: −12%', { x: 960, y: 820, size: 34, color: 'muted' }).show(
      s.said('twelve percent gone'),
    );
    s.math('(-4) \\times 3 = -12', { x: 960, y: 310, size: 52 }).show(
      s.said('Negative four times three'),
    );
    s.text('positive × negative = negative', { x: 960, y: 920, font: 'jost', size: 44 }).show(
      s.said('A positive times a negative'),
    );
  },

  // Scene 4: Negative times negative, by a sequence
  (s) => {
    heading(s, '(−4) × ?', 130);
    // A vertical number line: −8 at y = 760, 12 at y = 190.
    const yOf = (v) => 760 - (v + 8) * 28.5;
    s.line(1250, yOf(-8) + 20, 1250, yOf(12) - 20, { width: 2 }).show(0);
    [-8, -4, 0, 4, 8, 12].forEach((v) => {
      s.line(1236, yOf(v), 1264, yOf(v), { width: 2 }).show(0);
      s.text(v < 0 ? '−' + -v : String(v), {
        x: 1290,
        y: yOf(v),
        anchor: 'left',
        font: 'jost',
        size: 30,
      }).show(0);
    });
    const dot = s.dot(1250, yOf(-8), { color: 'brass', r: 13 });
    const rows = [
      ['(-4) \\times 2 =', '-8', 'Negative four times two', 'is negative eight', -8],
      ['(-4) \\times 1 =', '-4', 'Negative four times one', 'is negative four', -4],
      ['(-4) \\times 0 =', '0', 'Negative four times zero', 'is zero', 0],
      ['(-4) \\times (-1) =', '4', 'Negative four times negative one', 'is four', 4],
      ['(-4) \\times (-2) =', '8', 'Negative four times negative two', 'is eight', 8],
      ['(-4) \\times (-3) =', '12', 'Negative four times negative three', 'is twelve', 12],
    ];
    rows.forEach(([q, a, qWords, aWords, v], i) => {
      const m = s.math([q, a], {
        x: 560,
        y: 230 + i * 92,
        size: 50,
        anchor: 'left',
        colors: [null, v < 0 ? 'danger' : v > 0 ? 'success' : null],
      });
      m.part(0).show(s.said(qWords));
      const at = s.said(aWords);
      m.part(1).show(at);
      if (i === 0) dot.show(at);
      else dot.move(at, { y: yOf(v) }, 0.4);
    });
    s.text('+4 each time', { x: 1520, y: 480, size: 34, color: 'skyDeep' }).show(
      s.said('goes up by four'),
    );
    const card = s.group();
    s.box({ parent: card, x: 960, y: 900, w: 880, h: 110, radius: 20, color: 'brass', stroke: 2 });
    s.text('Conjecture: negative × negative = positive', {
      parent: card,
      x: 960,
      y: 900,
      font: 'jost',
      size: 40,
    });
    card.show(s.said('a conjecture'), 0.4);
  },

  // Scene 5: Back to the battery, and the sign rules
  (s) => {
    const chart = s.group();
    const base = 760;
    const bars = [
      [600, 52, '−3 h'],
      [800, 48, '−2 h'],
      [1000, 44, '−1 h'],
      [1200, 40, 'noon'],
    ].map(([x, v, label]) => {
      const g = s.group({ parent: chart });
      s.rect(x - 60, base - v * 8, 120, v * 8, {
        parent: g,
        fill: 'tile',
        color: 'ink',
        width: 2,
        layer: 'under',
      });
      s.text(label, { parent: chart, x, y: base + 40, size: 30, color: 'muted' }).show(0);
      return g;
    });
    s.line(520, base, 1270, base, { parent: chart, width: 2 }).show(0);
    bars[3].show(0);
    s.text('40%', { parent: chart, x: 1200, y: base - 360, font: 'jost', size: 34 }).show(0);
    const col = (parts, y, o = {}) =>
      s.math(parts, { parent: chart, x: 1320, y, size: 46, anchor: 'left', ...o });
    s.text('−4% per hour', {
      parent: chart,
      x: 1320,
      y: 300,
      anchor: 'left',
      size: 34,
      color: 'danger',
    }).show(s.said('changes by negative four'));
    const time = s.said('a time of negative three hours');
    s.text('time: −3 hours', { parent: chart, x: 1320, y: 370, anchor: 'left', size: 34 }).show(
      time,
    );
    bars[2].show(time + 0.3, 0.4);
    bars[1].show(time + 0.7, 0.4);
    const ch = col(['(-4) \\times (-3)', '= +12'], 460, { colors: [null, 'success'] });
    ch.part(0).show(s.said('negative four times negative three'));
    ch.part(1).show(s.said("That's positive twelve"));
    const sum = col(['40 + 12', '= 52\\%'], 550);
    sum.part(0).show(s.said('Forty plus twelve'));
    const fifty = s.said('fifty-two percent');
    sum.part(1).show(fifty);
    bars[0].show(fifty, 0.4);
    s.text('52%', { parent: chart, x: 600, y: base - 450, font: 'jost', size: 34 }).show(fifty);
    s.text('not 28%', {
      parent: chart,
      x: 1320,
      y: 640,
      anchor: 'left',
      size: 34,
      color: 'danger',
    }).show(s.said('Sorry, Yassin'));
    const rules = s.said('here are the rules');
    chart.hide(rules - 0.5, 0.4);
    s.text('Same signs: positive', {
      x: 960,
      y: 420,
      font: 'jost',
      size: 60,
      color: 'success',
    }).show(s.said('Same signs give'));
    s.text('Different signs: negative', {
      x: 960,
      y: 580,
      font: 'jost',
      size: 60,
      color: 'danger',
    }).show(s.said('Different signs give'));
  },

  // Scene 6: Dividing, the inverse
  (s) => {
    heading(s, 'Division undoes multiplication');
    s.math('(-4) \\times (-3) = 12', { x: 960, y: 270, size: 56 }).show(
      s.said('Negative four times negative three is twelve'),
    );
    const d1 = s.math(['12 \\div (-3)', '= -4'], { x: 640, y: 420, size: 52 });
    const d2 = s.math(['12 \\div (-4)', '= -3'], { x: 1280, y: 420, size: 52 });
    const t1 = s.said('So twelve divided by negative three');
    s.arrow('M 840 310 L 720 375', { color: 'skyDeep' }).draw(t1, 0.4);
    d1.part(0).show(t1);
    d1.part(1).show(s.said('is negative four'));
    const t2 = s.said('twelve divided by negative four');
    s.arrow('M 1080 310 L 1200 375', { color: 'skyDeep' }).draw(t2, 0.4);
    d2.part(0).show(t2);
    d2.part(1).show(s.said('is negative three'));
    const d3 = s.math(['(-72) \\div (-8)', '= 9'], { x: 960, y: 560, size: 52 });
    d3.part(0).show(s.said('Negative seventy-two divided'));
    const nine = s.said('is nine');
    d3.part(1).show(nine);
    s.text('same signs: positive', {
      x: 1240,
      y: 560,
      anchor: 'left',
      size: 32,
      color: 'success',
    }).show(nine + 0.5);
    s.math('x \\div (-6) = 7', { x: 960, y: 720, size: 52 }).show(
      s.said('If x divided by negative six'),
    );
    const x = s.math(['x = 7 \\times (-6)', '= -42'], { x: 960, y: 830, size: 52 });
    x.part(0).show(s.said('then x is seven times'));
    x.part(1).show(s.said('negative forty-two'));
  },

  // Scene 7: Order of operations and estimates
  (s) => {
    heading(s, 'Order of operations');
    [
      ['Brackets', 600, 'Brackets'],
      ['Indices', 840, 'then indices'],
      ['× and ÷', 1080, 'multiply and divide'],
      ['+ and −', 1320, 'add and subtract'],
    ].forEach(([t, x, words], i) => {
      const at = s.said(words);
      s.text(t, { x, y: 250, font: 'jost', size: 40, color: i === 0 ? 'brassDeep' : 'ink' }).show(
        at,
      );
      if (i > 0) s.text('→', { x: x - 120, y: 250, size: 34, color: 'muted' }).show(at);
    });
    s.text('right: +3', { x: 820, y: 370, size: 34, color: 'success' }).show(
      s.said('a right answer scores three'),
    );
    s.text('wrong: −2', { x: 1100, y: 370, size: 34, color: 'danger' }).show(
      s.said('A wrong answer scores'),
    );
    s.text('Jana: 4 right, 5 wrong', { x: 960, y: 430, size: 34 }).show(
      s.said('Jana gets four right'),
    );
    const score = s.math(['4 \\times 3 + 5 \\times (-2)', '= 12 + (-10)', '= 2'], {
      x: 960,
      y: 530,
      size: 50,
    });
    score.part(0).show(s.said('Four times three, plus'));
    score.part(0).pulse(s.said('Multiply first'));
    score.part(1).show(s.said('Twelve plus negative ten'));
    score.part(2).show(s.said('negative ten is two'));
    const sq = s.math(['(-5)^2', '= 25'], { x: 960, y: 650, size: 52 });
    sq.part(0).show(s.said('Negative five, in brackets'));
    sq.part(1).show(s.said('is twenty-five'));
    const est = s.math(['(-6.9) \\times 4.2', '\\approx (-7) \\times 4', '= -28'], {
      x: 960,
      y: 780,
      size: 50,
    });
    est.part(0).show(s.said('Negative six point nine'));
    est.part(1).show(s.said('is about negative seven'));
    est.part(2).show(s.said('negative twenty-eight'));
    s.text('round to the nearest whole number', { x: 960, y: 870, size: 32, color: 'muted' }).show(
      s.said('round to the nearest whole number'),
    );
  },

  // Scene 8: A common mistake, and your turn
  (s) => {
    const first = s.group();
    s.text('Goal difference', { parent: first, x: 960, y: 140, font: 'jost', size: 52 });
    first.show(0);
    const card = (x, label, v, at) => {
      const g = s.group({ parent: first });
      s.box({ parent: g, x, y: 290, w: 380, h: 140, radius: 20, color: 'line', stroke: 2 });
      s.text(label, { parent: g, x, y: 255, size: 30, color: 'muted' });
      s.text(v, { parent: g, x, y: 315, font: 'jost', size: 52, color: 'danger' });
      g.show(at, 0.4);
    };
    card(700, 'Last week', '−3', s.said('Last week'));
    card(1220, 'This week', '−4', s.said('This week, negative four'));
    const claim = s
      .math('-3 + (-4) = +7\\ ?', { parent: first, x: 960, y: 460, size: 52 })
      .show(s.said("We're on plus seven"));
    const cb = s.bounds(claim);
    s.line(cb.x - 12, cb.cy, cb.x2 + 12, cb.cy, {
      parent: first,
      color: 'danger',
      width: 4,
      allow: 'a strike-through over the wrong sum',
    }).draw(s.said('Not quite'), 0.4, 'out');
    s.text('Two negatives make a positive: only for × and ÷', {
      parent: first,
      x: 960,
      y: 560,
      size: 32,
      color: 'muted',
    }).show(s.said('That rule is for'));
    s.math('-3 + (-4) = -7', { parent: first, x: 960, y: 650, size: 56, color: 'success' }).show(
      s.said('Negative three plus negative four'),
    );

    const turn = s.said('Your challenge');
    first.hide(turn - 0.5, 0.4);
    s.text('Your challenge: a multiplication pyramid', {
      x: 960,
      y: 230,
      font: 'jost',
      size: 44,
    }).show(turn);
    s.text('Each block is the product of the two below it', { x: 960, y: 310, size: 32 }).show(
      s.said('each block is the product'),
    );
    const block = (x, y, at) =>
      s.box({ x, y, w: 180, h: 100, radius: 14, color: 'ink', stroke: 2 }).show(at);
    const bottom = s.said('The bottom row is');
    [760, 960, 1160].forEach((x) => block(x, 720, bottom));
    [860, 1060].forEach((x) => block(x, 610, bottom + 0.4));
    block(960, 500, bottom + 0.8);
    const val = (v, x, y, at, color = 'ink') =>
      s.text(v, { x, y, font: 'jost', size: 48, color }).show(at);
    val('−2', 760, 720, s.said('negative two, negative three'));
    val('−3', 960, 720, s.said('negative three and four'));
    val('4', 1160, 720, s.said('and four'));
    s.compassArc(1450, 300, 30, s.said('Pause the video'), 0.6);
    val('6', 860, 610, s.said('negative three is six'));
    val('−12', 1060, 610, s.said('four is negative twelve'));
    val('−72', 960, 500, s.said('is negative seventy-two'), 'danger');
  },
]);
