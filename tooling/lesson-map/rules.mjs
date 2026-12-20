// Which one-topic lesson each existing question belongs to, by topic (docs/adr/0112).
// For every old lesson folder: an ordered list of [lesson id, test]; the first test that
// matches a question wins, and a question no test matches goes to the last entry (`any`),
// which the build counts as "by default" so that those can be checked by hand.
// A test reads the question's tags (`t`, any of them) or its stem (`s`, a pattern).
import { OLD } from './books.mjs';

const t =
  (...tags) =>
  (q) =>
    tags.some((x) => (q.tags ?? []).includes(x));
const s = (re) => (q) => re.test(q.stem_md);
const or =
  (...fs) =>
  (q) =>
    fs.some((f) => f(q));
export const any = () => true;

export const RULES = {
  [OLD.F11]: [
    [
      'L8-1.1d',
      or(
        t('prime factorisation', 'index notation'),
        s(/product of (its )?prime|factor tree|repeated division/i),
      ),
    ],
    ['L8-1.1e', or(t('hcf'), s(/HCF|highest common/i))],
    ['L8-1.1f', or(t('lcm'), s(/LCM|lowest common/i))],
    ['L8-1.1c', or(t('primes'), s(/prime/i))],
    ['L8-1.1b', or(t('multiples'), s(/multiple/i))],
    ['L8-1.1a', any],
  ],
  [OLD.F12]: [
    ['L8-1.2c', or(t('order of operations', 'indices', 'estimation'), s(/brackets|\^|estimate/i))],
    ['L8-1.2b', or(t('inverse'), s(/\\div|divid/i))],
    ['L8-1.2a', any],
  ],
  [OLD.F13]: [
    ['L8-1.3c', or(t('number sets'), s(/rational|natural number/i))],
    ['L9-1.1b', or(t('estimation'), s(/estimate|between which two/i))],
    ['L8-1.3b', or(t('cubes', 'cube roots'), s(/cube|\\sqrt\[3\]/i))],
    ['L8-1.3a', any],
  ],
  [OLD.F14]: [
    ['L9-2.3a', t('algebra')],
    ['L9-1.3b', t('negative numbers')],
    ['L8-1.4c', or(t('dividing powers'), s(/\\div/))],
    ['L8-1.4b', t('multiplying powers', 'power of a power')],
    ['L8-1.4a', any],
  ],
  [OLD.F21]: [
    [
      'L9-2.2a',
      or(t('powers', 'several unknowns', 'linear expressions', 'roots'), s(/linear|\^/i)),
    ],
    ['L8-2.1b', t('order of operations', 'brackets', 'fractions')],
    ['L8-2.1a', any],
  ],
  [OLD.F210]: [
    ['L9-4.1a', t('unknown on both sides')],
    ['L9-4.1b', t('fractions', 'unknown in the denominator')],
    ['L8-2.5b', t('brackets')],
    ['L8-2.5c', t('constructing', 'context', 'angles', 'perimeter', 'money', 'ages')],
    ['L8-2.5a', any],
  ],
  [OLD.F212]: [
    ['L8-2.6c', t('equivalent', 'combining', 'words')],
    ['L8-2.6b', t('integer solutions', 'two-sided', 'intervals')],
    ['L8-2.6a', any],
  ],
  [OLD.F212b]: [
    ['L9-4.3c', t('two-sided')],
    ['L9-4.3b', t('negative')],
    ['L9-4.3a', any],
  ],
  [OLD.F42]: [
    ['L9-3.2b', t('negative numbers')],
    ['L9-3.2a', t('estimate', 'estimation')],
    ['L8-4.2b', t('related products', 'equivalent calculation', 'between 0 and 1', 'ordering')],
    ['L8-4.2a', any],
  ],
  [OLD.F43]: [
    ['L9-3.2b', t('negative numbers')],
    ['L9-3.2a', t('estimation', 'rounding')],
    ['L8-4.3b', t('size of answer')],
    ['L8-4.3a', any],
  ],
  [OLD.F56]: [
    ['L8-5.3a', t('perpendicular bisector')],
    ['L8-5.3b', t('angle bisector')],
    ['L8-5.3c', s(/three sides|SSS/i)],
    ['L8-5.3d', t('triangles')],
    ['L8-5.3a', any],
  ],
  [OLD.F56b]: [
    ['L9-5.4c', t('polygons')],
    ['L8-5.3e', t('perpendicular from a point', 'perpendicular at a point', 'hypotenuse')],
    ['L9-5.4b', s(/45/)],
    ['L9-5.4a', any],
  ],
  [OLD.F61]: [
    ['L8-6.1d', t('grouped data', 'class boundaries')],
    ['L8-6.1b', t('types of data', 'primary and secondary data')],
    ['L8-6.1c', t('tally charts', 'questionnaires', 'methods', 'data collection sheet', 'trial')],
    ['L9-6.1a', t('prediction', 'generalisation', 'reliability')],
    ['L8-6.1a', any],
  ],
  [OLD.F62]: [
    ['L8-6.2c', t('systematic sampling')],
    ['L8-6.2b', t('random numbers', 'random sample')],
    ['L8-6.2d', t('advantages and disadvantages', 'choosing a method', 'bias', 'representative')],
    ['L8-6.2a', any],
  ],
  [OLD.F63]: [
    ['L9-6.2c', t('proportional sample')],
    ['L9-6.2b', t('biased questions')],
    ['L9-6.2d', t('misleading graphs', 'valid conclusions')],
    ['L9-6.2a', any],
  ],
  [OLD.F71]: [
    ['L9-8.1b', t('recurring to fraction')],
    ['L9-8.1a', t('terminating decimals', 'prime factors')],
    ['L8-7.1b', t('recurring decimals', 'dot notation')],
    ['L8-7.1a', any],
  ],
  [OLD.F79]: [
    ['L8-7.5a', t('dividing')],
    ['L8-7.6c', t('distributive law')],
    ['L8-7.6b', t('reorder', 'cancelling')],
    ['L8-7.6a', any],
  ],
  [OLD.F79b]: [
    ['L9-8.2a', t('order of operations')],
    ['L9-8.5b', s(/decimal or (a )?fraction|which is easier|choose/i)],
    ['L9-8.5a', any],
  ],
  [OLD.F81]: [
    ['L8-8.1a', t('symmetry')],
    ['L8-8.1c', t('hierarchy')],
    ['L8-8.1b', any],
  ],
  [OLD.F82]: [
    ['L8-8.2d', t('semicircle', 'quarter circle', 'perimeter')],
    ['L8-8.2c', t('working backwards')],
    ['L8-8.2a', t('parts of a circle', 'pi')],
    ['L8-8.2b', any],
  ],
  [OLD.F83]: [
    ['L9-7.2a', t('compound shapes')],
    ['L9-7.1c', t('semicircle', 'quarter circle')],
    ['L9-7.1b', t('in terms of pi', 'inverse')],
    ['L8-8.2b', t('circumference')],
    ['L9-7.1a', any],
  ],
  [OLD.F84]: [
    ['L9-14.3a', t('symmetry')],
    ['L8-8.3c', t('scale drawing')],
    ['L8-8.3b', t('plans and elevations')],
    ['L8-8.3a', any],
  ],
  [OLD.F91]: [
    ['L8-9.2a', t('patterns', 'triangular numbers')],
    ['L9-9.1b', t('square numbers', 'squares', 'cubes', 'working backwards')],
    ['L9-9.1a', t('linear sequences', 'non-linear sequences')],
    ['L8-9.1b', t('two-step rule')],
    ['L8-9.1a', any],
  ],
  [OLD.F93]: [
    ['L9-9.2a', t('decreasing', 'fractions', 'decimals')],
    ['L8-9.3c', s(/is .* (a term|in the sequence)|term of the sequence\?/i)],
    [
      'L8-9.3b',
      s(
        /find (the|an expression for the) nth term|write (down )?the nth term|nth term of (the|this) sequence/i,
      ),
    ],
    ['L8-9.3a', any],
  ],
  [OLD.F93b]: [
    ['L9-9.2b', t('quadratic', 'differences')],
    ['L9-9.2c', any],
  ],
  [OLD.F94]: [
    ['L9-9.3a', t('powers', 'squares')],
    ['L8-9.4b', t('inverse')],
    ['L8-9.4c', t('writing functions', 'two pairs')],
    ['L8-9.4a', any],
  ],
  [OLD.G1]: [
    ['L9-10.1a', t('two unknowns')],
    ['L8-11.1a', t('writing functions')],
    ['L8-11.1b', any],
  ],
  [OLD.G2]: [
    ['L9-10.2a', t('intercepts')],
    ['L9-10.2b', t('curves')],
    ['L8-11.2b', t('horizontal and vertical lines')],
    ['L8-11.2c', t('real-life graphs', 'conversion graphs')],
    ['L8-11.2a', any],
  ],
  [OLD.G3]: [
    ['L9-10.3a', t('rearranging')],
    [
      'L8-11.3b',
      t(
        'reading m and c',
        'y-intercept',
        'equation of a line',
        'parallel lines',
        'intercepts',
        'sketching',
      ),
    ],
    ['L8-11.3a', any],
  ],
  [OLD.G4]: [
    ['L9-10.4b', t('speed-time graphs')],
    ['L9-10.4a', t('crossing point', 'comparing journeys')],
    [
      'L8-11.4d',
      t('filling containers', 'graph from a story', 'linear and non-linear', 'misleading graphs'),
    ],
    ['L8-11.4c', t('cost graphs', 'conversion graphs', 'equation of a line', 'y-intercept')],
    ['L8-11.4b', t('speed', 'gradient as a rate', 'rates', 'rate of change')],
    ['L8-11.4a', any],
  ],
  [OLD.P1]: [
    ['L9-13.1a', t('scale drawings')],
    ['L8-14.1b', t('back bearing', 'back bearings')],
    ['L8-14.1a', any],
  ],
  [OLD.P9]: [
    ['L9-13.4b', t('area', 'perimeter')],
    [
      'L9-13.4a',
      t('fractional scale factor', 'find the centre', 'describe', 'centre of enlargement'),
    ],
    ['L8-14.6a', any],
  ],
  [OLD.V4]: [
    ['L9-14.1a', t('trapezium', 'compound shapes', 'compound shape', 'prism')],
    ['L8-15.3b', t('missing length')],
    ['L8-15.3a', any],
  ],
  [OLD.V4b]: [['L9-14.1b', any]],
  [OLD.V5]: [
    ['L9-14.2a', t('cylinders', 'cylinder')],
    ['L8-15.4b', t('pyramids', 'pyramid')],
    ['L8-15.4a', any],
  ],
  [OLD.D9]: [
    ['L9-15.2a', t('scatter graph', 'correlation')],
    ['L8-16.3a', t('stem-and-leaf', 'key')],
    ['L8-16.4a', t('pie charts', 'proportion')],
    ['L8-16.1a', t('frequency diagrams')],
    ['L8-16.5b', t('misleading graphs')],
    ['L9-15.5a', t('two sets of data', 'compound bar chart')],
    ['L8-16.5a', any],
  ],
};

