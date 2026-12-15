/* Scenes for "Functions" (Year 8, lesson 11.1). One function per scene of script.md; a step that
 * goes with words takes its time from them (s.said), so it appears when the voice says them.
 * The booking fee is brassDeep and the hourly charge skyDeep in every scene. Rendered by
 * tooling/lesson-video. */
/* global lessonVideo */

// A booking-fee block (60) or an hour block (120).
const fee = (s, x, y, o = {}) =>
  s.block('60', x, y, { w: 120, h: 84, color: 'brassDeep', size: 40, ...o });
const hour = (s, x, y, o = {}) =>
  s.block('120', x, y, { w: 120, h: 84, color: 'skyDeep', size: 40, ...o });

// A strike-through line over an item, drawn from cue t.
const strike = (s, item, t) => {
  const b = s.bounds(item);
  return s
    .line(b.cx - b.w / 2 - 8, b.cy, b.cx + b.w / 2 + 8, b.cy, {
      color: 'danger',
      width: 5,
      allow: 'a strike-through over what it marks wrong',
    })
    .draw(t, 0.4);
};

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Functions', { x: 960, y: 130, font: 'jost', size: 56 }).show(0, 0.4);
    const pitch = s.group();
    s.rect(600, 230, 720, 300, { parent: pitch, width: 3, radius: 12, fill: 'surface' });
    s.line(960, 230, 960, 530, { parent: pitch, width: 2 });
    s.circle(960, 380, 60, { parent: pitch, width: 2 });
    pitch.show(0, 0.4);
    s.text('Booking fee: 60 pounds', { x: 960, y: 610, size: 40, color: 'brassDeep' }).show(
      s.said('a booking fee of sixty pounds'),
    );
    s.text('+ 120 pounds an hour', { x: 960, y: 680, size: 40, color: 'skyDeep' }).show(
      s.said('one hundred and twenty pounds for every hour'),
    );
    s.block('420 pounds', 1590, 380, { w: 280, h: 130, size: 44, math: false }).pop(
      s.said('four hundred and twenty pounds in a jar'),
    );
    s.text('in the jar', { x: 1590, y: 490, size: 30, color: 'muted' }).show(
      s.said('four hundred and twenty pounds in a jar'),
    );
    s.text('Fares: 2 hours', { x: 330, y: 380, size: 36, color: 'muted' }).show(
      s.said('only pays for two hours'),
    );
    s.text('?', { x: 960, y: 760, font: 'jost', size: 80, color: 'brassDeep' }).pop(
      s.said('you will know exactly'),
    );
  },

  // Scene 2: Writing a function
  (s) => {
    s.text('Write a function', { x: 960, y: 140, font: 'jost', size: 52 }).show(0, 0.4);
    const one = s.said('One hour costs');
    s.text('1 hour', { x: 300, y: 300, size: 36, anchor: 'left' }).show(one);
    hour(s, 760, 300).pop(one);
    fee(s, 620, 300).pop(s.said('plus sixty'));
    s.math('= 180', { x: 860, y: 300, size: 48, anchor: 'left' }).show(
      s.said('which makes one hundred and eighty pounds'),
    );
    const two = s.said('Two hours cost');
    s.text('2 hours', { x: 300, y: 430, size: 36, anchor: 'left' }).show(two);
    hour(s, 760, 430).pop(two + 0.4);
    hour(s, 900, 430).pop(two + 0.8);
    const fee2 = fee(s, 620, 430).pop(s.said('plus sixty', 2));
    s.math('= 300', { x: 1000, y: 430, size: 48, anchor: 'left' }).show(
      s.said('which makes three hundred pounds'),
    );
    s.text('paid once', { x: 620, y: 510, size: 28, color: 'brassDeep' }).show(
      s.said('paid only once'),
    );
    fee2.pulse(s.said('paid only once'));
    s.text('$h$ = number of hours,  $c$ = cost in pounds', {
      x: 960,
      y: 580,
      size: 36,
      color: 'muted',
    }).show(s.said('Let h be the number of hours'));
    s.math(['c =', '120', 'h +', '60'], {
      x: 960,
      y: 670,
      size: 80,
      gap: 0.12,
      colors: [null, 'skyDeep', null, 'brassDeep'],
    }).show(s.said('Then c equals'));
    s.text('120: the charge for each hour', { x: 660, y: 755, size: 30, color: 'skyDeep' }).show(
      s.said('is the charge for each hour'),
    );
    s.text('60: the fixed booking fee', { x: 1260, y: 755, size: 30, color: 'brassDeep' }).show(
      s.said('the sixty is the fixed booking fee'),
    );
  },

  // Scene 3: Using the function, and Fares doubles
  (s) => {
    s.math('c = 120h + 60', { x: 960, y: 140, size: 56 }).show(0, 0.4);
    s.text('Fares', { x: 600, y: 240, font: 'jost', size: 40, color: 'muted' }).show(0, 0.4);
    s.text('Shahd', { x: 1320, y: 240, font: 'jost', size: 40, color: 'muted' }).show(0, 0.4);
    const says = s.said('so he says two hours cost');
    s.math(['2 \\times 180', '= 360'], { x: 600, y: 320, size: 48 }).show(says);
    fee(s, 400, 440).pop(says);
    hour(s, 530, 440).pop(says);
    const fee2 = fee(s, 670, 440).pop(says + 0.4);
    hour(s, 800, 440).pop(says + 0.4);
    const twice = s.said('pays the booking fee twice');
    fee2.color(twice, 'danger');
    s.cross(fee2, twice + 0.3);
    const right = s.said('The function gives three hundred');
    s.math(['c = 120 \\times 2 + 60', '= 300'], {
      x: 1320,
      y: 320,
      size: 48,
      colors: [null, 'success'],
    }).show(right);
    fee(s, 1190, 440).pop(right);
    hour(s, 1320, 440).pop(right);
    hour(s, 1450, 440).pop(right);
    s.text('With a fixed charge, doubling the hours does not double the cost.', {
      x: 960,
      y: 560,
      size: 36,
    }).show(s.said('doubling the hours does not double the cost'));
    const half = s.math(['c = 120 \\times 1.5', '+ 60', '= 180 + 60', '= 240'], {
      x: 960,
      y: 690,
      size: 52,
    });
    half.part(0).show(s.said('For one and a half hours'));
    half.part(1).show(s.said('one hundred and twenty times one and a half'));
    half.part(2).show(s.said('is one hundred and eighty'));
    half.part(3).show(s.said('the cost is two hundred and forty pounds'));
  },

  // Scene 4: A function that goes down
  (s) => {
    s.text('A function that goes down', { x: 960, y: 140, font: 'jost', size: 52 }).show(0, 0.4);
    const bat = s.group();
    s.rect(330, 300, 220, 400, { parent: bat, width: 4, radius: 20 });
    s.rect(400, 274, 80, 26, { parent: bat, width: 4, radius: 6 });
    bat.show(0, 0.4);
    // Fill levels: inner height 380 for 100 percent, from the bottom at y = 690.
    const level = (pct) =>
      s.rect(340, 690 - 3.8 * pct, 200, 3.8 * pct, {
        fill: 'successSoft',
        stroke: null,
        layer: 'under',
      });
    const start = s.said('his battery starts at');
    const l84 = level(84).show(start);
    const p84 = s.text('84%', { x: 440, y: 500, font: 'jost', size: 44 }).show(start);
    s.math('b = 84 - 12t', { x: 1180, y: 260, size: 64 }).show(
      s.said('b equals eighty-four minus twelve t'),
    );
    const head = s.group();
    s.text('$t$ (hours)', { parent: head, x: 1000, y: 360, size: 36, color: 'muted' });
    s.text('$b$ (percent)', { parent: head, x: 1300, y: 360, size: 36, color: 'muted' });
    s.line(860, 395, 1460, 395, { parent: head, width: 2 });
    head.show(s.said('After t hours'));
    const row = (t, b, y, words, bWords, color) => {
      s.text(String(t), { x: 1000, y, size: 40 }).show(s.said(words));
      const at = s.said(bWords);
      s.text(b, { x: 1300, y, size: 40, color }).show(at);
      return at;
    };
    const two = row(2, '60', 440, 'After two hours', 'which is sixty percent', 'ink');
    const l60 = level(60).show(s.said('which is sixty percent'));
    l84.hide(s.said('which is sixty percent'));
    const p60 = s
      .text('60%', { x: 440, y: 500, font: 'jost', size: 44 })
      .show(s.said('which is sixty percent'));
    p84.hide(two);
    const seven = row(7, '0', 520, 'After seven hours', 'down to zero', 'ink');
    l60.hide(seven);
    p60.hide(seven);
    s.text('0%', { x: 440, y: 500, font: 'jost', size: 44, color: 'danger' }).show(seven);
    row(9, '−24', 600, 'Fares tries nine hours', 'negative twenty-four percent', 'danger');
    s.text('owes him battery?', { x: 1300, y: 660, size: 30, color: 'danger' }).show(
      s.said('his phone owes him battery'),
    );
    s.text('Makes sense: $t$ from 0 to 7', { x: 1160, y: 740, size: 40, color: 'success' }).show(
      s.said('t only makes sense'),
    );
  },

  // Scene 5: Two unknowns
  (s) => {
    s.text('Two unknowns', { x: 960, y: 140, font: 'jost', size: 52 }).show(0, 0.4);
    s.block('water: 5 pounds', 640, 260, { w: 340, h: 84, size: 36, math: false }).pop(
      s.said('Water costs five pounds a bottle'),
    );
    s.block('juice: 15 pounds', 1280, 260, { w: 340, h: 84, size: 36, math: false }).pop(
      s.said('juice costs fifteen pounds'),
    );
    const fn = s.said('With w waters and j juices');
    s.text('$w$ waters, $j$ juices', { x: 960, y: 360, size: 36, color: 'muted' }).show(fn);
    s.math('5w + 15j = 60', { x: 960, y: 450, size: 80 }).show(
      s.said('five w plus fifteen j equals sixty'),
    );
    const pair = s.math(['w = 3,\\; j = 3\\colon', '15 + 45 = 60'], { x: 780, y: 570, size: 48 });
    pair.part(0).show(s.said('three waters and three juices'));
    pair.part(1).show(s.said('Fifteen plus forty-five makes sixty'));
    s.text('works', { x: 1240, y: 570, size: 40, color: 'success', anchor: 'left' }).show(
      s.said('so that pair works'),
    );
    const five = s.math(['w = 5\\colon', '15j = 35'], { x: 780, y: 680, size: 48 });
    five.part(0).show(s.said('with five waters'));
    five.part(1).show(s.said('the juices would cost thirty-five pounds'));
    const no = s.said('That is not a multiple of fifteen');
    strike(s, five.part(1), no);
    s.text('$w$ cannot be 5', { x: 1240, y: 680, size: 40, color: 'danger', anchor: 'left' }).show(
      s.said('so w cannot be five'),
    );
  },

  // Scene 6: Working backwards
  (s) => {
    s.text('Work backwards', { x: 960, y: 140, font: 'jost', size: 52 }).show(0, 0.4);
    s.block('420 pounds', 1590, 320, { w: 280, h: 130, size: 44, math: false }).pop(0, 0.4);
    s.math('120h + 60 = 420', { x: 760, y: 290, size: 60 }).show(
      s.said('One hundred and twenty h, plus sixty, equals four hundred and twenty'),
    );
    s.text('take 60 from both sides', { x: 760, y: 360, size: 30, color: 'muted' }).show(
      s.said('Take away the booking fee'),
    );
    s.math('120h = 360', { x: 760, y: 430, size: 60 }).show(
      s.said('one hundred and twenty h equals three hundred and sixty'),
    );
    s.text('divide both sides by 120', { x: 760, y: 500, size: 30, color: 'muted' }).show(
      s.said('Divide by one hundred and twenty'),
    );
    const h = s.math('h = 3', { x: 760, y: 570, size: 64, color: 'success' });
    const at = s.said('h equals three');
    h.show(at);
    s.boxAround(h).draw(at + 0.3, 0.5);
    s.math('120 \\times 3 + 60 = 420', { x: 760, y: 690, size: 48, color: 'muted' }).show(
      s.said('Check'),
    );
    const win = s.said('So they get three whole hours');
    s.text('3 hours', { x: 1590, y: 450, size: 44, color: 'success', font: 'jost' }).show(win);
    const f = s.text('Fares: 2 hours', { x: 1590, y: 530, size: 32, color: 'muted' }).show(win);
    strike(s, f, s.said('Fares is happy to be wrong'));
  },

  // Scene 7: Your turn
  (s) => {
    s.text('Your turn', { x: 960, y: 140, font: 'jost', size: 52 }).show(0, 0.4);
    s.text('Bus: 900 pounds', { x: 700, y: 250, size: 40, color: 'brassDeep' }).show(
      s.said('nine hundred pounds for the bus'),
    );
    s.text('+ 50 pounds a student', { x: 1220, y: 250, size: 40, color: 'skyDeep' }).show(
      s.said('fifty pounds for each student'),
    );
    s.text('1. Write a function for the cost $c$ of $s$ students.', {
      x: 960,
      y: 340,
      size: 36,
    }).show(s.said('Write a function for the cost c'));
    s.text('2. How many students can go for 2400 pounds?', { x: 960, y: 410, size: 36 }).show(
      s.said('Then find how many students'),
    );
    s.text('Pause the video', { x: 960, y: 490, size: 40, color: 'brassDeep', font: 'jost' }).show(
      s.said('Pause the video'),
    );
    s.math('c = 50s + 900', { x: 960, y: 575, size: 56, color: 'success' }).show(
      s.said('The function is'),
    );
    const w = s.math(['50s = 2400 - 900', '= 1500'], { x: 960, y: 655, size: 48 });
    w.part(0).show(s.said('Take nine hundred from two thousand four hundred'));
    w.part(1).show(s.said('fifty s equals one thousand five hundred'));
    const ans = s.math('s = 30', { x: 960, y: 735, size: 52, color: 'success' });
    const at = s.said('thirty students can go');
    ans.show(at);
    s.boxAround(ans).draw(at + 0.3, 0.5);
  },

  // Scene 8: Summary
  (s) => {
    s.text('Summary', { x: 960, y: 140, font: 'jost', size: 52 }).show(0, 0.4);
    [
      [
        'A function shows how one quantity',
        'A function shows how one quantity depends on another.',
      ],
      ['Choose letters that fit', 'Choose letters that fit: $c$ for cost, $h$ for hours.'],
      ['A number times the letter', 'Number times the letter: the amount for each unit.'],
      ['a number added on', 'Number added on: a fixed charge, paid once.'],
      ['To work backwards', 'Work backwards: take away the fixed amount, then divide.'],
      ['Check which values make sense', 'Check which values make sense.'],
      ['two unknowns', 'Two unknowns: $5w + 15j = 60$.'],
    ].forEach(([words, t], i) =>
      s.text(t, { x: 330, y: 240 + i * 72, anchor: 'left', size: 36 }).show(s.said(words)),
    );
    s.compassArc(960, 760, 30, s.said('never double a fixed charge'), 0.8);
  },
]);
