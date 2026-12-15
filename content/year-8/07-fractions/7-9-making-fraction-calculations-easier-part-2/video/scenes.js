/* Scenes for "Making fraction calculations easier: part 2" (Year 8, lesson 7.9). One function per
 * scene of script.md; a step that goes with words takes its time from them (s.said), so it appears
 * when the voice says them. The path of scene 6 is drawn to scale. Rendered by tooling/lesson-video. */
/* global lessonVideo */
const heading = (s, words) => s.text(words, { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
// A line of parts, each shown at its own words.
const steps = (s, parts, cues, o) => {
  const m = s.math(parts, o);
  cues.forEach((t, i) => m.part(i).show(t));
  return m;
};

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Making fraction calculations easier', { x: 960, y: 150, font: 'jost', size: 52 }).show(
      0,
    );
    // a phone with an empty battery
    s.rect(620, 330, 160, 260, { radius: 24, width: 4, fill: 'surface', layer: 'under' }).show(0);
    s.rect(660, 420, 80, 40, { radius: 6, width: 3 }).show(s.said('phone battery is dead'));
    s.rect(740, 432, 8, 16, { radius: 2, width: 3 }).show(s.said('phone battery is dead'));
    s.rect(664, 424, 8, 32, { width: 0, fill: 'danger' }).show(s.said('phone battery is dead'));
    // a candle
    const candle = s.said('goes looking for a candle');
    s.rect(1210, 420, 60, 170, { radius: 6, width: 4, fill: 'surface', layer: 'under' }).show(
      candle,
    );
    s.path('M 1240 410 Q 1222 380 1240 350 Q 1258 380 1240 410 Z', {
      color: 'brassDeep',
      width: 3,
    }).show(candle);
    s.math('1.25 \\times 1.25 \\times 16', { x: 960, y: 690, size: 72 }).show(
      s.said('his homework still says'),
    );
    s.text('= a whole number?', { x: 960, y: 790, size: 44, color: 'brassDeep' }).show(
      s.said('the answer is a whole number'),
    );
  },

  // Scene 2: Decimals that are fractions in disguise
  (s) => {
    heading(s, 'Fractions in disguise');
    const pair = (x, y, tex, cue) => s.math(tex, { x, y, size: 56 }).show(s.said(cue));
    pair(700, 250, '0.5 = \\frac{1}{2}', 'Zero point five is one half');
    pair(700, 340, '0.25 = \\frac{1}{4}', 'zero point two five is one quarter');
    pair(700, 430, '0.2 = \\frac{1}{5}', 'zero point two is one fifth');
    pair(1220, 250, '1.5 = \\frac{3}{2}', 'One point five is three halves');
    pair(1220, 340, '1.25 = \\frac{5}{4}', 'one point two five is five quarters');
    steps(
      s,
      ['\\frac{5}{4} \\times \\frac{5}{4} \\times 16', '= \\frac{25}{16} \\times 16', '= 25'],
      [
        s.said('So her homework is five quarters'),
        s.said('is twenty-five sixteenths'),
        s.said('leaving twenty-five'),
      ],
      { x: 960, y: 570, size: 64, colors: ['ink', 'ink', 'success'] },
    );
    s.math('1.25 \\ne \\frac{1}{25}', { x: 960, y: 720, size: 56, color: 'danger' }).show(
      s.said('one over twenty-five'),
    );
  },

  // Scene 3: Brackets and indices
  (s) => {
    heading(s, 'Brackets and indices');
    s.text('brackets, indices, × and ÷, + and −', {
      x: 960,
      y: 230,
      size: 40,
      color: 'skyDeep',
    }).show(s.said('brackets, then indices'));
    s.math('\\left(\\frac{3}{4} + 1.25\\right)^2 - 3', { x: 960, y: 380, size: 64 }).show(
      s.said('Look at three quarters plus one point two five'),
    );
    steps(
      s,
      ['= (0.75 + 1.25)^2 - 3', '= 2^2 - 3'],
      [s.said('three quarters is zero point seven five'), s.said('one point two five is two')],
      { x: 960, y: 500, size: 60 },
    );
    steps(
      s,
      ['= 4 - 3', '= 1'],
      [s.said('Two squared is four'), s.said('four minus three is one')],
      { x: 960, y: 620, size: 60, colors: ['ink', 'success'] },
    );
    s.text('the fraction became a decimal', { x: 960, y: 740, size: 36, color: 'muted' }).show(
      s.said('Writing the fraction as a decimal'),
    );
  },

  // Scene 4: An index and a decimal
  (s) => {
    heading(s, 'An index and a decimal');
    s.math('0.36 \\times 5^2', { x: 960, y: 260, size: 72 }).show(0);
    s.math('5^2 = 25', { x: 960, y: 380, size: 60, color: 'skyDeep' }).show(
      s.said('five squared is twenty-five'),
    );
    s.math('= \\frac{36}{100} \\times 25', { x: 960, y: 500, size: 60 }).show(
      s.said('thirty-six hundredths'),
    );
    steps(
      s,
      ['= 36 \\div 4', '= 9'],
      [s.said('thirty-six divided by four'), s.said('That is nine')],
      { x: 960, y: 620, size: 60, colors: ['ink', 'success'] },
    );
    s.text('100 ÷ 25 = 4', { x: 960, y: 730, size: 36, color: 'muted' }).show(
      s.said('goes into one hundred exactly four times'),
    );
  },

  // Scene 5: Two ways to split
  (s) => {
    heading(s, 'Two ways to work it out');
    s.math('14 \\text{ bags} \\times 2.5 \\text{ kg}', { x: 960, y: 240, size: 56 }).show(
      s.said('Hossam buys fourteen bags of rice'),
    );
    s.rect(330, 360, 580, 300, { radius: 20, width: 3, fill: 'tile', layer: 'under' }).show(
      s.said('two easy ways'),
    );
    s.rect(1010, 360, 580, 300, { radius: 20, width: 3, fill: 'successSoft', layer: 'under' }).show(
      s.said('two easy ways'),
    );
    s.text('As a fraction', { x: 620, y: 410, size: 36, color: 'skyDeep' }).show(
      s.said('One way writes'),
    );
    s.math('2.5 = \\frac{5}{2}', { x: 620, y: 500, size: 52 }).show(s.said('as five halves'));
    s.math('\\frac{5}{2} \\times 14 = 35', { x: 620, y: 600, size: 52 }).show(
      s.said('five halves of fourteen is thirty-five'),
    );
    s.text('Split it', { x: 1300, y: 410, size: 36, color: 'success' }).show(
      s.said('The other way splits'),
    );
    s.math('2 \\times 14 = 28', { x: 1300, y: 480, size: 48 }).show(
      s.said('Two times fourteen is twenty-eight'),
    );
    s.math('\\frac{1}{2} \\times 14 = 7', { x: 1300, y: 550, size: 48 }).show(
      s.said('half of fourteen is seven'),
    );
    s.math('28 + 7 = 35', { x: 1300, y: 620, size: 48 }).show(
      s.said('together that is thirty-five'),
    );
    s.text('35 kg', { x: 960, y: 750, size: 48, color: 'success', font: 'jost' }).show(
      s.said('thirty-five kilograms'),
    );
  },

  // Scene 6: A fraction of a decimal
  (s) => {
    heading(s, 'A fraction of a decimal');
    const unit = 200; // px per metre
    const [w, h] = [4.8 * unit, (5 / 6) * unit];
    s.rect(960 - w / 2, 320 - h / 2, w, h, { width: 3, fill: 'tile', layer: 'under' }).show(
      s.said('Their garden path'),
    );
    s.text('4.8 m', { x: 960, y: 320 + h / 2 + 34, size: 34 }).show(
      s.said('four point eight metres long'),
    );
    s.math('\\frac{5}{6} \\text{ m}', {
      x: 960 + w / 2 + 70,
      y: 320,
      size: 44,
    }).show(s.said('five sixths of a metre wide'));
    s.math('4.8 \\times \\frac{5}{6}', { x: 960, y: 540, size: 60 }).show(
      s.said('work out four point eight times five sixths'),
    );
    s.math('4.8 \\div 6 = 0.8', { x: 960, y: 640, size: 56 }).show(
      s.said('Four point eight divided by six'),
    );
    steps(
      s,
      ['0.8 \\times 5 = 4', '\\text{ m}^2'],
      [s.said('zero point eight times five is four'), s.said('four square metres')],
      { x: 960, y: 750, size: 56, color: 'success' },
    );
  },

  // Scene 7: Decimal or fraction?
  (s) => {
    heading(s, 'A decimal or a fraction?');
    steps(
      s,
      ['0.6 \\times \\frac{1}{3} =', '0.2'],
      [s.said('Zero point six times one third'), s.said('is zero point two')],
      { x: 900, y: 240, size: 52 },
    );
    s.text('decimal', { x: 1240, y: 240, size: 36, color: 'success', anchor: 'left' }).show(
      s.said('a neat decimal'),
    );
    steps(
      s,
      ['0.5 \\times \\frac{2}{3} =', '\\frac{1}{3}'],
      [s.said('zero point five times two thirds'), s.said('is one third')],
      { x: 900, y: 340, size: 52 },
    );
    s.text('fraction', { x: 1240, y: 340, size: 36, color: 'success', anchor: 'left' }).show(
      s.said('give that answer as a fraction'),
    );
    s.math('K = \\frac{1}{2} m v^2', { x: 960, y: 470, size: 56 }).show(
      s.said('K equals one half times m times v squared'),
    );
    s.math('m = 2.4, \\ v = 1\\frac{1}{2}', { x: 960, y: 560, size: 48 }).show(
      s.said('With m equal to two point four'),
    );
    s.math('\\left(1\\frac{1}{2}\\right)^2 = \\frac{9}{4}', { x: 960, y: 650, size: 48 }).show(
      s.said('One and a half squared is nine quarters'),
    );
    steps(
      s,
      ['K = 1.2 \\times \\frac{9}{4}', '= 2.7'],
      [s.said('One point two times nine quarters'), s.said('is two point seven')],
      { x: 960, y: 760, size: 52, colors: ['ink', 'success'] },
    );
  },

  // Scene 8: Recap and your turn
  (s) => {
    s.text('Recap', { x: 960, y: 120, font: 'jost', size: 56 }).show(0);
    const rows = [
      ['Change a decimal to a fraction, or back, to make the numbers easy.', 'To recap'],
      ['Order of operations; a fraction answer when the decimal recurs.', 'Follow the order'],
    ].map(([words, cue], i) => {
      const t = s.said(cue);
      const dot = s.dot(540, 240 + i * 72, { r: 7, color: 'brass' }).show(t);
      const line = s.text(words, { x: 566, y: 240 + i * 72, size: 32, anchor: 'left' }).show(t);
      return [dot, line];
    });
    const challenge = s.said('Your challenge');
    rows.forEach((pair) => pair.forEach((it) => it.hide(challenge)));
    s.rect(510, 230, 900, 190, { radius: 20, width: 3, fill: 'surface', layer: 'under' }).show(
      challenge + 0.3,
    );
    s.text('Challenge: 1.75 × 12, no calculator', { x: 960, y: 325, size: 40 }).show(
      challenge + 0.3,
    );
    s.path('M 1380 210 A 20 20 0 1 1 1360 230', { color: 'brass', width: 4 }).draw(
      s.said('Pause the video'),
      0.6,
    );
    s.math('1.75 = \\frac{7}{4}', { x: 960, y: 540, size: 56 }).show(
      s.said('One point seven five is seven quarters'),
    );
    s.math('12 \\div 4 = 3', { x: 960, y: 640, size: 56 }).show(
      s.said('a quarter of twelve is three'),
    );
    s.math('7 \\times 3 = 21', { x: 960, y: 740, size: 56, color: 'success' }).show(
      s.said('Seven times three is twenty-one'),
    );
  },
]);
