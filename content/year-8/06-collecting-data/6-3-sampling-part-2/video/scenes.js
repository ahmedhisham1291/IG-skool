/* Scenes for "Sampling: part 2" (Year 8, lesson 6.3, bias). One function per scene of
 * script.md; a step that goes with words takes its time from them (s.said), so it appears when
 * the voice says them. Rendered by tooling/lesson-video. Bars are drawn to scale. */
/* global lessonVideo */

const card = (s, label, x, y, w, h, o = {}) =>
  s.box({ x, y, w, h, label, math: false, size: o.size || 34, radius: 20, ...o });
const title = (s, t) => s.text(t, { x: 960, y: 140, font: 'jost', size: 56 }).show(0);
const say = (s, t, x, y, at, o = {}) => s.text(t, { x, y, size: 32, ...o }).show(at);
const tick = (s, x, y, t) =>
  s
    .path(`M ${x - 14} ${y} L ${x - 4} ${y + 11} L ${x + 16} ${y - 13}`, {
      color: 'success',
      width: 4,
    })
    .draw(t, 0.3);
// A bar from x0 to x0 + w, centred on y.
const hbar = (s, x0, y, w, color, fill, at) =>
  s.box({ x: x0 + w / 2, y, w, h: 56, radius: 8, stroke: 2, color, fill }).wipe(at);
// An upright bar on a baseline y0, h px tall, centred on x.
const vbar = (s, x, y0, h, color, at) =>
  s.box({ x, y: y0 - h / 2, w: 110, h, radius: 6, stroke: 2, color, fill: 'surface' }).show(at);

