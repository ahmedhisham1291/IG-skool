/* Scenes for "Data collection" (Year 8, lesson 6.1). One function per scene of script.md; a step
 * that goes with words takes its time from them (s.said), so it appears when the voice says
 * them. Rendered by tooling/lesson-video. The ruler, the number lines and the bars are drawn to
 * scale from their values. */
/* global lessonVideo */

// A box with a plain-text label.
const card = (s, label, x, y, w, h, o = {}) =>
  s.box({ x, y, w, h, label, math: false, size: o.size || 34, radius: 20, ...o });

const title = (s, t) => s.text(t, { x: 960, y: 140, font: 'jost', size: 56 }).show(0);

const tick = (s, x, y, t) =>
  s
    .path(`M ${x - 14} ${y} L ${x - 4} ${y + 11} L ${x + 16} ${y - 13}`, {
      color: 'success',
      width: 4,
    })
    .draw(t, 0.3);

// One tally group of up to five marks at (x, y): four strokes, the fifth crosses them.
const tally = (s, x, y, n, t, gap = 0.12) => {
  for (let k = 0; k < Math.min(n, 4); k += 1)
    s.line(x + k * 18, y - 26, x + k * 18, y + 26, { width: 4 }).draw(t + k * gap, 0.15, 'out');
  if (n === 5)
    s.line(x - 10, y + 20, x + 64, y - 20, {
      width: 4,
      color: 'brassDeep',
      allow: 'the fifth tally mark crosses the four',
    }).draw(t + 4 * gap, 0.2, 'out');
};
// A whole tally of n marks in groups of five, starting at x, groups `step` px apart.
const tallyRow = (s, x, y, n, t, step = 100) => {
  for (let g = 0; g * 5 < n; g += 1) tally(s, x + g * step, y, Math.min(5, n - g * 5), t + g * 0.6);
};

// A class or answer box drawn on a number line: a bar with a filled dot at the start (included)
// and a filled or an open dot at the end.
const bar = (s, x1, x2, y, color, endOpen) => {
  const g = s.group();
  s.line(x1, y, x2, y, { parent: g, color, width: 7 });
  s.dot(x1, y, { parent: g, r: 10, color });
  if (endOpen)
    s.circle(x2, y, 9, { parent: g, color, width: 4, fill: 'surface', allow: 'the open end dot' });
  else s.dot(x2, y, { parent: g, r: 10, color });
  return g;
};

// A number line from a to b, drawn to scale between x1 and x2, labelled every `every`.
const axis = (s, x1, x2, y, a, b, every, t = 0) => {
  const sx = (v) => x1 + ((x2 - x1) * (v - a)) / (b - a);
  const g = s.group();
  s.line(x1 - 20, y, x2 + 20, y, { parent: g, width: 3, color: 'muted' });
  for (let v = a; v <= b; v += 1) {
    const big = (v - a) % every === 0;
    s.line(sx(v), y - (big ? 12 : 6), sx(v), y + (big ? 12 : 6), {
      parent: g,
      width: big ? 3 : 2,
      color: 'muted',
    });
    if (big) s.text(String(v), { parent: g, x: sx(v), y: y + 45, size: 28, color: 'muted' });
  }
  g.show(t);
  return sx;
};

