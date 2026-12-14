/* Scenes for "Sampling" (Year 8, lesson 6.2). One function per scene of script.md; a step that
 * goes with words takes its time from them (s.said), so it appears when the voice says them.
 * Every count, bar and step is computed from the numbers that are said. Rendered by
 * tooling/lesson-video. */
/* global lessonVideo */

// A small seeded random generator, so the same students are picked in every render.
const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// k different whole numbers from 0 to n - 1, chosen at random.
const pickRandom = (n, k, seed) => {
  const rnd = seeded(seed);
  const out = new Set();
  while (out.size < k) out.add(Math.floor(rnd() * n));
  return [...out];
};
// The centres of a grid of cols × rows dots with spacing g, centred at (cx, cy).
const grid = (cols, rows, g, cx, cy) => {
  const at = [];
  for (let r = 0; r < rows; r += 1)
    for (let c = 0; c < cols; c += 1)
      at.push([cx + (c - (cols - 1) / 2) * g, cy + (r - (rows - 1) / 2) * g]);
  return at;
};
// Many dots (or rings) as one path, so a population of 840 is one item.
const dotsPath = (points, r) =>
  points
    .map(([x, y]) => `M ${x - r} ${y} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`)
    .join(' ');

const SCHOOL = 840;
const SAMPLE = 42;

