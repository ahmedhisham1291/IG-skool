/* Scenes for "Dividing by decimals" (Year 8, lesson 4.3). One function per scene of script.md;
 * a step that goes with words takes its time from them (s.said), so it appears when the voice
 * says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Dividing by decimals', { x: 960, y: 120, font: 'jost', size: 64 });
    s.rect(580, 340, 240, 330, { radius: 28, width: 3 });
    s.rect(596, 450, 208, 204, { radius: 18, fill: 'tile', stroke: null });
    s.text('7.2 litres', { x: 700, y: 730, size: 40 }).show(s.said('seven point two litres'));
    const bottle = s.said('Each small bottle');
    [1080, 1180, 1280, 1380].forEach((x, i) => {
      const at = bottle + i * 0.2;
      s.rect(x - 30, 500, 60, 120, { radius: 14, width: 3, color: 'skyDeep' }).show(at);
      s.rect(x - 12, 476, 24, 24, { radius: 4, width: 3, color: 'skyDeep' }).show(at);
    });
    s.text('0.6 litres each', { x: 1230, y: 690, size: 36 }).show(bottle + 0.6);
    s.text('Pictures not to scale', { x: 1230, y: 750, size: 28, color: 'muted' });
    s.text('?', { x: 1230, y: 390, font: 'jost', size: 120, color: 'brassDeep' }).pop(
      s.said('How many bottles'),
    );
    const div = s
      .math('7.2 \\div 0.6', { x: 960, y: 870, size: 80 })
      .show(s.said('We need seven point two'));
    s.underline(div).draw(s.said('a simple trick'), 0.6);
  },

  // Scene 2: How many fit?
  (s) => {
    s.text('How many $0.6$s fit into $7.2$?', { x: 960, y: 160, size: 48 });
    const nl = s.numberLine({ x1: 260, x2: 1660, y: 600, min: 0, max: 7.2, step: 1.2, minor: 0.6 });
    nl.group.show(s.said('Here is a number line'));
    const jump = (i, t) => {
      const a = nl.xOf(i * 0.6);
      const b = nl.xOf((i + 1) * 0.6);
      s.path(`M ${a} 600 Q ${(a + b) / 2} 470 ${b} 600`, { color: 'skyDeep', width: 4 }).draw(
        t,
        0.35,
      );
      s.text(String(i + 1), { x: (a + b) / 2, y: 500, size: 30, color: 'muted' }).show(t + 0.2);
    };
    const first = s.said('One, two, three');
    [0, 1, 2].forEach((i) => jump(i, first + i * 0.45));
    const more = s.said('And keep going');
    for (let i = 3; i < 12; i += 1) jump(i, more + (i - 3) * 0.25);
    s.ringAround(nl.labels[6], { pad: 16 }).draw(s.said('Twelve jumps land'), 0.6);
    const eq = s.math(['7.2 \\div 0.6', '= 12'], { x: 960, y: 300, size: 80 });
    eq.part(0).show(s.said('So seven point two'));
    eq.part(1).show(s.said('equals twelve'));
    s.math('12 \\times 0.6 = 7.2', { x: 960, y: 840, size: 72 }).show(s.said('Twelve times'));
  },

  // Scene 3: Equivalent divisions
  (s) => {
    s.text('Same answer?', { x: 960, y: 140, font: 'jost', size: 56 });
    const rows = [
      ['1.2 \\div 0.4', 'One point two divided', 280],
      ['12 \\div 4', 'Twelve divided by four', 430],
      ['120 \\div 40', 'And one hundred and twenty', 580],
    ];
    const three = s.said('Each one equals three');
    rows.forEach(([m, words, y], i) => {
      const row = s.math([m, '= \\brassDeep{3}'], { x: 960, y, size: 76 });
      row.part(0).show(s.said(words));
      row.part(1).show(three + i * 0.4);
    });
    const down = s.said('Going down');
    [0, 1].forEach((i) => {
      const y1 = 300 + i * 150;
      [
        [700, -1],
        [1220, 1],
      ].forEach(([x, side]) => {
        s.arrow(`M ${x} ${y1} q ${side * 50} 55 0 110`, { color: 'brass', width: 3 }).draw(
          down + i * 0.4,
          0.5,
        );
        s.text('× 10', { x: x + side * 90, y: y1 + 55, size: 34, color: 'brassDeep' }).show(
          down + 0.3 + i * 0.4,
        );
      });
    });
    const rope = s.said('Think of a rope');
    s.line(600, 780, 1320, 780, { width: 10, color: 'ink' }).draw(rope, 0.5);
    [840, 1080].forEach((x) =>
      s.line(x, 750, x, 810, { color: 'brass', width: 4 }).show(s.said('cut into pieces') + 0.2),
    );
    const mid = [720, 960, 1200];
    mid.forEach((x) =>
      s.text('0.4 m', { x, y: 720, size: 34 }).show(s.said('of zero point four metres')),
    );
    const cm = s.said('the same as one hundred and twenty');
    mid.forEach((x) => s.text('40 cm', { x, y: 850, size: 34, color: 'skyDeep' }).show(cm + 0.4));
    s.text('$1.2$ m $= 120$ cm', { x: 960, y: 930, size: 40 }).show(cm);
  },

  // Scene 4: Make the divisor whole
  (s) => {
    s.text('Make the divisor a whole number', { x: 960, y: 140, font: 'jost', size: 56 });
    s.text('1 decimal place: both $\\times 10$', { x: 960, y: 250, size: 40 }).show(
      s.said('One decimal place'),
    );
    s.text('2 decimal places: both $\\times 100$', { x: 960, y: 320, size: 40 }).show(
      s.said('Two decimal places, multiply'),
    );
    const a = s.math(['0.45 \\div 0.09', '= 45 \\div 9', '= 5'], { x: 960, y: 450, size: 72 });
    a.part(0).show(s.said('Try zero point four five'));
    s.underline(a.part(0), { gap: 6 }).draw(s.said('The divisor has two'), 0.5);
    a.part(1).show(s.said('Now it is forty-five'));
    a.part(2).show(s.said('which is five'));
    const b = s.math(['3.36 \\div 0.4', '= 33.6 \\div 4', '= 8.4'], { x: 960, y: 600, size: 72 });
    b.part(0).show(s.said('Three point three six'));
    b.part(1).show(s.said('becomes'));
    b.part(2).show(s.said('the answer is eight point four'));
    const bus = s.group();
    s.math('4', { parent: bus, x: 860, y: 860, size: 64 });
    s.path('M 910 900 Q 930 860 910 806 L 1100 806', { parent: bus, width: 3 });
    s.math('33.6', { parent: bus, x: 1000, y: 860, size: 64 });
    bus.show(s.said('Keep the point in line'));
    s.math('8.4', { x: 1016, y: 750, size: 64, color: 'brassDeep' }).show(
      s.said('the answer is eight point four'),
    );
  },

  // Scene 5: Estimate to check
  (s) => {
    s.text('Estimate to check', { x: 960, y: 140, font: 'jost', size: 56 });
    s.math('8.85 \\div 0.31', { x: 960, y: 280, size: 80 }).show(s.said('Take eight point eight'));
    const est = s.math(['\\approx 9 \\div 0.3', '= 90 \\div 3', '= 30'], {
      x: 960,
      y: 420,
      size: 80,
    });
    est.part(0).show(s.said('Nine divided by'));
    est.part(1).show(s.said('That is ninety'));
    est.part(2).show(s.said('which is thirty'));
    s.ringAround(est.part(2), { pad: 14 }).draw(s.said('near thirty'), 0.6);
    const w1 = s.math('2.85', { x: 720, y: 720, size: 72 }).show(s.said('two point eight five'));
    s.cross(w1, s.said('two point eight five') + 0.5);
    const w2 = s.math('285', { x: 1200, y: 720, size: 72 }).show(s.said('two hundred'));
    s.cross(w2, s.said('two hundred') + 0.8);
    s.text('Wrong place for the point', { x: 960, y: 860, size: 40, color: 'danger' }).show(
      s.said('the point is in the wrong place'),
    );
  },

  // Scene 6: Smaller divisor, bigger answer
  (s) => {
    s.math('6 \\div \\text{divisor}', { x: 960, y: 150, size: 72 });
    const base = 820;
    s.line(540, base, 1380, base, { width: 3 });
    const bars = [
      ['2', '3', 3, 'Six divided by two'],
      ['1', '6', 6, 'Six divided by one'],
      ['0.5', '12', 12, 'Six divided by zero point five'],
      ['0.25', '24', 24, 'Six divided by zero point two five'],
      ['0.1', '60', 60, 'And six divided by zero point one'],
    ];
    const six = base - 6 * 9;
    bars.forEach(([d, a, v, words], i) => {
      const x = 600 + i * 180;
      const h = v * 9;
      const big = v > 6;
      const t = s.said(words);
      s.rect(x - 45, base - h, 90, h, {
        radius: 6,
        width: 3,
        fill: big ? 'successSoft' : 'surface',
        color: big ? 'success' : 'ink',
      }).show(t + 0.6);
      s.math('\\div ' + d, { x, y: base + 44, size: 40 }).show(t);
      s.text(a, {
        x,
        y: Math.min(base - h, six) - 34,
        size: 40,
        font: 'jost',
        color: big ? 'success' : 'ink',
      }).show(t + 1);
    });
    const between = s.said('When you divide a positive number');
    s.dashed(540, six, 1380, six, between, 0.8, { allow: 'the level of 6 runs behind the bars' });
    s.text('Divisor between $0$ and $1$: answer bigger than $6$', {
      x: 960,
      y: 940,
      size: 40,
    }).show(s.said('A small piece'));
  },

  // Scene 7: Using a fact you know
  (s) => {
    s.text('One fact, many divisions', { x: 960, y: 120, font: 'jost', size: 56 });
    const fact = s
      .math('23 \\times 14 = 322', { x: 960, y: 240, size: 72 })
      .show(s.said('Start with twenty-three'));
    s.boxAround(fact, { pad: 20, radius: 20 }).show(s.said('Start with twenty-three') + 0.3);
    const a = s.math(['3.22 \\div 0.14', '= 322 \\div 14', '= 23'], { x: 960, y: 400, size: 68 });
    a.part(0).show(s.said('Now find three point two two'));
    a.part(1).show(s.said('You get'));
    a.part(2).show(s.said('which is twenty-three'));
    const b = s.math(['3.22 \\div 1.4', '= 32.2 \\div 14', '= 2.3'], { x: 960, y: 540, size: 68 });
    b.part(0).show(s.said('Next, three point two two'));
    b.part(1).show(s.said('That gives'));
    b.part(2).show(s.said('It is two point three'));
    s.text('$32.2$ is $322 \\div 10$, so the answer is $23 \\div 10$', {
      x: 960,
      y: 660,
      size: 38,
      color: 'muted',
    }).show(s.said('This dividend is ten times'));
    const wrong = s
      .math('3.22 \\div 14', { x: 960, y: 810, size: 64, color: 'danger' })
      .show(s.said('A common mistake'));
    const wb = s.bounds(wrong);
    s.line(wb.x - 16, wb.cy, wb.x2 + 16, wb.cy, {
      color: 'danger',
      width: 5,
      allow: 'a strike-through over the wrong division',
    }).draw(s.said('multiply only the divisor'), 0.4);
    s.text('Change both numbers', { x: 960, y: 920, size: 40, font: 'jost' }).show(
      s.said('Always change both numbers'),
    );
  },

  // Scene 8: Summary and your turn
  (s) => {
    s.text('Summary', { x: 960, y: 130, font: 'jost', size: 56 });
    const list = s.group();
    const rows = [
      ['Make the divisor a whole number', 'make the divisor a whole number'],
      ['Multiply both by $10$, $100$ or $1000$', 'Multiply both numbers by ten'],
      ['Divide, keeping the point in line', 'Then divide as usual'],
      ['Estimate to check', 'Estimate to check your answer'],
      ['Positive number ÷ (between $0$ and $1$): bigger', 'Dividing a positive number by'],
    ];
    rows.forEach(([text, words], i) => {
      const y = 250 + i * 110;
      const at = s.said(words);
      s.text(text, { parent: list, x: 560, y, anchor: 'left', size: 42 }).show(at);
      s.line(560, y + 52, 1360, y + 52, {
        parent: list,
        color: 'line',
        width: 2,
        layer: 'under',
      }).draw(at, 0.5);
    });
    const back = s.said('back to Nour');
    list.hide(back - 0.3, 0.4);
    const nour = s.math(['7.2 \\div 0.6 = 72 \\div 6', '= 12'], { x: 960, y: 380, size: 76 });
    nour.part(0).show(s.said('Seven point two divided'));
    nour.part(1).show(s.said('She fills twelve bottles'));
    const turn = s.said('Now your turn');
    const card = s.group();
    s.box({ parent: card, x: 960, y: 620, w: 1000, h: 200, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: $2.7 \\div 0.09$', { parent: card, x: 960, y: 620, font: 'jost', size: 64 });
    card.show(turn, 0.3);
    const pauseAt = s.said('Pause the video');
    const pause = s.group();
    s.line(952, 844, 952, 876, { parent: pause, color: 'muted', width: 5 });
    s.line(968, 844, 968, 876, { parent: pause, color: 'muted', width: 5 });
    pause.show(pauseAt, 0.3);
    s.compassArc(960, 860, 34, pauseAt, 0.6);
  },
]);