lessonVideo([
  // Scene 1: Hook
  (s) => {
    title(s, 'Sampling: part 2');
    card(s, '9 out of 10 prefer our mango juice!', 760, 480, 620, 120, { color: 'brassDeep' }).show(
      0,
    );
    card(s, 'Crate: 24 bottles', 1360, 480, 380, 100).show(s.said('buys a whole crate'));
    say(s, 'Who did they ask?', 960, 700, s.said('Who did they ask'), {
      size: 48,
      font: 'jost',
      color: 'skyDeep',
    });
  },

  // Scene 2: A biased sample
  (s) => {
    title(s, 'A biased sample');
    card(s, 'Biased: the sample does not represent the population', 960, 270, 1200, 90, {
      color: 'skyDeep',
      size: 32,
    }).show(s.said('we say the sample is biased'));
    say(s, 'Results not reliable, and bigger does not fix it', 960, 370, s.said('not reliable'), {
      color: 'danger',
    });
    const c = card(s, 'Asked: 50 students in the library', 960, 520, 700, 90).show(
      s.said('asks fifty students in the library'),
    );
    say(s, 'Result: almost all want a reading club', 960, 620, s.said('choose a reading club'));
    s.ringAround(c, { color: 'danger', pad: 20 }).draw(s.said('more likely to love books'), 0.5);
    say(s, 'A fair sample needs a fair method', 960, 760, s.said('needs a fair method'), {
      color: 'success',
    });
  },

  // Scene 3: Place, time and who answers
  (s) => {
    title(s, 'Where, when and who answers');
    const at = s.said('one place, or at one time');
    card(s, 'One place', 700, 280, 380, 86, { color: 'danger' }).show(at);
    card(s, 'One time of day', 1220, 280, 420, 86, { color: 'danger' }).show(at + 0.3);
    say(s, 'Forms sent: 300', 700, 440, s.said('three hundred forms'), { size: 36 });
    say(s, 'Replies: 60', 1220, 440, s.said('gets sixty back'), { size: 36 });
    const m = s.math(['\\frac{60}{300} \\times 100', '= 20\\%'], { x: 960, y: 580, size: 56 });
    m.part(0).show(s.said('Sixty divided by three hundred'));
    m.part(1).show(s.said('is twenty percent'));
    say(s, 'Low response rate', 960, 700, s.said('low response rate'), { color: 'danger' });
    say(s, 'Replies may not represent everyone', 960, 780, s.said('strong views'), {
      color: 'muted',
    });
  },

  // Scene 4: Biased questions
  (s) => {
    title(s, 'Biased questions');
    [
      ['"Don\'t you agree the canteen food is too expensive?"', 'leading', 260, "Don't you agree"],
      ['"Are you lazy about homework?"', 'too personal', 400, 'Are you lazy'],
      ['"Do you prefer the new recipe?"', 'nothing to compare', 540, 'do you prefer the new'],
    ].forEach(([q, why, y, words]) => {
      const at = s.said(words);
      say(s, q, 860, y, at, { color: 'danger', size: 34 });
      say(s, why, 860, y + 50, at + 1, { color: 'muted', size: 28 });
    });
    const fair = s.said('A fair test');
    card(s, 'A', 760, 760, 120, 120, { size: 48, font: 'jost' }).show(fair);
    card(s, 'B', 940, 760, 120, 120, { size: 48, font: 'jost' }).show(fair);
    say(s, 'Which do you prefer?', 1260, 760, s.said('which one you prefer'), {
      color: 'success',
    });
  },

  // Scene 5: Who ran the survey, and how
  (s) => {
    title(s, 'Check every survey');
    [
      ['Who ran it, and why?', 'who ran a survey'],
      ['How big was the sample?', 'how big the sample'],
      ['How was it chosen?', 'how it was chosen'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      const y = 260 + i * 80;
      s.dot(574, y, { color: 'brass', r: 7 }).show(at);
      s.text(t, { x: 600, y, anchor: 'left', size: 34 }).show(at);
    });
    const sm = s.said('social media');
    say(s, 'Social media: quick, cheap, many people', 960, 540, sm, { color: 'success' });
    say(s, 'but only app users who choose to reply', 960, 600, s.said('who choose to reply'), {
      color: 'danger',
    });
    say(s, 'Tiny samples can mislead by chance', 960, 720, s.said('a very small sample'), {
      color: 'muted',
    });
  },

  // Scene 6: A sample in proportion
  (s) => {
    title(s, 'A sample in proportion');
    // 600 students across 1200 px: 2 px a student.
    hbar(s, 360, 320, 720, 'skyDeep', 'tile', s.said('three hundred and sixty boys'));
    hbar(s, 1080, 320, 480, 'brassDeep', 'surface', s.said('two hundred and forty girls'));
    say(s, 'Boys 360', 720, 320, s.said('three hundred and sixty boys') + 0.5, { size: 30 });
    say(s, 'Girls 240', 1320, 320, s.said('two hundred and forty girls') + 0.5, { size: 30 });
    say(s, 'Sample size: 50', 960, 410, s.said('sample of fifty'));
    const p = s.math(['360 \\div 600', '= 60\\%'], { x: 960, y: 490, size: 48 });
    p.part(0).show(s.said('three hundred and sixty out of six hundred'));
    p.part(1).show(s.said('which is sixty percent'));
    const q = s.math(['60\\% \\text{ of } 50', '= 30 \\text{ boys}'], { x: 960, y: 570, size: 48 });
    q.part(0).show(s.said('Sixty percent of fifty'));
    q.part(1).show(s.said('is thirty boys'));
    s.math('50 - 30 = 20 \\text{ girls}', { x: 960, y: 650, size: 48 }).show(
      s.said('twenty, are girls'),
    );
    const chk = s.said('Check');
    // The sample: 50 across the same 1200 px, so 24 px a student.
    hbar(s, 360, 770, 720, 'skyDeep', 'tile', chk);
    hbar(s, 1080, 770, 480, 'brassDeep', 'surface', chk + 0.3);
    say(s, '30 boys', 720, 770, chk + 0.6, { size: 30 });
    say(s, '20 girls', 1320, 770, chk + 0.6, { size: 30 });
    tick(s, 960, 850, s.said('thirty plus twenty is fifty'));
  },

  // Scene 7: Misleading graphs and conclusions
  (s) => {
    title(s, 'Misleading graphs');
    // Left chart: axis from 80 to 90, 40 px a vote. Right chart: axis from 0 to 90, 4 px a vote.
    const base = 700;
    s.line(380, base, 860, base, { width: 3, color: 'muted' }).show(0);
    s.line(1060, base, 1540, base, { width: 3, color: 'muted' }).show(0);
    const left = s.said('starts its axis at eighty');
    s.line(400, base, 400, base - 420, { width: 3, color: 'muted' }).show(left);
    [80, 85, 90].forEach((v) =>
      s.text(String(v), { x: 360, y: base - (v - 80) * 40, size: 26, color: 'muted' }).show(left),
    );
    vbar(s, 540, base, (85 - 80) * 40, 'danger', left);
    vbar(s, 720, base, (90 - 80) * 40, 'danger', left);
    say(s, 'Alexandria', 540, 740, left, { size: 28 });
    say(s, 'Fayoum', 720, 740, left, { size: 28 });
    say(s, 'axis starts at 80', 620, 800, left + 0.5, { size: 28, color: 'danger' });
    const right = s.said('Start the axis at zero');
    s.line(1080, base, 1080, base - 420, { width: 3, color: 'muted' }).show(right);
    [0, 45, 90].forEach((v) =>
      s.text(String(v), { x: 1040, y: base - v * 4, size: 26, color: 'muted' }).show(right),
    );
    vbar(s, 1220, base, 85 * 4, 'success', right);
    vbar(s, 1400, base, 90 * 4, 'success', right);
    say(s, 'Alexandria', 1220, 740, right, { size: 28 });
    say(s, 'Fayoum', 1400, 740, right, { size: 28 });
    say(s, 'axis starts at 0', 1300, 800, right + 0.5, { size: 28, color: 'success' });
    say(s, '85 against 90: close, not everyone', 960, 880, s.said('nobody should say'), {
      color: 'muted',
      size: 30,
    });
    say(s, 'Compare equal samples', 960, 940, s.said('compare like with like'), {
      color: 'muted',
      size: 30,
    });
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['Biased: the sample does not represent the population', 'A biased sample does not'],
      ['Watch the place, time, replies, questions, who ran it', 'Watch the place'],
      ['Give each group its fair share of the sample', 'Give each group'],
      ['Start graph axes at zero', 'start graph axes at zero'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      const y = 260 + i * 100;
      s.dot(334, y, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 360, y, anchor: 'left', size: 34 }).show(at, 0.3);
    });
    const turn = s.said('Your turn');
    list.hide(turn - 0.4, 0.3);
    const c = s.group();
    s.box({ parent: c, x: 960, y: 330, w: 1300, h: 200, radius: 28, color: 'line', stroke: 2 });
    s.text('A club: 45 adults and 75 children.', { parent: c, x: 960, y: 300, size: 34 });
    s.text('A sample of 24 in proportion: how many adults?', {
      parent: c,
      x: 960,
      y: 365,
      size: 34,
    });
    c.show(turn, 0.4);
    s.compassArc(1560, 260, 30, s.said('Pause the video'), 0.6);
    const ans = s.group();
    s.math('45 + 75 = 120', { parent: ans, x: 960, y: 520, size: 48 }).show(
      s.said('one hundred and twenty members'),
    );
    s.math('\\frac{45}{120} \\times 24 = 9 \\text{ adults}', {
      parent: ans,
      x: 960,
      y: 610,
      size: 48,
    }).show(s.said('is nine adults'));
    s.math('24 - 9 = 15 \\text{ children}', { parent: ans, x: 960, y: 700, size: 48 }).show(
      s.said('fifteen children'),
    );
    ans.show(s.said('one hundred and twenty members'));
    const ad = s.said('And the mango juice advert');
    c.hide(ad - 0.3, 0.3);
    ans.hide(ad - 0.3, 0.3);
    card(s, '9 out of 10 prefer our mango juice!', 960, 420, 620, 110, { color: 'brassDeep' }).show(
      ad,
    );
    say(s, 'Asked 10 people at its own stand', 960, 560, s.said('It asked ten people'), {
      color: 'danger',
    });
    say(s, 'Tiny, one place, run by the seller', 960, 630, s.said('run by the seller'), {
      color: 'danger',
    });
    say(s, 'Crate: 24 bottles of evidence', 960, 740, s.said('bottles of evidence'), {
      color: 'muted',
    });
  },
]);