lessonVideo([
  // Scene 1: Hook
  (s) => {
    const at = grid(42, 20, 26, 960, 480);
    s.path(dotsPath(at, 6), { fill: 'ink', stroke: null }).show(0);
    s.text('840 students', { x: 960, y: 830, font: 'jost', size: 52 }).show(
      s.said('eight hundred and'),
    );
    const some = pickRandom(SCHOOL, SAMPLE, 62).map((i) => at[i]);
    const rings = s.path(dotsPath(some, 12), { color: 'brass', width: 4 });
    rings.show(s.said('asks some of them'));
    rings.pulse(s.said('which students should it ask'), 1.08);
    s.text('Sampling', { x: 960, y: 130, font: 'jost', size: 64 }).show(s.said('Today we learn'));
  },

  // Scene 2: Population and sample
  (s) => {
    s.text('Population and sample', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const at = grid(42, 20, 18, 720, 520);
    s.path(dotsPath(at, 4.5), { fill: 'ink', stroke: null }).show(0);
    const list = (y, words, color) =>
      s.text(words, { x: 1150, y, size: 36, anchor: 'left', color });
    const pop = s.said('The population is');
    s.rect(330, 330, 780, 380, { color: 'skyDeep', width: 3, radius: 14 }).draw(pop, 0.8);
    list(340, 'Population: 840 students', 'skyDeep').show(pop);
    const sample = s.said('A sample is');
    const some = pickRandom(SCHOOL, SAMPLE, 62).map((i) => at[i]);
    s.path(dotsPath(some, 9), { color: 'brass', width: 3 }).show(sample);
    list(430, 'Sample: the students asked', 'brassDeep').show(sample);
    list(520, 'Sample size n = 42', 'ink').show(s.said('the sample size is forty-two'));
    list(610, 'Census: ask everyone', 'muted').show(s.said('called a census'));
  },

  // Scene 3: Why we take samples
  (s) => {
    s.text('Why take a sample?', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const card = (x, label, note, t) => {
      s.box({ x, y: 430, w: 360, h: 200, label, math: false, size: 44, color: 'ink' }).enter(t, {
        dy: 20,
      });
      s.text(note, { x, y: 590, size: 30, color: 'muted' }).show(t + 0.4);
    };
    card(560, 'Time and money', 'slow and costly', s.said('takes a lot of time'));
    card(960, 'Testing destroys', 'tested batteries are lost', s.said('Sometimes testing'));
    card(1360, 'Cannot reach all', 'like fish in a lake', s.said('can never all be reached'));
    s.math(['\\text{sample}', '\\rightarrow', '\\text{estimate for the population}'], {
      x: 960,
      y: 760,
      size: 52,
      color: 'skyDeep',
    }).show(s.said('A good sample gives an estimate'));
  },

  // Scene 4: Random samples
  (s) => {
    s.text('Random samples', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    s.text('Every member has the same chance of being chosen.', {
      x: 960,
      y: 210,
      size: 40,
      color: 'skyDeep',
    }).show(s.said('every member has the same chance'));
    const names = s.said('draw names');
    s.rect(560, 300, 320, 190, { color: 'ink', width: 3, radius: 14 }).show(names);
    for (let i = 0; i < 5; i += 1)
      s.rect(590 + i * 56, 350, 40, 60, { color: 'muted', width: 2, radius: 6, fill: 'surface' })
        .show(names + 0.2 + i * 0.15)
        .rotate(s.said('mix them in a box'), i % 2 ? 12 : -12, 0.6);
    s.text('Same size cards, mixed, picked without looking', {
      x: 940,
      y: 395,
      size: 32,
      anchor: 'left',
      width: 560,
    }).show(s.said('pick without looking'));
    s.text('Students numbered 001 to 840', { x: 960, y: 570, size: 40 }).show(
      s.said('Number the students'),
    );
    const num = (x, n, ok, why, t) => {
      s.box({
        x,
        y: 680,
        w: 150,
        h: 84,
        label: n,
        math: false,
        size: 48,
        color: ok ? 'success' : 'danger',
        fill: ok ? 'successSoft' : 'dangerSoft',
      }).pop(t);
      s.text(why, { x, y: 760, size: 30, color: ok ? 'success' : 'danger' }).show(t + 0.3);
    };
    num(660, '507', true, 'take', s.said('Five hundred and seven is'));
    num(860, '912', false, 'skip: too big', s.said('Nine hundred and twelve'));
    num(1060, '063', true, 'take', s.said('Sixty-three is'));
    num(1260, '507', false, 'skip: repeat', s.said('a repeat'));
  },

  // Scene 5: Sample size
  (s) => {
    const [x0, x100, ya] = [660, 1460, 700];
    const xp = (p) => x0 + ((x100 - x0) * p) / 100;
    s.text('Sample size', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    s.line(x0, ya, x100, ya, { color: 'muted', width: 3 }).show(0);
    for (let p = 0; p <= 100; p += 20) {
      s.line(xp(p), ya, xp(p), ya + 12, { color: 'muted', width: 3 }).show(0);
      s.text(`${p}%`, { x: xp(p), y: ya + 40, size: 28, color: 'muted' }).show(0);
    }
    const truth = s.said('forty percent of the school');
    s.line(xp(40), 250, xp(40), ya, { color: 'brass', width: 4, dash: '14 10' }).show(truth);
    s.text('true value 40%', { x: xp(40), y: 215, size: 32, color: 'brassDeep' }).show(truth);
    const bar = (y, n, yes, t, said) => {
      const pct = (yes / n) * 100;
      s.rect(x0, y - 35, xp(pct) - x0, 70, {
        color: 'success',
        width: 3,
        radius: 8,
        fill: 'successSoft',
      }).show(said);
      s.text(`n = ${n}`, { x: x0 - 24, y, size: 34, anchor: 'right' }).show(t);
      s.text(`${pct}%`, { x: xp(pct) + 20, y, size: 34, anchor: 'left' }).show(said);
    };
    bar(320, 10, 6, s.said('sample of ten'), s.said('sixty percent'));
    bar(440, 50, 23, s.said('A sample of fifty'), s.said('forty-six percent'));
    bar(560, 200, 83, s.said('two hundred gives'), s.said('forty-one and a half'));
    s.text('Bigger random sample: more reliable', {
      x: 960,
      y: 830,
      font: 'jost',
      size: 44,
      color: 'success',
    }).show(s.said('closer to the truth'));
  },

  // Scene 6: A sample that does not represent the population
  (s) => {
    s.text('Is the sample like the population?', { x: 960, y: 120, font: 'jost', size: 56 }).show(
      0,
    );
    const at = grid(10, 6, 64, 1010, 430);
    const box = [];
    for (let r = 0; r < 5; r += 1) for (let c = 0; c < 2; c += 1) box.push(r * 10 + c);
    const rest = at.map((_, i) => i).filter((i) => !box.includes(i));
    // 9 of the 10 by the pitch like football, and 24 of all 60 (40%).
    const likes = new Set([
      ...box.slice(0, 9),
      ...pickRandom(rest.length, 15, 6).map((j) => rest[j]),
    ]);
    const fans = at.filter((_, i) => likes.has(i));
    const others = at.filter((_, i) => !likes.has(i));
    s.rect(540, 250, 90, 360, { color: 'success', width: 3, radius: 8, fill: 'successSoft' }).show(
      0,
    );
    s.text('pitch', { x: 585, y: 645, size: 30, color: 'success' }).show(0);
    s.path(dotsPath(others, 14), { color: 'ink', width: 3, fill: 'surface' }).show(0);
    s.path(dotsPath(fans, 14), { color: 'brassDeep', width: 3, fill: 'brass' }).show(0);
    s.dot(1500, 280, { r: 14, color: 'brass' }).show(0);
    s.text('likes football', { x: 1530, y: 280, size: 30, anchor: 'left' }).show(0);
    const near = s.said('next to the');
    const [bx, by] = at[0];
    s.rect(bx - 36, by - 36, 64 + 72, 4 * 64 + 72, {
      color: 'skyDeep',
      width: 4,
      radius: 14,
      dash: '14 10',
    }).draw(near, 0.8);
    s.text('By the pitch: 9 of 10 = 90%', { x: 960, y: 720, size: 38, color: 'skyDeep' }).show(
      s.said('Nine out of ten'),
    );
    s.text('Whole school: 24 of 60 = 40%', { x: 960, y: 780, size: 38 }).show(
      s.said('in the whole school'),
    );
    s.text('Biased', { x: 1620, y: 460, font: 'jost', size: 56, color: 'danger' }).show(
      s.said('This sample is biased'),
    );
    s.text('A bigger sample does not fix bias', { x: 960, y: 860, size: 38, color: 'danger' }).show(
      s.said('does not fix'),
    );
  },

  // Scene 7: Systematic sampling
  (s) => {
    s.text('Systematic sampling', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const at = grid(20, 5, 60, 960, 370);
    at.forEach(([x, y], i) => s.text(String(i + 1), { x, y, size: 28, color: 'muted' }).show(0));
    const step = SCHOOL / SAMPLE;
    const ring = (n) => {
      const [x, y] = at[n - 1];
      return s.circle(x, y, 27, { color: 'brass', width: 3, allow: 'a ring round its number' });
    };
    const k = s.math(['k = 840 \\div 42', '= 20'], { x: 760, y: 600, size: 56 });
    k.part(0).show(s.said('find the step'));
    k.part(1).show(s.said('is twenty'));
    const start = 7;
    s.math('\\text{start} = 7', { x: 1200, y: 600, size: 56, color: 'brassDeep' }).show(
      s.said('Say it is seven'),
    );
    ring(start).draw(s.said('Say it is seven'), 0.4);
    const each = s.said('Then add twenty');
    for (let n = start + step, i = 1; n <= 100; n += step, i += 1)
      ring(n).draw(each + 0.6 * i, 0.4);
    const last = start + (SAMPLE - 1) * step;
    const list = s.math(['7, 27, 47, 67, 87,', '\\dots,', String(last)], {
      x: 960,
      y: 710,
      size: 56,
    });
    list.part(0).show(s.said('Seven, twenty-seven'));
    list.part(1).show(s.said('and so on'));
    list.part(2).show(s.said('The last one is'));
    s.text('Random start: from 1 to k', {
      x: 960,
      y: 815,
      size: 40,
      color: 'skyDeep',
    }).show(s.said('Always choose the start at random'));
    s.text('Watch for a pattern that repeats every k', {
      x: 960,
      y: 870,
      size: 34,
      color: 'muted',
    }).show(s.said('watch out for a list'));
  },

  // Scene 8: Choosing a method and summary
  (s) => {
    s.text('Choosing a method', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const at = { x: 560, anchor: 'left', size: 38 };
    s.text('Full list: random or systematic', { ...at, y: 220, color: 'success' }).show(
      s.said('full list'),
    );
    s.text('One after another: systematic is quicker', { ...at, y: 285, color: 'success' }).show(
      s.said('Systematic is quicker'),
    );
    s.text('Avoid: volunteers, the easiest to reach', { ...at, y: 350, color: 'danger' }).show(
      s.said('Avoid samples'),
    );
    s.line(560, 410, 1360, 410, { color: 'line', width: 2 }).show(s.said('To sum up'));
    s.text('Summary', { x: 960, y: 460, font: 'jost', size: 46 }).show(s.said('To sum up'));
    s.text('Population: the whole group. Sample: part of it.', { ...at, y: 535 }).show(
      s.said('The population is the whole group'),
    );
    s.text('Random: everyone has the same chance.', { ...at, y: 600 }).show(
      s.said('Random samples give'),
    );
    s.text('Bigger samples are more reliable.', { ...at, y: 665 }).show(
      s.said('Bigger samples are'),
    );
    s.text('A sample must represent the population.', { ...at, y: 730 }).show(
      s.said('must represent'),
    );
    s.compassArc(1500, 640, 40, s.said('represent the population') + 0.6, 0.6);
  },
]);
