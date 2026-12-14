/* Scenes for "Multiplying decimals" (Year 8, lesson 4.2). One function per scene of script.md;
 * a step that goes with words takes its time from them (s.said), so it appears when the voice
 * says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Multiplying decimals', { x: 960, y: 110, font: 'jost', size: 64 }).show(0);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 420, w: 640, h: 200, radius: 20, color: 'line', stroke: 2 });
    s.text('Mangoes', { parent: card, x: 960, y: 375, size: 40, color: 'muted' });
    s.math('8.4 \\text{ pounds per kg}', { parent: card, x: 960, y: 455, size: 60 });
    card.show(s.said('Mangoes cost'), 0.3);
    s.math('2.5 \\text{ kg}', { x: 960, y: 610, size: 64, color: 'skyDeep' }).show(
      s.said('She wants'),
    );
    s.math(['2.5 \\times 8.4 =', '?'], {
      x: 960,
      y: 750,
      size: 80,
      colors: [null, 'brassDeep'],
    }).show(s.said('How much will she pay'));
    s.text('no calculator', { x: 760, y: 880, size: 36, color: 'muted' }).show(
      s.said('without a calculator'),
    );
    s.text('estimate to check', { x: 1160, y: 880, size: 36, color: 'muted' }).show(
      s.said('a quick estimate'),
    );
  },

  // Scene 2: Tenths times tenths
  (s) => {
    const L = 420;
    const T = 200;
    s.rect(L, T + 300, 150, 200, { fill: 'tile', stroke: null, layer: 'under' }).show(
      s.said('Shade a rectangle'),
      0.4,
    );
    const cut = s.said('Cut each side');
    for (let i = 1; i < 10; i += 1) {
      s.line(L + i * 50, T, L + i * 50, T + 500, { color: 'line', width: 2 }).draw(
        cut + i * 0.08,
        0.4,
      );
      s.line(L, T + i * 50, L + 500, T + i * 50, { color: 'line', width: 2 }).draw(
        cut + i * 0.08,
        0.4,
      );
    }
    s.rect(L, T, 500, 500, { width: 3 }).show(0);
    s.text('1', { x: L + 500, y: T + 540, size: 32, color: 'muted' }).show(0);
    s.text('1', { x: L - 40, y: T + 40, size: 32, color: 'muted' }).show(0);
    const shade = s.said('Shade a rectangle');
    s.rect(L, T + 300, 150, 200, { color: 'skyDeep', width: 4 }).draw(shade, 0.6);
    s.text('0.3', { x: L + 75, y: T + 540, size: 36, color: 'skyDeep' }).show(
      s.said('zero point three wide'),
    );
    s.text('0.4', { x: L - 50, y: T + 400, size: 36, color: 'skyDeep' }).show(
      s.said('zero point four high'),
    );
    s.text('each small square = 0.01', { x: 1020, y: 260, anchor: 'left', size: 36 }).show(
      s.said('each small square is one hundredth'),
    );
    s.math('3 \\times 4 = 12', { x: 1020, y: 380, anchor: 'left', size: 64 }).show(
      s.said('three times four'),
    );
    s.text('small squares', { x: 1020, y: 450, anchor: 'left', size: 32, color: 'muted' }).show(
      s.said('twelve small squares'),
    );
    const eq = s.math(['0.3 \\times 0.4 =', '0.12'], {
      x: 1020,
      y: 580,
      anchor: 'left',
      size: 72,
      colors: [null, 'success'],
    });
    eq.part(0).show(s.said('So zero point three times'));
    eq.part(1).show(s.said('is zero point one two'));
    s.text('tenths × tenths = hundredths', { x: 1020, y: 700, anchor: 'left', size: 36 }).show(
      s.said('Tenths times tenths'),
    );
  },

  // Scene 3: Leave out the points
  (s) => {
    s.math('2.4 \\times 1.3', { x: 960, y: 150, size: 80 }).show(0);
    const w = s.math(['24 \\times 13 =', '312'], { x: 520, y: 320, size: 64 });
    w.part(0).show(s.said('Leave out the decimal points'));
    w.part(1).show(s.said('is three hundred and twelve'));
    const p = s.math(['2.\\skyDeep{4}', '\\text{ and }', '1.\\skyDeep{3}'], {
      x: 520,
      y: 440,
      size: 56,
    });
    p.part(0).show(s.said('Two point four has one'));
    p.part(1).show(s.said('One point three has one'));
    p.part(2).show(s.said('One point three has one'));
    s.text('1 + 1 = 2 places', { x: 520, y: 530, size: 40 }).show(s.said('two in total'));
    s.math('3.\\skyDeep{12}', { x: 520, y: 660, size: 96 }).show(s.said('The answer is three'));

    const agrees = s.said('The area model agrees');
    const g = s.group();
    // The area model to scale: 240 px for 1, so 2.4 by 1.3 is 576 by 312.
    const k = 240;
    const x0 = 1000;
    const y0 = 280;
    const cols = [
      [x0, 2 * k],
      [x0 + 2 * k, 0.4 * k],
    ];
    const rows = [
      [y0, 1 * k],
      [y0 + 1 * k, 0.3 * k],
    ];
    const said = [
      agrees + 1,
      s.said('plus zero point four'),
      s.said('plus zero point six'),
      s.said('plus zero point one two'),
    ];
    const fills = ['tile', 'surface', 'surface', 'successSoft'];
    const labels = ['2', '0.4', '0.6', '0.12'];
    const cells = rows.flatMap(([y, h], r) =>
      cols.map(([x, w], c) => {
        const i = r * 2 + c;
        return [x + w / 2, y + h / 2, w, h, fills[i], labels[i], said[i]];
      }),
    );
    cells.forEach(([x, y, w, h, fill]) =>
      s.box({ parent: g, x, y, w, h, radius: 0, stroke: 2, fill }),
    );
    s.text('2', { parent: g, x: x0 + k, y: y0 - 34, size: 36, color: 'muted' });
    s.text('0.4', { parent: g, x: x0 + 2.2 * k, y: y0 - 34, size: 36, color: 'muted' });
    s.text('1', { parent: g, x: x0 - 34, y: y0 + k / 2, size: 36, color: 'muted' });
    s.text('0.3', { parent: g, x: x0 - 50, y: y0 + 1.15 * k, size: 36, color: 'muted' });
    g.show(agrees, 0.4);
    cells.forEach(([x, y, , , , label, t]) =>
      s.math(label, { x, y, size: label === '2' ? 56 : 36 }).show(t),
    );
    const sum = s.math(['2', '+ 0.4', '+ 0.6', '+ 0.12', '= 3.12'], {
      x: 1310,
      y: 690,
      size: 52,
      gap: 0.2,
    });
    sum.part(0).show(agrees + 1);
    sum.part(1).show(s.said('plus zero point four'));
    sum.part(2).show(s.said('plus zero point six'));
    sum.part(3).show(s.said('plus zero point one two'));
    sum.part(4).show(s.said('makes three point one two'));
  },

  // Scene 4: Estimate first
  (s) => {
    const top = s.math(['2.4 \\times 1.3', '\\approx 2 \\times 1', '= 2'], {
      x: 960,
      y: 150,
      size: 72,
    });
    top.part(0).show(0);
    top.part(1).show(s.said('Round each number'));
    top.part(2).show(s.said('Two times one is two'));
    const cards = s.group();
    const xs = [600, 960, 1320];
    const boxes = ['0.312', '31.2', '3.12'].map((v, i) =>
      s.box({
        parent: cards,
        x: xs[i],
        y: 380,
        w: 280,
        h: 140,
        radius: 20,
        color: 'line',
        stroke: 2,
        textColor: 'ink',
        label: v,
        size: 64,
      }),
    );
    cards.show(s.said('So which answer fits'), 0.3);
    const small = s.said('is too small');
    const big = s.said('is far too big');
    s.cross({ cx: xs[0], cy: 500, w: 40, h: 40 }, small, { parent: cards, r: 18, width: 4 });
    s.cross({ cx: xs[1], cy: 500, w: 40, h: 40 }, big, { parent: cards, r: 18, width: 4 });
    const right = s.said('so it is right');
    s.ringAround(boxes[2], { parent: cards, color: 'success', pad: 14 }).draw(right, 0.6);
    const back = s.said('Back to the mangoes');
    cards.hide(back - 0.3, 0.4);
    s.math('2.5 \\times 8.4', { x: 960, y: 560, size: 64 }).show(back);
    s.math('\\approx 2.5 \\times 8 = 20', { x: 960, y: 650, size: 52, color: 'muted' }).show(
      s.said('is about twenty'),
    );
    s.math('25 \\times 84 = 2100', { x: 960, y: 740, size: 52 }).show(
      s.said('Twenty-five times eighty-four'),
    );
    s.text('21 pounds', { x: 960, y: 850, font: 'jost', size: 64, color: 'success' }).show(
      s.said('give twenty-one pounds'),
    );
  },

  // Scene 5: Smaller or bigger
  (s) => {
    s.text('Smaller or bigger?', { x: 960, y: 110, font: 'jost', size: 64 }).show(0);
    s.line(1200, 220, 1200, 800, { color: 'brass', width: 3, dash: '12 12' }).show(0);
    s.text('6', { x: 1240, y: 220, size: 36, color: 'brassDeep' }).show(0);
    const bar = (y, end, fill, t, label) => {
      s.rect(560, y - 40, end - 560, 80, { radius: 12, fill, width: 3 }).wipe(t, 0.6);
      s.math(label, { x: 560, y: y - 80, anchor: 'left', size: 48 }).show(t + 0.3);
    };
    bar(340, 1200, 'surface', s.said('Six times one is six'), '6 \\times 1 = 6');
    bar(540, 1520, 'tile', s.said('Six times one point five'), '6 \\times 1.5 = 9');
    bar(740, 880, 'successSoft', s.said('which is three'), '6 \\times 0.5 = 3');
    const rule = s.said('Multiplying by a number between zero and one');
    const r = s
      .text('between 0 and 1: the answer is smaller', { x: 960, y: 900, size: 40 })
      .show(rule);
    s.boxAround(r, { color: 'line', pad: 20, radius: 20 }).show(rule);
  },

  // Scene 6: Related products
  (s) => {
    const fact = s
      .math('23 \\times 47 = 1081', { x: 960, y: 200, size: 80 })
      .show(s.said('Suppose you know'));
    s.boxAround(fact, { color: 'brass', pad: 24, radius: 20 }).show(s.said('Suppose you know'));
    const a = s.math(['2.3 \\times 4.7', '= 10.81'], { x: 960, y: 400, size: 64 });
    a.part(0).show(s.said('Then two point three'));
    s.text('1 + 1 = 2 places', { x: 960, y: 480, size: 36, color: 'skyDeep' }).show(
      s.said('two decimal places in total'),
    );
    a.part(1).show(s.said('So it is ten point eight one'));
    const b = s.math(['230', '\\times', '0.47', '= 108.1'], {
      x: 960,
      y: 660,
      size: 64,
      gap: 0.25,
    });
    b.part(0).show(s.said('What about two hundred and thirty'));
    b.part(1).show(s.said('What about two hundred and thirty'));
    b.part(2).show(s.said('zero point four seven'));
    const bb0 = s.bounds(b.part(0));
    const bb2 = s.bounds(b.part(2));
    s.text('× 10', { x: bb0.cx, y: 580, size: 36, color: 'skyDeep' }).show(
      s.said('is ten times bigger'),
    );
    s.text('÷ 100', { x: bb2.cx, y: 580, size: 36, color: 'skyDeep' }).show(
      s.said('one hundred times smaller'),
    );
    s.text('answer ÷ 10', { x: 960, y: 760, size: 36, color: 'skyDeep' }).show(
      s.said('ten times smaller than the fact'),
    );
    b.part(3).show(s.said('It is one hundred and eight point one'));
  },

  // Scene 7: Harder numbers and a common mistake
  (s) => {
    const all = s.group();
    s.math('4.07 \\times 0.38', { parent: all, x: 960, y: 160, size: 80 }).show(0);
    s.math('\\approx 4 \\times 0.4 = 1.6', {
      parent: all,
      x: 960,
      y: 280,
      size: 56,
      color: 'muted',
    }).show(s.said('Four times zero point four'));
    s.math('407 \\times 38 = 15\\,466', { parent: all, x: 960, y: 400, size: 64 }).show(
      s.said('Four hundred and seven times'),
    );
    s.text('2 + 2 = 4 places', { parent: all, x: 960, y: 500, size: 40, color: 'skyDeep' }).show(
      s.said('four decimal places'),
    );
    s.math('= 1.5466', { parent: all, x: 960, y: 620, size: 80, color: 'success' }).show(
      s.said('So the answer is one point five'),
    );
    const watch = s.said('Now watch out for zeros');
    all.hide(watch - 0.3, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 330, w: 900, h: 240, radius: 20, color: 'line', stroke: 2 });
    s.text("Tarek's working", {
      parent: card,
      x: 560,
      y: 250,
      anchor: 'left',
      size: 30,
      color: 'muted',
    });
    const w = s.math('0.5 \\times 0.6 = 0.03', { parent: card, x: 960, y: 350, size: 72 });
    card.show(s.said('Tarek says'), 0.3);
    const wb = s.bounds(w);
    s.cross({ cx: wb.x2 + 60, cy: wb.cy, w: 36, h: 36 }, s.said('is zero point zero three'), {
      r: 18,
      width: 4,
    });
    s.math('5 \\times 6 = 30', { x: 960, y: 570, size: 64 }).show(s.said('Five times six'));
    const fix = s.math(['0.30', '= 0.3'], { x: 960, y: 700, size: 72, colors: [null, 'success'] });
    fix.part(0).show(s.said('Place the point first'));
    fix.part(1).show(s.said('is zero point three'));
  },

  // Scene 8: Recap and your turn
  (s) => {
    s.text('Recap', { x: 960, y: 110, font: 'jost', size: 64 }).show(0);
    const list = s.group();
    const rows = [
      ['Leave out the points and multiply', 'Leave out the points'],
      ['Count the decimal places in both numbers', 'Count the decimal places'],
      ['Place the point, then drop end zeros', 'Place the point'],
      ['Estimate first to check', 'Estimate first'],
      ['Between 0 and 1 makes it smaller', 'between zero and one makes'],
      ['One known product gives related ones', 'one known product'],
    ];
    rows.forEach(([t, words], i) => {
      const y = 230 + i * 92;
      const at = s.said(words);
      s.text(t, { parent: list, x: 560, y, anchor: 'left', size: 40 }).show(at);
      s.line(560, y + 44, 1360, y + 44, {
        parent: list,
        color: 'line',
        width: 2,
        layer: 'under',
      }).draw(at, 0.5);
    });
    const turn = s.said('Now your turn');
    list.hide(turn - 0.3, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 540, w: 1000, h: 220, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: $1.5 \\times 0.06$', {
      parent: card,
      x: 960,
      y: 540,
      font: 'jost',
      size: 64,
    });
    card.show(turn, 0.3);
    const pause = s.group();
    s.line(952, 254, 952, 286, { parent: pause, color: 'muted', width: 5 });
    s.line(968, 254, 968, 286, { parent: pause, color: 'muted', width: 5 });
    const pauseAt = s.said('Pause the video');
    pause.show(pauseAt, 0.3);
    s.compassArc(960, 270, 34, pauseAt, 0.6);
  },
]);
