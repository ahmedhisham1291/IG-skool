/* Scenes for "Data collection" (Year 8, lesson 6.1). One function per scene of script.md; a step
 * that goes with words takes its time from them (s.said), so it appears when the voice says
 * them. Rendered by tooling/lesson-video. Number lines are drawn to scale from their values. */
/* global lessonVideo */

// A box with a plain-text label.
const card = (s, label, x, y, w, h, o = {}) =>
  s.box({ x, y, w, h, label, math: false, size: o.size || 40, radius: 20, ...o });

// One tally group of up to five marks at (x, y): four strokes, the fifth crosses them.
const tally = (s, x, y, n, t, gap = 0.25) => {
  for (let k = 0; k < Math.min(n, 4); k += 1)
    s.line(x + k * 22, y - 28, x + k * 22, y + 28, { width: 4 }).draw(t + k * gap, 0.2, 'out');
  if (n === 5)
    s.line(x - 12, y + 22, x + 78, y - 22, { width: 4, color: 'brassDeep' }).draw(
      t + 4 * gap,
      0.25,
      'out',
    );
};
// A whole tally of n marks in groups of five, starting at x.
const tallyRow = (s, x, y, n, t) => {
  for (let g = 0; g * 5 < n; g += 1) tally(s, x + g * 130, y, Math.min(5, n - g * 5), t + g * 1.3);
};

// A class or answer box on a number line: a bar with a filled dot (included) at the start and a
// filled or open dot at the end.
const bar = (s, x1, x2, y, color, endOpen) => {
  const g = s.group();
  s.line(x1, y, x2, y, { parent: g, color, width: 7 });
  s.dot(x1, y, { parent: g, r: 10, color });
  if (endOpen)
    s.circle(x2, y, 9, { parent: g, color, width: 4, fill: 'surface', allow: 'the open end dot' });
  else s.dot(x2, y, { parent: g, r: 10, color });
  return g;
};