// Could a mixed old video (both books in one) also be a Learner 8 recap? Read scene by scene
// against the Learner 8 section. a: usable as it is; b: usable cut after scene `cut` (a clean
// scene boundary in the same recording, no new recording); c: Learner 8 needs a new video.
// A classification only: no mixed video is placed under Learner 8 until the owner decides.
export const RECAP_L8_CHECK = {
  [OLD.F21]: {
    cls: 'c',
    why: 'Learner 9 ideas (linear or not, powers, several letters) are scenes 5 and 6 in the middle, and the ending uses them.',
  },
  [OLD.F210]: {
    cls: 'b',
    cut: 5,
    why: 'Scenes 6 and 7 (fractions, the unknown on both sides) are Learner 9 only; scenes 1 to 5 are the Learner 8 section.',
  },
  [OLD.F42]: {
    cls: 'a',
    why: 'The Learner 9 part (negative decimals, estimating) applies Learner 8 sign rules and the estimate the Learner 8 book itself uses.',
  },
  [OLD.F43]: {
    cls: 'a',
    why: 'The Learner 9 part (negative numbers, estimate and round) is light and built on Learner 8 skills.',
  },
  [OLD.F56b]: {
    cls: 'b',
    cut: 4,
    why: 'Scenes 2 to 4 (perpendiculars, the right-angled triangle) are Learner 8; scenes 5 to 7 (60°, 30°, 45°, polygons) are Learner 9.',
  },
  [OLD.F61]: {
    cls: 'a',
    why: 'Both books teach the same plan, collect and sort cycle; the Learner 9 extra (inference from a sample) is short.',
  },
  [OLD.F71]: {
    cls: 'b',
    cut: 5,
    why: 'Scenes 6 and 7 (which fractions terminate, 0.9 recurring) are Learner 9; scenes 1 to 5 are the Learner 8 section.',
  },
  [OLD.F84]: {
    cls: 'b',
    cut: 6,
    why: 'Scene 7 (planes of symmetry) and the prism shortcut of scene 8 are Learner 9; scenes 1 to 6 are Learner 8.',
  },
  [OLD.F91]: {
    cls: 'c',
    why: 'Learner 9 ideas (linear or not, rules with squares) are scenes 4 and 5 in the middle, and the riddle ending uses them.',
  },
  [OLD.F93]: {
    cls: 'a',
    why: 'The Learner 9 part (sequences that go down, fractions) is the same nth-term method on other numbers.',
  },
  [OLD.F94]: {
    cls: 'b',
    cut: 6,
    why: 'Scene 7 (machines with powers) is Learner 9; scenes 1 to 6 are the Learner 8 section.',
  },
  [OLD.G1]: {
    cls: 'c',
    why: 'Scene 5 (two unknowns) is Learner 9 and sits between Learner 8 scenes; no clean cut.',
  },
  [OLD.G2]: {
    cls: 'c',
    why: 'Learner 9 ideas (two intercepts in scene 5, a curve in scene 7) are spread through the video.',
  },
  [OLD.G3]: {
    cls: 'b',
    cut: 5,
    why: 'Scene 6 (rearranging) is Learner 9; a cut after scene 5 loses the boots ending but keeps the whole Learner 8 method.',
  },
  [OLD.G4]: {
    cls: 'b',
    cut: 4,
    why: 'Scenes 5 and 7 (crossing lines, speed-time) are Learner 9; scenes 1 to 4 are the Learner 8 section.',
  },
  [OLD.P1]: {
    cls: 'b',
    cut: 5,
    why: 'Scenes 6 and 7 (scale drawing, measuring back) are the Learner 9 section; scenes 1 to 5 are Learner 8.',
  },
  [OLD.P9]: {
    cls: 'b',
    cut: 5,
    why: 'Scenes 6 and 7 (scale factor one half, perimeter and area) are not Learner 8; scenes 1 to 5 are.',
  },
  [OLD.V4]: {
    cls: 'a',
    why: 'The Learner 9 part (prisms of any cross-section) uses the very formula the Learner 8 section teaches.',
  },
  [OLD.V5]: {
    cls: 'b',
    cut: 5,
    why: 'Scenes 6 to 8 (the cylinder) are Learner 9; scenes 1 to 5 (prism, pyramid, the wrong height) are Learner 8.',
  },
  [OLD.D9]: {
    cls: 'c',
    why: 'Learner 9 scatter graphs (scene 5) sit between Learner 8 scenes; no clean cut.',
  },
};

