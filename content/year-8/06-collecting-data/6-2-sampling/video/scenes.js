/* Scenes for "Sampling: part 1" (Year 8, lesson 6.2). One function per scene of script.md; a step
 * that goes with words takes its time from them (s.said), so it appears when the voice says
 * them. Rendered by tooling/lesson-video. Every count, bar and step is computed from the numbers
 * said: 600 dots for 600 students, 50 ringed for the sample, bars to scale, every 12th number. */
/* global lessonVideo */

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

// A pot of molokhia centred on (x, y), with a spoon at its rim; returns the spoon's bowl.
function pot(s, x, y, t) {
  const g = s.group();
  s.box({ parent: g, x, y, w: 360, h: 190, radius: 40, stroke: 3, color: 'ink' });
  s.line(x - 210, y - 95, x + 210, y - 95, { parent: g, width: 6, allow: 'the rim of the pot' });
  s.text('molokhia', { parent: g, x, y: y + 10, size: 32, color: 'success' });
  g.show(t);
  return g;
}

lessonVideo([
  // Scene 1: Hook
  (s) => {
    title(s, 'Sampling');
    pot(s, 760, 600, 0);
    const spoon = s.group();
    s.line(900, 470, 1010, 330, { parent: spoon, width: 6, color: 'muted' });
    s.circle(890, 485, 22, { parent: spoon, width: 4, color: 'muted', fill: 'surface' });
    spoon.show(0);
    const taste = s.said('one spoonful');
    const bit = s.dot(890, 485, { r: 12, color: 'brassDeep', allow: 'the soup in the spoon' });
    bit.show(taste);
    spoon.dy.add(taste + 0.2, -120, 0.6, 'inOut');
    bit.dy.add(taste + 0.2, -120, 0.6, 'inOut');
    const words = s.said('That spoonful is a sample');
    s.text('sample', { x: 1080, y: 360, size: 34, color: 'brassDeep' }).show(words);
    s.text('population', { x: 760, y: 740, size: 34, color: 'skyDeep' }).show(s.said('the pot is'));
    card(s, 'Habiba: 600 students', 1420, 600, 420, 90).show(s.said('his sister Habiba'));
    s.text('?', { x: 560, y: 380, font: 'jost', size: 110, color: 'brassDeep' }).show(
      s.said('stir first'),
      0.4,
    );
  },

  // Scene 2: Population and sample
  (s) => {
    title(s, 'Population and sample');
    const at = (k) => ({ x: 414 + (k % 40) * 28, y: 324 + Math.floor(k / 40) * 28 });
    const all = s.group();
    for (let k = 0; k < 600; k += 1) s.dot(at(k).x, at(k).y, { parent: all, r: 6, color: 'ink' });
    all.show(0);
    const pop = s.said('The population is the whole group');
    s.rect(392, 302, 1136, 436, {
      radius: 16,
      color: 'skyDeep',
      width: 3,
      allow: 'a box round the population',
    }).draw(pop, 0.6);
    s.text('Population: 600 students', { x: 960, y: 270, size: 34, color: 'skyDeep' }).show(
      s.said('all six hundred students'),
    );
    s.text('Things can be a population: all the cars on a road', {
      x: 960,
      y: 800,
      size: 30,
      color: 'muted',
    }).show(s.said('things too'));
    const samp = s.said('If Habiba asks fifty');
    for (let j = 0; j < 50; j += 1) {
      const p = at((j * 97 + 13) % 600);
      s.circle(p.x, p.y, 11, {
        color: 'brassDeep',
        width: 3,
        allow: 'a ring round a chosen student',
      }).draw(samp + j * 0.02, 0.2);
    }
    s.text('Sample size: 50', { x: 960, y: 870, size: 36, font: 'jost', color: 'brassDeep' }).show(
      s.said('the sample size is fifty'),
    );
    s.text('Census: ask everyone', { x: 960, y: 940, size: 32 }).show(s.said('called a census'));
  },

  // Scene 3: Why a sample, and who goes in it
  (s) => {
    title(s, 'Why a sample?');
    card(s, 'A census: time and money', 620, 290, 520, 90, { size: 32 }).show(
      s.said('time and money'),
    );
    card(s, 'Testing can use things up', 1300, 290, 520, 90, { size: 32 }).show(
      s.said('how long batteries last'),
    );
    s.text('A sample must represent the population', {
      x: 960,
      y: 390,
      size: 34,
      color: 'skyDeep',
    }).show(s.said('it must represent'));
    const plan = card(s, "Seif's plan: 12 boys from one class", 960, 490, 640, 86, {
      size: 32,
      color: 'danger',
    }).show(s.said('Seif offers'));
    s.cross(plan, s.said('That would not represent'), { r: 60 });
    const years = s.said('older and younger');
    for (let i = 0; i < 6; i += 1) {
      const x = 460 + i * 200;
      card(s, `Year ${7 + i}`, x, 640, 170, 70, { size: 28 }).show(years + i * 0.1);
      const both = s.said('from every year group');
      s.dot(x - 24, 710, { r: 11, color: 'skyDeep' }).show(both + i * 0.1);
      s.dot(x + 24, 710, { r: 11, color: 'brassDeep' }).show(both + i * 0.1);
    }
    s.text('boys and girls from every year group', { x: 960, y: 770, size: 30 }).show(
      s.said('from every year group'),
    );
  },

  // Scene 4: A random sample
  (s) => {
    title(s, 'A random sample');
    s.text('Everyone has the same chance', { x: 960, y: 250, size: 36, color: 'skyDeep' }).show(
      s.said('the same chance of being chosen'),
    );
    const draw = s.said('One way');
    card(s, 'names', 560, 540, 300, 180, { size: 30, color: 'muted' }).show(draw);
    const c = card(s, 'Name', 560, 540, 120, 70, { size: 26, radius: 6 }).show(draw + 0.3);
    c.dy.add(s.said('draw fifty without looking'), -190, 0.5, 'inOut');
    s.text('Students numbered 1 to 600', { x: 1220, y: 360, size: 30, color: 'muted' }).show(
      s.said('a number from one to six hundred'),
    );
    [
      [412, 1000, 'is on the list', 'take', 'success'],
      [703, 1220, 'is too big', 'too big', 'danger'],
      [412, 1440, 'is a repeat', 'repeat', 'danger'],
    ].forEach(([n, x, words, label, color]) => {
      const at = s.said(words);
      card(s, String(n), x, 480, 150, 80, { size: 40, font: 'jost', color }).show(at - 0.6);
      s.text(label, { x, y: 560, size: 30, color }).show(at);
    });
    s.text('Keep going: 1 of 50 so far', { x: 1220, y: 680, size: 32 }).show(s.said('Keep going'));
  },

  // Scene 5: A systematic sample
  (s) => {
    title(s, 'A systematic sample');
    const cx = (n) => 190 + (n - 1) * 44;
    for (let n = 1; n <= 36; n += 1)
      s.text(String(n), { x: cx(n), y: 520, size: 26, color: 'muted' }).show(0);
    const eq = s.math(['\\text{Step} = 600 \\div 50', '= 12'], { x: 960, y: 300, size: 52 });
    eq.part(0).show(s.said('first find the step'));
    eq.part(1).show(s.said('fifty is twelve'));
    s.rect(cx(1) - 22, 490, 12 * 44, 60, {
      radius: 10,
      color: 'brass',
      width: 3,
      allow: 'the start can be any of these',
    }).draw(s.said('random start from one to twelve'), 0.5);
    s.text('Start: 5', { x: 960, y: 650, size: 40, font: 'jost', color: 'brassDeep' }).show(
      s.said('Say the start is five'),
    );
    const add = s.said('add twelve each time');
    [5, 17, 29].forEach((n, i) => {
      const t = add + 0.8 + i * 0.7;
      s.circle(cx(n), 522, 24, {
        color: 'brassDeep',
        width: 3,
        allow: 'a ring round a chosen number',
      }).draw(t, 0.3);
      if (i > 0)
        s.text('+12', { x: (cx(n) + cx(n - 12)) / 2, y: 450, size: 28, color: 'brassDeep' }).show(
          t,
        );
    });
    s.math('\\text{Last} = 5 + 49 \\times 12 = 593', { x: 960, y: 760, size: 44 }).show(
      s.said('The last one is'),
    );
    s.text('A random start: everyone has the same chance', {
      x: 960,
      y: 870,
      size: 32,
      color: 'skyDeep',
    }).show(s.said('The random start gives'));
  },

  // Scene 6: Advantages and disadvantages
  (s) => {
    title(s, 'Choosing a method');
    [
      ['Method', 420],
      ['Advantage', 960],
      ['Disadvantage', 1450],
    ].forEach(([t, x]) =>
      s.text(t, { x, y: 260, size: 36, font: 'jost', color: 'skyDeep' }).show(0),
    );
    [
      [
        'First 50 at the gate',
        'quick and easy',
        'may all come on one bus',
        'the first fifty',
        'That is quick',
        'early arrivers',
      ],
      [
        'Random, all day',
        'fairer',
        'takes longer',
        'A random sample through',
        'is fairer',
        'it takes longer',
      ],
      [
        'Bigger random sample',
        'closer to the truth',
        'more time and money',
        'A bigger random sample',
        'closer to the truth',
        'more time and money',
      ],
    ].forEach(([m, a, d, w1, w2, w3], i) => {
      const y = 380 + i * 140;
      s.text(m, { x: 420, y, size: 32 }).show(s.said(w1));
      s.text(a, { x: 960, y, size: 32, color: 'success' }).show(s.said(w2));
      s.text(d, { x: 1450, y, size: 32, color: 'danger' }).show(s.said(w3));
    });
  },

  // Scene 7: Two samples, two answers
  (s) => {
    title(s, 'Two samples, two answers');
    // 0 to 50 students, 20 px each, from x = 460.
    const bx = (v) => 460 + v * 20;
    s.line(bx(0), 700, bx(50), 700, { width: 3, color: 'muted' }).show(0);
    [0, 10, 20, 30, 40, 50].forEach((v) => {
      s.line(bx(v), 688, bx(v), 712, { width: 3, color: 'muted' }).show(0);
      s.text(String(v), { x: bx(v), y: 745, size: 28, color: 'muted' }).show(0);
    });
    s.line(bx(25), 395, bx(25), 690, { color: 'muted', width: 2, allow: 'the half-way line' }).show(
      0,
    );
    s.text('half', { x: bx(25), y: 790, size: 28, color: 'muted' }).show(0);
    const h = s.said("In Habiba's sample");
    s.text('Habiba: 28 of 50 choose Alexandria', { x: 460, y: 355, anchor: 'left', size: 30 }).show(
      h,
    );
    s.box({
      x: bx(14),
      y: 420,
      w: bx(28) - bx(0),
      h: 44,
      radius: 8,
      stroke: 2,
      color: 'skyDeep',
      fill: 'tile',
    }).wipe(h + 0.3);
    const sf = s.said("In Seif's sample");
    s.text('Seif: 23 of 50', { x: 460, y: 510, anchor: 'left', size: 30 }).show(sf);
    s.box({
      x: bx(11.5),
      y: 560,
      w: bx(23) - bx(0),
      h: 44,
      radius: 8,
      stroke: 2,
      color: 'ink',
      fill: 'surface',
    }).wipe(sf + 0.3);
    card(s, 'Conjecture: most students prefer Alexandria', 960, 850, 900, 80, { size: 30 }).show(
      s.said('conjecture'),
    );
    const sup = s.said('Her sample supports it');
    s.text('supports it', {
      x: bx(28) + 40,
      y: 420,
      anchor: 'left',
      size: 30,
      color: 'success',
    }).show(sup);
    s.text('does not', { x: bx(25) + 30, y: 560, anchor: 'left', size: 30, color: 'danger' }).show(
      s.said("Seif's does not"),
    );
    s.text('Together: 51 of 100, just over half', {
      x: 960,
      y: 950,
      size: 32,
      color: 'brassDeep',
    }).show(s.said('Put them together'));
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['Population: the whole group. Sample: the part you ask', 'The population is'],
      ['Random: everyone has the same chance', 'In a random sample'],
      ['Systematic: step = population ÷ sample, random start', 'For a systematic sample'],
      ['Include every group; explain your choice', 'Include every group'],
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
    s.text('A systematic sample of 40 from a list of 720 students.', {
      parent: c,
      x: 960,
      y: 300,
      size: 34,
    });
    s.text('What is the step? Where can the start be?', { parent: c, x: 960, y: 365, size: 34 });
    c.show(turn, 0.4);
    s.compassArc(1560, 260, 30, s.said('Pause the video'), 0.6);
    const ans = s.group();
    s.math(['720 \\div 40', '= 18'], { parent: ans, x: 960, y: 520, size: 52 }).write(
      s.said('Seven hundred and twenty divided by forty'),
      1.6,
    );
    s.text('Start: a random number from 1 to 18', {
      parent: ans,
      x: 960,
      y: 610,
      size: 36,
      color: 'success',
    }).show(s.said('the start is a random number'));
    ans.show(s.said('Seven hundred and twenty divided by forty'));
    const seif = s.said('As for Seif');
    c.hide(seif - 0.3, 0.3);
    ans.hide(seif - 0.3, 0.3);
    pot(s, 960, 500, seif);
    s.path('M 860 420 A 100 40 0 1 1 1060 420', {
      color: 'brassDeep',
      width: 4,
      allow: 'a stirring arrow over the pot',
    }).draw(seif + 0.4, 0.8);
    s.text('Stir first: every spoonful has the same chance', {
      x: 960,
      y: 690,
      size: 32,
      color: 'success',
    }).show(s.said('every spoonful has the same chance'));
    s.text('Not like the population: biased (more later)', {
      x: 960,
      y: 770,
      size: 30,
      color: 'muted',
    }).show(s.said('called biased'));
  },
]);