// A number line from a to b, drawn to scale between x1 and x2, with labels every `every`.
const axis = (s, x1, x2, y, a, b, step, every) => {
  const sx = (v) => x1 + ((x2 - x1) * (v - a)) / (b - a);
  s.line(x1 - 20, y, x2 + 20, y, { width: 3, color: 'muted' }).show(0);
  for (let v = a; v <= b; v += step) {
    const big = (v - a) % every === 0;
    s.line(sx(v), y - (big ? 12 : 7), sx(v), y + (big ? 12 : 7), {
      width: 3,
      color: 'muted',
    }).show(0);
    if (big) s.text(String(v), { x: sx(v), y: y + 45, size: 30, color: 'muted' }).show(0);
  }
  return sx;
};

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('The school canteen', { x: 960, y: 260, font: 'jost', size: 56 }).show(0);
    [
      ['Crisps', 640],
      ['Fruit cup', 960],
      ['Cheese pie', 1280],
    ].forEach(([name, x]) => card(s, name, x, 440, 280, 120, { size: 38 }).show(0));
    s.text('Which snack do pupils really want?', {
      x: 960,
      y: 600,
      size: 44,
      color: 'skyDeep',
    }).show(s.said('show me what pupils really want'));
    s.text('Data: facts or numbers that answer a question', { x: 960, y: 700, size: 38 }).show(
      s.said('Data are facts or numbers'),
    );
    s.text('Data collection', { x: 960, y: 850, font: 'jost', size: 64 }).show(
      s.said('Today you plan'),
    );
  },

  // Scene 2: Plan an investigation
  (s) => {
    s.text('Plan an investigation', { x: 960, y: 140, font: 'jost', size: 56 }).show(0);
    const steps = [
      ['1. Ask a question', 'ask a clear question'],
      ['2. Decide the data', 'decide what data you need'],
      ['3. Collect the data', 'Then collect the data'],
      ['4. Record and answer', 'record the data and answer'],
    ];
    steps.forEach(([label, words], i) => {
      const x = 330 + i * 420;
      const at = s.said(words);
      card(s, label, x, 330, 370, 120, { size: 34 }).show(at);
      if (i > 0) s.arrow(`M ${x - 230} 330 L ${x - 192} 330`, { color: 'muted' }).draw(at, 0.3);
    });
    s.text('Which snack do Year 8 pupils like best?', {
      x: 960,
      y: 480,
      size: 38,
      color: 'skyDeep',
    }).show(s.said('Which of three snacks'));
    s.text("Data needed: each pupil's choice", { x: 960, y: 550, size: 34, color: 'muted' }).show(
      s.said("each pupil's choice"),
    );
    card(s, 'Primary data: you collect it yourself', 600, 690, 620, 110, {
      size: 32,
      color: 'skyDeep',
    }).show(s.said('you collect primary data'));
    card(s, 'Secondary data: someone else collected it', 1320, 690, 680, 110, {
      size: 32,
      color: 'brassDeep',
    }).show(s.said('that is secondary data'));
  },

  // Scene 3: Types of data
  (s) => {
    s.text('Types of data', { x: 960, y: 140, font: 'jost', size: 56 }).show(0);
    card(s, 'Data', 960, 270, 240, 96).show(0);
    const cat = s.said('Categorical data are words');
    s.line(900, 318, 620, 395, { color: 'muted' }).draw(cat, 0.4);
    card(s, 'Categorical', 560, 450, 360, 110, { color: 'brassDeep' }).show(cat);
    s.text('snack, eye colour', { x: 560, y: 545, size: 32 }).show(s.said('eye colour'));
    const numl = s.said('Numerical data are numbers');
    s.line(1020, 318, 1300, 395, { color: 'muted' }).draw(numl, 0.4);
    card(s, 'Numerical', 1360, 450, 360, 110, { color: 'skyDeep' }).show(numl);
    const disc = s.said('Discrete data are counted');
    s.line(1320, 505, 1140, 595, { color: 'muted' }).draw(disc, 0.4);
    card(s, 'Discrete: counted', 1100, 650, 360, 110, { size: 36, color: 'skyDeep' }).show(disc);
    s.text('brothers, goals', { x: 1100, y: 740, size: 30 }).show(s.said('brothers or goals'));
    s.text('shoe size', { x: 1100, y: 790, size: 30 }).show(s.said('Shoe sizes are discrete'));
    const cont = s.said('Continuous data are measured');
    s.line(1400, 505, 1560, 595, { color: 'muted' }).draw(cont, 0.4);
    card(s, 'Continuous: measured', 1560, 650, 390, 110, { size: 36, color: 'skyDeep' }).show(cont);
    s.text('height, mass, time', { x: 1560, y: 740, size: 30 }).show(s.said('height, mass'));
    s.math('h = 152.3\\text{ cm}', { x: 560, y: 680, size: 52, color: 'skyDeep' }).show(
      s.said('such as one hundred'),
    );
    s.text('Count it? Discrete.   Measure it? Continuous.', {
      x: 960,
      y: 890,
      size: 40,
      font: 'jost',
    }).show(s.said('do I count it'));
  },

  // Scene 4: Tally charts
  (s) => {
    s.text('How do 20 pupils travel to school?', { x: 960, y: 140, font: 'jost', size: 48 }).show(
      0,
    );
    const head = { size: 32, color: 'muted' };
    s.text('Way', { x: 560, y: 250, anchor: 'left', ...head }).show(0);
    s.text('Tally', { x: 800, y: 250, anchor: 'left', ...head }).show(0);
    s.text('Frequency', { x: 1300, y: 250, ...head }).show(0);
    const rows = [
      ['Walk', 6, 350],
      ['Bus', 8, 440],
      ['Car', 4, 530],
      ['Metro', 2, 620],
    ];
    [295, 395, 485, 575, 665].forEach((y) =>
      s.line(540, y, 1400, y, { color: 'line', width: 2 }).show(0),
    );
    rows.forEach(([name, , y]) => s.text(name, { x: 560, y, anchor: 'left', size: 36 }).show(0));
    const freq = (n, y, t) => s.text(String(n), { x: 1300, y, size: 40, font: 'jost' }).show(t);
    // Walk: marks one by one, the fifth crosses the four, then one more.
    const one = s.said('make one mark for each answer');
    tally(s, 820, 350, 4, one, 0.4);
    const fifth = s.said('The fifth mark crosses');
    s.line(808, 372, 898, 328, { width: 4, color: 'brassDeep' }).draw(fifth, 0.4, 'out');
    tally(s, 950, 350, 1, s.said('Walk has five and one'));
    freq(6, 350, s.said('so six'));
    tallyRow(s, 820, 440, 8, s.said('The bus has five and three') - 1);
    freq(8, 440, s.said('so eight'));
    const car = s.said('Car has four');
    tallyRow(s, 820, 530, 4, car);
    freq(4, 530, car + 1);
    const metro = s.said('metro has two');
    tallyRow(s, 820, 620, 2, metro);
    freq(2, 620, metro + 0.8);
    const check = s.said('Now check the total');
    s.text('Total', { x: 560, y: 730, anchor: 'left', size: 36, weight: 500 }).show(check);
    const sum = s.math(['6 + 8 + 4 + 2', '= 20'], { x: 1010, y: 730, size: 48 });
    sum.part(0).show(s.said('Six plus eight'));
    sum.part(1).show(s.said('is twenty'));
  },

  // Scene 5: Good questions
  (s) => {
    s.text('Good questions', { x: 960, y: 140, font: 'jost', size: 56 }).show(0);
    s.text('"You agree that crisps are the best snack, don\'t you?"', {
      x: 960,
      y: 250,
      size: 38,
    }).show(s.said('You agree that crisps'));
    s.text('Leading: it pushes people to say yes', {
      x: 960,
      y: 310,
      size: 32,
      color: 'danger',
    }).show(s.said('That is a leading question'));
    s.text('Better: "Which of these snacks do you like best?"', {
      x: 960,
      y: 365,
      size: 32,
      color: 'success',
    }).show(s.said('Ask instead'));
    s.text('"Do you use your phone a lot?"', { x: 960, y: 445, size: 38 }).show(
      s.said('Do you use your phone a lot'),
    );
    s.text('Vague: "a lot" means different things', {
      x: 960,
      y: 505,
      size: 32,
      color: 'danger',
    }).show(s.said('That question is vague'));
    s.text('Better: hours of phone use yesterday, with answer boxes', {
      x: 960,
      y: 560,
      size: 32,
      color: 'success',
    }).show(s.said('Ask for a number of hours'));
    // Number line 0 to 7 hours, to scale.
    const sx = axis(s, 600, 1320, 780, 0, 7, 1, 1);
    const poor = [
      [0, 2, 'Zero to two'],
      [2, 4, 'two to four'],
      [4, 6, 'four to six'],
    ].map(([a, b, words], i) =>
      bar(s, sx(a), sx(b), 660 + 40 * (i % 2), 'danger', false).show(s.said(words)),
    );
    const both = s.said('Two hours fits in two boxes');
    const ring = s
      .ellipse(sx(2), 680, 30, 62, {
        color: 'danger',
        width: 3,
        allow: 'a ring round the shared end',
      })
      .draw(both, 0.4);
    const none = s.said('no box for more than six');
    const ask = s
      .text('?', { x: sx(6.5), y: 660, size: 52, font: 'jost', color: 'danger' })
      .show(none);
    const good = s.said('Good boxes do not overlap');
    [...poor, ring, ask].forEach((g) => g.hide(good));
    [
      [0, 2],
      [2, 4],
      [4, 6],
    ].forEach(([a, b], i) =>
      bar(s, sx(a), sx(b), 660 + 40 * (i % 2), 'success', true).show(good + 0.3),
    );
    const last = s.said('the last box says six or more');
    s.arrow(`M ${sx(6)} 700 L ${sx(7) + 40} 700`, { color: 'success', width: 7 }).draw(last, 0.5);
    s.dot(sx(6), 700, { r: 10, color: 'success' }).show(last);
    s.text('6 or more', { x: sx(6.5), y: 880, size: 32, color: 'success' }).show(last + 0.3);
  },

  // Scene 6: Choose a method and the people
  (s) => {
    s.text('Choose a method and the people', { x: 960, y: 140, font: 'jost', size: 52 }).show(0);
    s.text('Do Year 9 pupils sleep enough on school nights?', {
      x: 960,
      y: 230,
      size: 38,
      color: 'skyDeep',
    }).show(s.said('Tarek asks'));
    [
      ['Questionnaire', 'habits, opinions', 600, 'A questionnaire suits'],
      ['Observation', 'counting cars', 960, 'Observation suits counting'],
      ['Measuring', 'heights, times', 1320, 'Measuring suits heights'],
    ].forEach(([name, use, x, words]) => {
      const at = s.said(words);
      card(s, name, x, 350, 330, 100, { size: 36 }).show(at);
      s.text(use, { x, y: 440, size: 30, color: 'muted' }).show(at + 0.3);
    });
    card(s, '8 friends from one team, about Friday night', 960, 570, 900, 90, {
      size: 34,
      color: 'danger',
      fill: 'dangerSoft',
    }).show(s.said('Tarek plans to ask'));
    s.text('Not a mix of Year 9 pupils, and not a school night', {
      x: 960,
      y: 650,
      size: 32,
      color: 'danger',
    }).show(s.said('They are not a mix'));
    card(s, 'Pupils from every Year 9 class, about a school night', 960, 740, 960, 80, {
      size: 34,
      color: 'success',
      fill: 'successSoft',
    }).show(s.said('A better plan asks'));
    s.text('Will these data answer my question?', {
      x: 960,
      y: 870,
      size: 46,
      font: 'jost',
    }).show(s.said('will these data answer'));
  },

  // Scene 7: Grouping continuous data
  (s) => {
    s.text('Group continuous data', { x: 960, y: 140, font: 'jost', size: 56 }).show(0);
    // Heights from 140 to 180 cm, 20 px for 1 cm.
    const hx = axis(s, 560, 1360, 620, 140, 180, 5, 10);
    const one = s.said('Here is one class');
    s.math('150 \\le h < 160', { x: 960, y: 270, size: 72 }).show(one);
    bar(s, hx(150), hx(160), 520, 'brassDeep', true).show(one + 0.5);
    s.text('at least 150, but less than 160', { x: 960, y: 360, size: 36, color: 'muted' }).show(
      s.said('So h is at least'),
    );
    const in150 = s.said('A height of one hundred and fifty goes');
    s.dot(hx(150), 620, { r: 12, color: 'success' }).pop(in150);
    s.text('150: in this class', { x: hx(150), y: 730, size: 30, color: 'success' }).show(in150);
    const next = s.said('sixty goes in the next class');
    s.dot(hx(160), 620, { r: 12, color: 'skyDeep' }).pop(next);
    bar(s, hx(160), hx(170), 460, 'skyDeep', true).show(next);
    s.text('160: next class', { x: hx(170) - 20, y: 730, size: 30, color: 'skyDeep' }).show(next);
    const join = s.said('no gaps and no overlaps');
    bar(s, hx(140), hx(150), 460, 'skyDeep', true).show(join);
    bar(s, hx(170), hx(180), 520, 'skyDeep', true).show(join + 0.3);
    const f = s.said('the frequencies four');
    [
      [4, 145, f],
      [9, 155, s.said('nine')],
      [6, 165, s.said('six and one')],
      [1, 175, s.said('six and one') + 0.5],
    ].forEach(([n, mid, t]) => card(s, String(n), hx(mid), 830, 110, 76, { size: 40 }).show(t));
    s.math('4 + 9 + 6 + 1 = 20', { x: 960, y: 930, size: 48 }).show(
      s.said('They add up to twenty'),
    );
  },

  // Scene 8: Summary
  (s) => {
    s.text('Summary', { x: 960, y: 140, font: 'jost', size: 56 }).show(0);
    [
      ['Plan: question, data, collect, record', 'Plan first'],
      ['Primary: you collect it. Secondary: someone else did', 'Primary data you collect'],
      ['Categorical, discrete (counted), continuous (measured)', 'Data are categorical'],
      ['Tally in fives, then check the total', 'Tally in fives'],
      ['Not leading, not vague, boxes that do not overlap', 'not leading or vague'],
      ['A method and people that fit the question', 'Choose a method'],
      ['Classes such as $150 \\le h < 160$', 'group continuous data'],
    ].forEach(([line, words], i) =>
      s.text(line, { x: 480, y: 250 + i * 80, anchor: 'left', size: 36 }).show(s.said(words)),
    );
    s.text('Now try the lab and the quiz', {
      x: 960,
      y: 860,
      font: 'jost',
      size: 48,
      color: 'brassDeep',
    }).show(s.said('Now try the lab'));
  },
]);