// The lab tab each lesson opens (the id of a tab button in the old lab, which is never edited).
// A lesson whose recap's lab has no tab for its topic opens the whole lab. docs/adr/0112.
export const LAB_TABS = {
  [OLD.F14]: {
    'L8-1.4a': 'tab-powers',
    'L8-1.4b': 'tab-multiply',
    'L8-1.4c': 'tab-divide',
    'L9-1.3b': 'tab-multiply',
  },
  [OLD.F210]: {
    'L8-2.5a': 'tab-balance',
    'L8-2.5c': 'tab-build',
    'L9-4.1a': 'tab-both',
    'L9-4.1b': 'tab-fractions',
  },
  [OLD.F212]: { 'L8-2.6a': 'tab-signs', 'L8-2.6b': 'tab-ints' },
  [OLD.F212b]: { 'L9-4.3a': 'tab-solve', 'L9-4.3b': 'tab-flip' },
  [OLD.F43]: { 'L8-4.3a': 'tab-scale', 'L8-4.3b': 'tab-size' },
  [OLD.F61]: { 'L8-6.1b': 'tab-types', 'L8-6.1c': 'tab-tally', 'L8-6.1d': 'tab-classes' },
  [OLD.F62]: {
    'L8-6.2a': 'tab-size',
    'L8-6.2b': 'tab-random',
    'L8-6.2c': 'tab-system',
    'L8-6.2d': 'tab-bias',
  },
  [OLD.F71]: { 'L8-7.1a': 'tab-divide', 'L8-7.1b': 'tab-cycle', 'L9-8.1a': 'tab-denom' },
  [OLD.F81]: { 'L8-8.1a': 'tab-symmetry', 'L8-8.1b': 'tab-sides' },
  [OLD.F82]: { 'L8-8.2a': 'tab-parts', 'L8-8.2b': 'tab-formula', 'L8-8.2d': 'tab-shapes' },
  [OLD.G1]: { 'L8-11.1a': 'tab-forms', 'L8-11.1b': 'tab-solve' },
  [OLD.G2]: {
    'L8-11.2a': 'tab-scale',
    'L8-11.2b': 'tab-lines',
    'L8-11.2c': 'tab-real',
    'L9-10.2a': 'tab-cross',
  },
  [OLD.G3]: { 'L8-11.3a': 'tab-rise', 'L8-11.3b': 'tab-mc' },
  [OLD.G4]: {
    'L8-11.4a': 'tab-trip',
    'L8-11.4b': 'tab-trip',
    'L8-11.4c': 'tab-cost',
    'L8-11.4d': 'tab-fill',
    'L9-10.4a': 'tab-two',
  },
  [OLD.P9]: { 'L8-14.6a': 'tab-rays', 'L9-13.4a': 'tab-centre', 'L9-13.4b': 'tab-area' },
  [OLD.V4]: { 'L8-15.3a': 'tab-tri', 'L8-15.3b': 'tab-missing', 'L9-14.1a': 'tab-any' },
};