// A cell of a data collection sheet.
const cell = (s, label, x, y, w, o = {}) =>
  s.box({ x, y, w, h: 70, label, math: false, size: 30, radius: 6, stroke: 2, ...o });

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Data collection', { x: 960, y: 150, font: 'jost', size: 60 }).show(0);
    // A 20 cm ruler, 20 px to the centimetre, hanging above Adham's hand.
    const ruler = s.group();
    s.box({ parent: ruler, x: 900, y: 440, w: 60, h: 400, radius: 4, stroke: 2, color: 'ink' });
    for (let c = 0; c <= 20; c += 1) {
      const y = 240 + c * 20;
      s.line(870, y, c % 5 === 0 ? 900 : 885, y, { parent: ruler, width: 2, allow: 'ruler marks' });
      if (c % 5 === 0 && c > 0 && c < 20)
        s.text(String(c), { parent: ruler, x: 840, y, size: 26, color: 'muted' });
    }
    ruler.show(0);
    // Adham's open hand: a finger on each side of the ruler's path, the label below.
    s.box({ x: 820, y: 700, w: 70, h: 56, radius: 16, stroke: 2, color: 'muted' }).show(0);
    s.box({ x: 980, y: 700, w: 70, h: 56, radius: 16, stroke: 2, color: 'muted' }).show(0);
    s.text("Adham's hand", { x: 900, y: 780, size: 28, color: 'muted' }).show(0);
    card(s, 'Gamers react fastest!', 1460, 330, 440, 90, { color: 'skyDeep' }).show(
      s.said('gamers have the fastest'),
    );
    const drop = s.said('She lets go');
    ruler.dy.add(drop, 220, 0.45, 'linear');
    ruler.hide(drop + 0.35, 0.2);
    s.text('missed!', { x: 1120, y: 700, size: 34, color: 'danger' }).show(
      s.said('catches only air'),
    );
    s.text('Excuse 1: a faulty ruler', { x: 1460, y: 450, size: 30, color: 'muted' }).show(
      s.said('the ruler was faulty'),
    );
    s.text('?', { x: 1460, y: 600, font: 'jost', size: 110, color: 'brassDeep' }).show(
      s.said('Data will'),
      0.4,
    );
  },

  // Scene 2: A question, a prediction and a plan
  (s) => {
    title(s, 'Plan an investigation');
    card(s, 'Question: do pupils who play more games react faster?', 960, 290, 1300, 100, {
      color: 'ink',
    }).show(s.said('statistical question'));
    card(s, 'Prediction: more gaming, a sooner catch of a falling ruler', 960, 430, 1300, 100, {
      color: 'skyDeep',
    }).show(s.said('write a prediction'));
    s.text('A prediction is a statement the data can support, or not.', {
      x: 960,
      y: 530,
      size: 30,
      color: 'muted',
    }).show(s.said('A prediction is a statement'));
    [
      ['Data', 'Decide what data'],
      ['Method', 'Choose a method'],
      ['Sample', 'and a sample'],
      ['Trial', 'small trial'],
      ['Collect and record', 'collect and record'],
    ].forEach(([label, words], i) => {
      const x = 330 + i * 315;
      const at = s.said(words);
      card(s, label, x, 680, i === 4 ? 290 : 250, 96, { size: 32 }).show(at);
      if (i > 0) s.arrow(`M ${x - 175} 680 L ${x - 140} 680`, { color: 'muted' }).draw(at, 0.3);
    });
  },

  // Scene 3: Which data, and what type
  (s) => {
    title(s, 'Which data?');
    const head = (t, x) =>
      s.text(t, { x, y: 260, font: 'jost', size: 40, color: 'skyDeep' }).show(0);
    head('Continuous', 420);
    head('Categorical', 960);
    head('Discrete', 1500);
    card(s, 'Hours of gaming a week', 420, 380, 440, 90).show(s.said('hours each pupil spends'));
    card(s, 'Catch distance (cm)', 420, 500, 440, 90).show(s.said('how far the ruler falls'));
    s.text('shorter distance: faster catch', { x: 420, y: 580, size: 28, color: 'muted' }).show(
      s.said('A shorter distance'),
    );
    card(s, 'Fast, medium, slow', 960, 380, 440, 90).show(s.said('fast, medium or slow'));
    s.text('measuring is more accurate', { x: 960, y: 700, size: 32, color: 'success' }).show(
      s.said('measuring is more accurate'),
    );
    card(s, 'Boy or girl', 960, 500, 440, 90).show(s.said('boy or girl too'));
    card(s, 'Number of games owned', 1500, 380, 440, 90).show(s.said('the number of games'));
  },

  // Scene 4: Choose a method and a data collection sheet
  (s) => {
    title(s, 'Choose a method');
    card(s, 'Questionnaire: they answer', 420, 280, 480, 90, { size: 30 }).show(
      s.said('A questionnaire'),
    );
    card(s, 'Interview: you ask and write', 960, 280, 480, 90, { size: 30 }).show(
      s.said('In an interview'),
    );
    card(s, 'Observation: watch, measure', 1500, 280, 480, 90, { size: 30 }).show(
      s.said('you watch and measure'),
    );
    const first = s.group();
    const name = cell(s, 'Name', 840, 470, 240, { parent: first });
    cell(s, 'Catch (cm)', 1080, 470, 240, { parent: first });
    [540, 610].forEach((y) => {
      cell(s, '', 840, y, 240, { parent: first, color: 'line' });
      cell(s, '', 1080, y, 240, { parent: first, color: 'line' });
    });
    const sheet = s.said("Adham's first sheet");
    first.show(sheet);
    const missing = s.text('Missing: hours of gaming, boy or girl', {
      x: 960,
      y: 720,
      size: 32,
      color: 'danger',
    });
    missing.show(s.said('What is missing'));
    const strike = s.cross(name, s.said('does not need names'));
    const better = s.said('Malak adds');
    first.hide(better - 0.2, 0.3);
    missing.hide(better - 0.2, 0.3);
    strike.forEach((l) => l.hide(better - 0.2, 0.3));
    const second = s.group();
    ['Boy or girl', 'Hours a week', 'Catch (cm)'].forEach((t, i) => {
      cell(s, t, 640 + i * 270, 470, 260, { parent: second, color: 'success' });
      cell(s, '', 640 + i * 270, 540, 260, { parent: second, color: 'line' });
    });
    second.show(better);
    tick(s, 960, 640, better + 0.4);
    const ex = s.group();
    cell(s, 'Excuses', 1450, 470, 220, { parent: ex, color: 'line', textColor: 'muted' });
    cell(s, '', 1450, 540, 220, { parent: ex, color: 'line' });
    ex.show(s.said('one for excuses'));
  },

  // Scene 5: A good question, and a trial
  (s) => {
    title(s, 'Write a good question');
    s.text('"You play loads of games, right?"', { x: 960, y: 260, size: 38, color: 'danger' }).show(
      s.said('You play loads of games'),
    );
    s.text('leading', { x: 1460, y: 240, size: 28, color: 'danger' }).show(
      s.said('a leading question'),
    );
    s.text('vague', { x: 1460, y: 285, size: 28, color: 'danger' }).show(s.said('is vague'));
    s.text('"How many hours did you play games last week?"', {
      x: 960,
      y: 360,
      size: 38,
      color: 'success',
    }).show(s.said('How many hours'));
    // Hours 0 to 15, 80 px an hour.
    const boxes = s.said('three boxes');
    const hx = axis(s, 360, 1560, 620, 0, 15, 5, boxes);
    s.text('hours', { x: 1660, y: 665, size: 28, color: 'muted' }).show(boxes);
    const b1 = bar(s, hx(0), hx(5), 540, 'ink', false);
    const b2 = bar(s, hx(5), hx(10), 500, 'skyDeep', false);
    const b3 = bar(s, hx(10), hx(14.4), 540, 'ink', false);
    [b1, b2, b3].forEach((b) => b.show(boxes + 0.3));
    const l1 = s.text('0 to 5', { x: hx(2.5), y: 495, size: 28 }).show(s.said('zero to five'));
    const l2 = s.text('5 to 10', { x: hx(7.5), y: 455, size: 28 }).show(s.said('five to ten'));
    const l3 = s.text('10 or more', { x: hx(12.5), y: 495, size: 28 }).show(s.said('ten or more'));
    const tamer = s.said('Tamer played exactly');
    s.dot(hx(5), 620, { r: 12, color: 'brassDeep', allow: 'a value on the number line' }).show(
      tamer,
    );
    const tl = s
      .text('Tamer: 5 hours. Two ticks?', { x: hx(5), y: 740, size: 30 })
      .show(s.said('Which box'));
    const ring = s.circle(hx(5), 520, 56, { color: 'danger', width: 4, allow: 'the overlap' });
    ring.draw(s.said('The boxes overlap'), 0.4);
    const fix = s.said('Fix them');
    [b1, b2, b3, l1, l2, l3, tl, ring].forEach((it) => it.hide(fix - 0.2, 0.3));
    bar(s, hx(0), hx(5), 540, 'success', true).show(fix);
    bar(s, hx(5), hx(10), 500, 'success', true).show(fix + 0.2);
    s.dot(hx(10), 540, { r: 10, color: 'success' }).show(fix + 0.4);
    s.line(hx(10), 540, hx(14.4), 540, { color: 'success', width: 7 }).show(fix + 0.4);
    s.text('less than 5', { x: hx(2.5), y: 495, size: 28, color: 'success' }).show(
      s.said('less than five'),
    );
    s.text('5 or more, less than 10', { x: hx(7.5), y: 455, size: 28, color: 'success' }).show(
      s.said('five or more'),
    );
    s.text('10 or more', { x: hx(12.5), y: 495, size: 28, color: 'success' }).show(
      s.said('ten or more', 2),
    );
    s.text('Tamer: 5 hours, one box', { x: hx(5), y: 740, size: 30, color: 'success' }).show(
      s.said('trial first'),
    );
  },

  // Scene 6: A sample, and grouping the results
  (s) => {
    title(s, 'Sample and record');
    const sample = s.group();
    ['8A', '8B', '8C', '8D'].forEach((c, i) =>
      card(s, c, 660 + i * 200, 280, 160, 80, { parent: sample, size: 34 }),
    );
    s.text('boys and girls from every class', { parent: sample, x: 960, y: 370, size: 30 });
    sample.show(s.said('Malak picks'));
    const group = s.said('group them in classes');
    sample.hide(group - 0.3, 0.3);
    // Catch distances 5 to 20 cm, 60 px a centimetre.
    const dx = axis(s, 510, 1410, 540, 5, 20, 5, group);
    s.text('cm', { x: 1500, y: 585, size: 28, color: 'muted' }).show(group);
    const classes = [
      [5, 10, 480, 430, 'up to ten'],
      [10, 15, 450, 400, 'ten up to fifteen'],
      [15, 20, 480, 430, 'fifteen up to twenty'],
    ];
    classes.forEach(([a, b, y, ly, words], i) => {
      const at = i === 0 ? s.said('Five up to ten') : s.said(words);
      bar(s, dx(a), dx(b), y, i === 1 ? 'skyDeep' : 'ink', true).show(at);
      s.math(`${a} \\le d \\lt ${b}`, { x: dx((a + b) / 2), y: ly - 40, size: 34 }).show(at);
    });
    const fifteen = s.said('exactly fifteen');
    s.dot(dx(15), 540, { r: 12, color: 'brassDeep', allow: 'a value on the number line' }).show(
      fifteen,
    );
    s.text('15 cm goes in the third class', { x: 960, y: 270, size: 32, color: 'brassDeep' }).show(
      s.said('goes in the third class'),
    );
    const tallies = s.said('Make a tally mark');
    tallyRow(s, 650, 680, 1, tallies);
    tallyRow(s, 830, 680, 12, tallies + 0.4, 110);
    tallyRow(s, 1160, 680, 7, tallies + 2, 110);
    s.text('1', { x: dx(7.5), y: 770, font: 'jost', size: 40 }).show(s.said('One, twelve'));
    s.text('12', { x: dx(12.5), y: 770, font: 'jost', size: 40 }).show(s.said('twelve and seven'));
    s.text('7', { x: dx(17.5), y: 770, font: 'jost', size: 40 }).show(s.said('and seven'));
    const total = s.said('That makes twenty');
    s.text('Total: 1 + 12 + 7 = 20', { x: 960, y: 860, size: 34 }).show(total);
    tick(s, 1180, 860, total + 0.3);
  },

  // Scene 7: What the data say
  (s) => {
    title(s, 'What the data say');
    // Catch distance 0 to 20 cm, 50 px a centimetre, starting at x = 460.
    const cx = axis(s, 460, 1460, 700, 0, 20, 5, 0);
    s.text('catch distance (cm)', { x: 960, y: 790, size: 28, color: 'muted' }).show(0);
    const many = s.said('ten hours or more');
    s.text('10 or more hours a week: mean 12 cm', {
      x: 460,
      y: 300,
      anchor: 'left',
      size: 30,
    }).show(many);
    s.box({
      x: cx(6),
      y: 352,
      w: cx(12) - cx(0),
      h: 44,
      radius: 8,
      stroke: 2,
      color: 'skyDeep',
      fill: 'tile',
    }).wipe(many + 0.3);
    const few = s.said('less than five hours');
    s.text('Less than 5 hours a week: mean 15 cm', {
      x: 460,
      y: 420,
      anchor: 'left',
      size: 30,
    }).show(few);
    s.box({
      x: cx(7.5),
      y: 472,
      w: cx(15) - cx(0),
      h: 44,
      radius: 8,
      stroke: 2,
      color: 'ink',
      fill: 'surface',
    }).wipe(few + 0.3);
    const ok = s
      .text('Prediction supported in this sample', {
        x: 960,
        y: 570,
        size: 32,
        color: 'success',
      })
      .show(s.said('the prediction seems true'));
    const gen = s.said('careful generalisation');
    ok.hide(gen - 0.2, 0.3);
    card(
      s,
      'In our school, more gaming seems to go with slightly faster catches.',
      960,
      570,
      1300,
      76,
      {
        size: 30,
        color: 'success',
      },
    ).show(gen);
    const malak = s.said('Her catch');
    s.dot(cx(9), 700, { r: 12, color: 'success', allow: 'a value on the scale' }).show(malak);
    s.text('Malak: 9 cm', { x: cx(9), y: 650, size: 28, color: 'success' }).show(malak);
    const adham = s.said("Adham's: eighteen");
    s.dot(cx(18), 700, { r: 12, color: 'danger', allow: 'a value on the scale' }).show(adham);
    s.text('Adham: 18 cm', { x: cx(18), y: 650, size: 28, color: 'danger' }).show(adham);
    s.text('Excuse 2: a faulty ruler (again)', { x: 960, y: 870, size: 30, color: 'muted' }).show(
      s.said('Adham blames the ruler'),
    );
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['Ask a question; write a prediction', 'Ask a question'],
      ['Decide the data and their types', 'Decide the data'],
      ['Choose a method and a fair sample', 'Choose a method'],
      ['Trial it and improve it', 'Trial it'],
      ['Collect, record, generalise with care', 'Collect, record'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      const y = 240 + i * 100;
      s.dot(574, y, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 600, y, anchor: 'left', size: 36 }).show(at, 0.3);
    });
    s.text('Recap', { x: 960, y: 140, font: 'jost', size: 56 })
      .show(0)
      .hide(s.said('Your turn') - 0.4);
    const turn = s.said('Your turn');
    list.hide(turn - 0.4, 0.3);
    const c = s.group();
    s.box({ parent: c, x: 960, y: 330, w: 1300, h: 220, radius: 28, color: 'line', stroke: 2 });
    s.text('Malak: pupils who sleep longer score higher in a quick quiz.', {
      parent: c,
      x: 960,
      y: 295,
      size: 34,
    });
    s.text('What type of data: hours of sleep? Quiz scores?', {
      parent: c,
      x: 960,
      y: 360,
      size: 34,
    });
    c.show(turn, 0.4);
    s.compassArc(1560, 260, 30, s.said('Pause the video'), 0.6);
    const a1 = s.said('measured, so they are continuous');
    s.text('Hours of sleep: continuous (measured)', { x: 960, y: 540, size: 36 }).show(a1);
    tick(s, 1310, 540, a1 + 0.3);
    const a2 = s.said('counted, so they are discrete');
    s.text('Quiz scores: discrete (counted)', { x: 960, y: 620, size: 36 }).show(a2);
    tick(s, 1250, 620, a2 + 0.3);
    s.text('"The ruler is jealous": not testable', {
      x: 960,
      y: 740,
      size: 32,
      color: 'muted',
    }).show(s.said('the ruler is jealous'));
  },
]);
