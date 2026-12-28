// The difference rule of the content check (docs/adr/0119): a numeric question that asks for a
// difference ("How many more players…?", "How much greater is…?") lists the word it asks with in
// `answer_key.comparatives`, so that a child who types the question's own word ("4 more players",
// "12 cm^2 greater") is not marked wrong. keys.mjs calls it for each pack and unit test.
//
// Which stems ask for a difference, read in one sentence at a time:
// - "how many more", "how much greater": the word comes straight after;
// - "how many cm^2 greater", "how many minutes longer": a unit of measure stands between, or for
//   more, fewer and less any unit of the key ("how many players more");
// - "by how many goals per match is the higher mean bigger": "by how", and the first such word
//   that does not name a thing ("the higher mean").
// Anything else that holds such a word does not ask for a difference: "how many students took
// fewer than 20 photos", "on how many days did A have more visitors than B", "the shorter side".
// "How many times bigger" asks for a multiplier and must not have the field.

import { COMPARATIVE_WORDS } from '../../packages/shared/src/marking/comparative.ts';
import { hasOtherUnits } from '../../packages/shared/src/marking/equal-units.ts';
import { normaliseUnit } from '../../packages/shared/src/marking/text.ts';
import { MONEY_UNITS } from '../../packages/shared/src/lesson-pack/course-rules.ts';

/**
 * Words the engine does not read, each with the ones a key lists in its place. The word itself goes
 * into `units` ("larger", "m^2 larger"), the one way the engine takes it.
 */
const NOT_READ = {
  larger: ['bigger', 'greater'],
  thicker: ['more'],
  thinner: ['less'],
  warmer: ['higher', 'more'],
  hotter: ['higher', 'more'],
  cooler: ['lower', 'less'],
  colder: ['lower', 'less'],
};
/** Words that say "less" of something; every other one says "more". */
const DOWN = new Set(
  'fewer less shorter lower lighter younger smaller slower cheaper earlier narrower'.split(' '),
);
const SIZE = ['greater', 'bigger'];

const WORDS = [...COMPARATIVE_WORDS, ...Object.keys(NOT_READ)];
const WORD = `(${WORDS.join('|')})\\b`;
const STRAIGHT = new RegExp(`\\bhow (?:many|much) ${WORD}`);
const AFTER_UNIT = new RegExp(`\\bhow (?:many|much) ((?:\\S+ ){1,3}?)${WORD}`);
const BY_HOW = new RegExp(`\\bby how (?:many|much)\\b.*?(?<!\\bthe )\\b${WORD}`);

const OTHER_MEASURES = new Set(
  [...MONEY_UNITS, 'pound', 'years', 'months', 'weeks', '%', 'percent', '°', 'degrees', '°C'].map(
    normaliseUnit,
  ),
);
const isMeasure = (unit) => hasOtherUnits([unit]) || OTHER_MEASURES.has(normaliseUnit(unit));

/** The stem's sentences in small letters, without Markdown stars and dollar signs. */
function sentences(stem) {
  return stem
    .replace(/[*$]/g, '')
    .toLowerCase()
    .split(/[.?!](?=\s|$)|\n/)
    .map((sentence) => sentence.replace(/,/g, '').replace(/\s+/g, ' ').trim());
}

/** The word a stem asks for a difference with (`more`, `greater`, `larger`), or null. */
export function differenceWord(stem, units = []) {
  const listed = new Set(units.map((unit) => normaliseUnit(unit)));
  for (const sentence of sentences(stem)) {
    const straight = STRAIGHT.exec(sentence) ?? BY_HOW.exec(sentence);
    if (straight) return straight[1];
    const after = AFTER_UNIT.exec(sentence);
    if (!after) continue;
    const unit = after[1].trim().replace(/^(?:hundred|thousand|million) /, '');
    const counts = ['more', 'fewer', 'less'].includes(after[2]) && listed.has(normaliseUnit(unit));
    if (isMeasure(unit) || counts) return after[2];
  }
  return null;
}

/** The words a key may list for a stem that asks with `word`: itself and what says the same. */
function sameWay(word) {
  const read = NOT_READ[word] ?? [word];
  const further = ['further', 'farther'].includes(word) ? ['further', 'farther'] : [];
  const size = read.some((w) => SIZE.includes(w)) ? SIZE : [];
  const plain = DOWN.has(read[0]) || read.includes('less') ? ['less', 'fewer'] : ['more'];
  return new Set([...read, ...further, ...size, ...plain]);
}

/** What is wrong with the `comparatives` of one question, as problems that name it. */
export function differenceProblems(question) {
  if (question.type !== 'numeric') return [];
  const { units = [], comparatives } = question.answer_key ?? {};
  const word = differenceWord(question.stem_md ?? '', units);
  const at = `${question.ref}.answer_key`;
  if (word === null)
    return comparatives
      ? [`${at}.comparatives: the question does not ask for a difference; take the field out`]
      : [];
  const wanted = NOT_READ[word] ?? [word];
  if (!wanted.some((w) => comparatives?.includes(w)))
    return [
      `${at}: the question asks for a difference ("${word}"); add "comparatives": ["${wanted[0]}"], so that an answer with that word is not refused (docs/adr/0119)`,
    ];
  const problems = [];
  const said = new Set(
    (question.stem_md.toLowerCase().match(/[a-z]+/g) ?? []).concat(...sameWay(word)),
  );
  const strange = comparatives.filter((w) => !said.has(w));
  if (strange.length > 0)
    problems.push(`${at}.comparatives: the question does not say ${strange.join(', ')}`);
  const holds = (unit, words) =>
    unit
      .toLowerCase()
      .split(/\s+/)
      .some((w) => words.includes(w));
  if (NOT_READ[word] && !units.some((unit) => holds(unit, [word])))
    problems.push(
      `${at}.units: the marking does not read "${word}" as a comparative word; list it as a unit too, alone and with the unit`,
    );
  const inUnits = units.filter((unit) => holds(unit, COMPARATIVE_WORDS));
  if (inUnits.length > 0)
    problems.push(
      `${at}.units: a comparative word is not a unit; "comparatives" reads it, so take out ${inUnits.map((u) => `"${u}"`).join(', ')}`,
    );
  return problems;
}
