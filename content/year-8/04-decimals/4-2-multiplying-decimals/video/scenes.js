/* Scenes for "Multiplying decimals" (Year 8, lesson 4.2). One function per scene of script.md;
 * a step that goes with words takes its time from them (s.said), so it appears when the voice
 * says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */

const heading = (s, t, o = {}) =>
  s.text(t, { x: 960, y: 110, font: 'jost', size: 64, ...o }).show(0);

const card = (s, parent, x, y, w, h, color = 'line', stroke = 2) =>
  s.box({ parent, x, y, w, h, radius: 20, color, stroke, fill: 'surface' });

lessonVideo([
  // Scene 1: Hook
  (s) => {
    heading(s, 'Multiplying decimals');
    const price = s.group();
    card(s, price, 960, 330, 620, 130);
    s.text('Boots: 450 pounds', { parent: price, x: 960, y: 330, font: 'jost', size: 56 });
    price.show(s.said('football boots'), 0.3);
    const sign = s.group();
    card(s, sign, 960, 540, 760, 150, 'brass', 3);
    s.math('\\text{Sale: pay } 0.8 \\times \\text{ the price}', {
      parent: sign,
      x: 960,
      y: 540,
      size: 52,
    });
    sign.show(s.said('the shop has a sign'), 0.3);
    s.text('Ziad: multiplying makes it bigger!', {
      x: 960,
      y: 720,
      size: 40,
      color: 'danger',
    }).show(s.said('Multiplying always makes things bigger'));
    sign.pulse(s.said("It's a trap!"), 1.06);
    s.text('?', { x: 1460, y: 540, font: 'jost', size: 120, color: 'brassDeep' }).show(
      s.said('Who is right?'),
      0.4,
    );
  },

  // Scene 2: Tenths times tenths
  (s) => {
    const L = 420;
    const T = 250;
    const S = 500;
    s.text('Place value', { x: 1300, y: 150, font: 'jost', size: 56 }).show(0);
    const lines = [
      [['4 \\times 3 =', '12'], 'Four times three', 'is twelve'],
      [['0.4 \\times 3 =', '1.2'], 'Zero point four times three', 'is one point two'],
      [
        ['0.4 \\times 0.3 =', '0.12'],
        'Zero point four times zero point three',
        'is zero point one two',
      ],
    ];
    lines.forEach(([parts, a, b], i) => {
      const m = s.math(parts, {
        x: 1020,
        y: 300 + i * 120,
        anchor: 'left',
        size: 60,
        colors: [null, i === 2 ? 'success' : null],
      });
      m.part(0).show(s.said(a));
      m.part(1).show(s.said(b));
    });
    s.text('÷ 10', { x: 1600, y: 420, size: 36, color: 'skyDeep' }).show(
      s.said('ten times smaller too'),
    );
    s.text('÷ 10', { x: 1640, y: 540, size: 36, color: 'skyDeep' }).show(
      s.said('Now make the three'),
    );
    const look = s.said('Look at the square');
    s.rect(L, T + S - 150, 200, 150, { fill: 'tile', stroke: null, layer: 'under' }).show(
      s.said('Four tenths by three tenths'),
      0.4,
    );
    s.rect(L, T, S, S, { width: 3 }).show(look);
    const cut = s.said('Each side is cut into tenths');
    for (let i = 1; i < 10; i += 1) {
      s.line(L + i * 50, T, L + i * 50, T + S, { color: 'line', width: 2 }).draw(
        cut + i * 0.06,
        0.4,
      );
      s.line(L, T + i * 50, L + S, T + i * 50, { color: 'line', width: 2 }).draw(
        cut + i * 0.06,
        0.4,
      );
    }
    s.text('1', { x: L + S / 2, y: T - 36, size: 32, color: 'muted' }).show(look);
    const shade = s.said('Four tenths by three tenths');
    s.rect(L, T + S - 150, 200, 150, { color: 'skyDeep', width: 4 }).draw(shade, 0.6);
    s.text('0.4', { x: L + 100, y: T + S + 40, size: 36, color: 'skyDeep' }).show(shade);
    s.text('0.3', { x: L - 50, y: T + S - 75, size: 36, color: 'skyDeep' }).show(shade);
    s.text('12 hundredths = 0.12', { x: 1300, y: 690, size: 40 }).show(
      s.said('covers twelve small squares'),
    );
    s.text('tenths × tenths = hundredths', { x: 1300, y: 780, size: 40, color: 'skyDeep' }).show(
      s.said('Tenths times tenths make hundredths'),
    );
  },

  // Scene 3: The method
  (s) => {
    heading(s, 'The method');
    const steps = [
      ['1. Leave out the points and multiply', 'Leave out the decimal points'],
      ['2. Count the digits after the points in the question', 'Then count the digits'],
      ['3. Give the answer the same number', 'The answer gets the same number'],
    ];
    steps.forEach(([t, words], i) =>
      s.text(t, { x: 560, y: 230 + i * 90, anchor: 'left', size: 38 }).show(s.said(words)),
    );
    s.math('3.\\skyDeep{5} \\times 0.\\skyDeep{02}', { x: 960, y: 560, size: 72 }).show(
      s.said('Try three point five'),
    );
    const w = s.math(['35 \\times 2 =', '70'], { x: 760, y: 680, size: 56 });
    w.part(0).show(s.said('Thirty-five times two'));
    w.part(1).show(s.said('is seventy'));
    s.text('1 + 2 = 3 digits', { x: 1220, y: 680, size: 40, color: 'skyDeep' }).show(
      s.said('three digits after its points'),
    );
    const a = s.math(['0.070', '= 0.07'], { x: 960, y: 800, size: 64, colors: [null, 'success'] });
    a.part(0).show(s.said('Zero point zero seven zero'));
    a.part(1).show(s.said('The answer is zero point zero seven'));
  },

  // Scene 4: Negative numbers
  (s) => {
    heading(s, 'Negative numbers');
    const phone = s.group();
    s.box({
      parent: phone,
      x: 600,
      y: 470,
      w: 340,
      h: 520,
      radius: 40,
      stroke: 3,
      fill: 'surface',
    });
    s.text('Quiz game', { parent: phone, x: 600, y: 270, size: 34, color: 'muted' });
    phone.show(s.said('quiz game'), 0.3);
    const wrong = s.said('She gets six wrong');
    for (let i = 0; i < 6; i += 1) {
      const y = 340 + i * 62;
      s.cross({ cx: 520, cy: y, w: 30, h: 30 }, wrong + i * 0.15, { r: 14, width: 4 });
      s.math('-0.25', { x: 660, y, size: 36, color: 'danger' }).show(wrong + i * 0.15);
    }
    const a = s.math(['6 \\times 25 =', '150'], { x: 1280, y: 300, size: 52 });
    a.part(0).show(s.said('Six times twenty-five'));
    a.part(1).show(s.said('is one hundred and fifty'));
    s.math('\\to 1.50', { x: 1280, y: 380, size: 52, color: 'skyDeep' }).show(
      s.said('give one point five zero'),
    );
    s.text('positive × negative = negative', { x: 1280, y: 460, size: 36, color: 'skyDeep' }).show(
      s.said('A positive times a negative is negative'),
    );
    const r = s.math(['6 \\times (-0.25) =', '-1.5'], {
      x: 1280,
      y: 550,
      size: 56,
      colors: [null, 'success'],
    });
    r.part(0).show(s.said('So her score is'));
    r.part(1).show(s.said('is negative one point five'));
    s.text('negative × negative = positive', { x: 1280, y: 670, size: 36, color: 'skyDeep' }).show(
      s.said('a negative times a negative is positive'),
    );
    const n = s.math(['(-0.3) \\times (-4) =', '1.2'], {
      x: 1280,
      y: 760,
      size: 56,
      colors: [null, 'success'],
    });
    n.part(0).show(s.said('Negative zero point three times'));
    n.part(1).show(s.said('is one point two'));
  },

  // Scene 5: Written method and estimate
  (s) => {
    s.math('2.4 \\text{ kg} \\times 18.5 \\text{ pounds per kg}', {
      x: 960,
      y: 110,
      size: 56,
    }).show(0);
    const est = s.math(['\\approx 2 \\times 20', '= 40'], {
      x: 960,
      y: 220,
      size: 52,
      color: 'muted',
    });
    est.part(0).show(s.said('Round each number'));
    est.part(1).show(s.said('is forty pounds'));
    // Column multiplication, digits right-aligned at x = 820.
    const R = 820;
    const row = (t, y, at, o = {}) =>
      s.math(t, { x: R, y, anchor: 'right', size: 56, ...o }).show(at);
    const start = s.said('Now one hundred and eighty-five');
    row('185', 340, start);
    row('\\times \\;\\; 24', 420, start);
    s.line(600, 465, 830, 465, { width: 3 }).draw(start + 0.3, 0.4);
    row('740', 510, s.said('Four lots give'));
    row('3700', 590, s.said('Twenty lots give'));
    s.line(600, 635, 830, 635, { width: 3 }).draw(s.said('Total: four thousand'), 0.4);
    row('4440', 680, s.said('Total: four thousand'));
    const wrong = s.text('444 pounds?', {
      x: 1300,
      y: 420,
      font: 'jost',
      size: 56,
      color: 'danger',
    });
    wrong.show(s.said('Ziad puts the point'));
    const wb = s.bounds(wrong);
    s.line(wb.x - 10, wb.cy, wb.x2 + 10, wb.cy, {
      color: 'danger',
      width: 5,
      allow: 'a strike-through on the wrong answer',
    }).draw(s.said('The estimate says about forty'), 0.4);
    s.text('estimate: about 40', { x: 1300, y: 530, size: 36, color: 'muted' }).show(
      s.said('The estimate says about forty'),
    );
    const ans = s.math(['44.40', '= 44.4 \\text{ pounds}'], {
      x: 1300,
      y: 660,
      size: 56,
      colors: [null, 'success'],
    });
    ans.part(0).show(s.said('so forty-four point four zero'));
    ans.part(1).show(s.said('He pays forty-four point four pounds'));
  },

  // Scene 6: Related products
  (s) => {
    const fact = s.math('185 \\times 24 = 4440', { x: 960, y: 170, size: 72 }).show(0);
    s.boxAround(fact, { color: 'brass', pad: 24, radius: 20 }).show(0);
    const spoke = (x, y, t) =>
      s.line(960, 230, x, y - 70, { color: 'line', width: 2, layer: 'under' }).draw(t, 0.4);
    const one = s.said('So one point eight five');
    spoke(620, 450, one);
    const a = s.math(['1.85 \\times 2.4', '= 4.44'], { x: 620, y: 450, size: 52 });
    a.part(0).show(one);
    s.text('2 + 1 = 3 digits', { x: 620, y: 530, size: 34, color: 'skyDeep' }).show(
      s.said('has three digits after the points'),
    );
    a.part(1).show(s.said('It is four point four four'));
    const two = s.said('Eighteen point five times');
    spoke(1300, 450, two);
    const b = s.math(['18.5 \\times 0.24', '= 4.44'], { x: 1300, y: 450, size: 52 });
    b.part(0).show(two);
    s.text('1 + 2 = 3 digits', { x: 1300, y: 530, size: 34, color: 'skyDeep' }).show(
      s.said('has three as well'),
    );
    b.part(1).show(s.said('Same answer!'));
    s.ringAround(a, { color: 'success', pad: 28 }).draw(s.said('Same answer!'), 0.5);
    s.ringAround(b, { color: 'success', pad: 28 }).draw(s.said('Same answer!'), 0.5);
    const three = s.said('Now one point eight five');
    spoke(960, 700, three);
    const c = s.math(['1.85 \\times 0.024', '= 0.0444'], { x: 960, y: 700, size: 52 });
    c.part(0).show(three);
    s.text('2 + 3 = 5 digits', { x: 960, y: 780, size: 34, color: 'skyDeep' }).show(
      s.said('Five digits after the points'),
    );
    c.part(1).show(s.said('Zero point zero four four four'));
    s.text('Same digits, the point moves', { x: 960, y: 880, size: 40, color: 'brassDeep' }).show(
      s.said('Only the point moves'),
    );
  },

  // Scene 7: Bigger or smaller?
  (s) => {
    heading(s, 'Bigger or smaller?');
    // Bars to scale: 2 px per pound, from x = 210. 450 ends at x = 1110.
    const X0 = 210;
    const k = 2;
    s.line(X0 + 450 * k, 200, X0 + 450 * k, 700, { color: 'brass', width: 3, dash: '12 12' }).show(
      0,
    );
    s.text('450', { x: X0 + 450 * k, y: 180, size: 32, color: 'brassDeep' }).show(0);
    const bar = (y, v, fill, at, label) => {
      s.rect(X0, y - 35, v * k, 70, { radius: 12, fill, width: 3 }).wipe(at, 0.6);
      s.math(label, { x: 1340, y, anchor: 'left', size: 44 }).show(at + 0.3);
    };
    bar(300, 540, 'surface', s.said('Times one point two'), '450 \\times 1.2 = 540');
    bar(450, 450, 'tile', s.said('Times one gives'), '450 \\times 1 = 450');
    bar(600, 360, 'successSoft', s.said('Times zero point eight'), '450 \\times 0.8 = 360');
    const ruleAt = s.said('Multiplying a positive number by');
    const rule = s.group();
    const r = s.text('Positive number × (between 0 and 1): smaller', {
      parent: rule,
      x: 960,
      y: 760,
      size: 40,
    });
    s.boxAround(r, { parent: rule, color: 'line', pad: 20, radius: 20 });
    rule.show(ruleAt);
    const pays = s.said('So Ziad pays');
    rule.hide(pays - 0.3, 0.3);
    s.text('Ziad pays 360 pounds and saves 90', {
      x: 960,
      y: 760,
      font: 'jost',
      size: 48,
      color: 'success',
    }).show(pays);
    s.math('(-6) \\times 0.5 = -3, \\text{ bigger than } {-6}', { x: 960, y: 860, size: 44 }).show(
      s.said('Negative six times zero point five'),
    );
  },

  // Scene 8: Recap and your turn
  (s) => {
    heading(s, 'Recap');
    const list = s.group();
    const rows = [
      ['Leave out the points and multiply', 'Leave out the points'],
      ['Count the digits after the points', 'Count the digits after'],
      ['Give the answer the same number', 'Give the answer'],
      ['Check with an estimate', 'Check with an estimate'],
    ];
    rows.forEach(([t, words], i) => {
      const y = 240 + i * 100;
      const at = s.said(words);
      s.text(t, { parent: list, x: 560, y, anchor: 'left', size: 42 }).show(at);
      s.line(560, y + 46, 1360, y + 46, {
        parent: list,
        color: 'line',
        width: 2,
        layer: 'under',
      }).draw(at, 0.5);
    });
    const turn = s.said('Now your turn');
    list.hide(turn - 0.3, 0.4);
    const c = s.group();
    card(s, c, 960, 340, 1100, 220, 'brass', 3);
    s.math('\\text{Your turn: } 0.06 \\times 4.5', { parent: c, x: 960, y: 305, size: 60 });
    s.text('Bigger or smaller than 4.5?', { parent: c, x: 960, y: 395, size: 38, color: 'muted' });
    c.show(turn, 0.3);
    const pauseAt = s.said('Pause the video');
    s.compassArc(960, 190, 30, pauseAt, 0.6);
    const w = s.math(['6 \\times 45 =', '270'], { x: 960, y: 560, size: 56 });
    w.part(0).show(s.said('Six times forty-five'));
    w.part(1).show(s.said('is two hundred and seventy'));
    s.math('= 0.27', { x: 960, y: 660, size: 64, color: 'success' }).show(
      s.said('give zero point two seven'),
    );
    s.text('smaller than 4.5', { x: 960, y: 760, size: 44, color: 'success' }).show(
      s.said('It is smaller'),
    );
    s.text('Estimate first!', { x: 960, y: 860, font: 'jost', size: 48, color: 'brassDeep' }).show(
      s.said('Estimate first!'),
    );
  },
]);
