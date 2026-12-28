// The counted-thing rule of the content check (review of 28 December 2026): a numeric question that
// asks "How many songs fit…?" or "How many metres are there…?" takes the number with that word
// ("4000 songs", "1000000 metres"). Without the word in the key's `units` the marking tells the
// child that the unit is wrong. keys.mjs calls it for each pack and unit test.
//
// The rule reads the word from the question and marks the keyed number with it on the real engine,
// so it holds whatever way the key lets the word in (`units`, `comparatives`, `kind`).
//
// What is asked, read one sentence at a time, without a list of verbs or of nouns:
// - "how many" where it asks: it opens the sentence or follows a comma, a small word ("About how
//   many", "On how many", "By how many") or an order ("Work out how many"). In "The table shows
//   how many books each student read" it does not ask.
// - "what is the greatest number of", "find the number of".
// - The word is the first plural or unit of measure after it ("different group **sizes**",
//   "pairs of parallel sides"), with what belongs to it: "square metres", "kilometres per hour",
//   "faces and vertices". A small word before any plural ends the search: "How many of them",
//   "How many should be from Year 8". After "are" the word is what is counted: "How many are ducks?"
//
// Not read: a question that gives no word of its own ("How many of them…?"), "how many thousand
// pounds", a plural with no s that is not in PLURALS, and typed questions with an `exact` key.

import { keyedNumberText } from '../../packages/shared/src/lesson-pack/key-text.ts';
import { hasOtherUnits } from '../../packages/shared/src/marking/equal-units.ts';
import { mark } from '../../packages/shared/src/marking/index.ts';

const HOW_MANY =
  /(?:^|[,;:]|\b(?:about|roughly|approximately|exactly|altogether|by|in|on|after|for|to|from|at|with|into|and|so|then|work out|find|calculate|estimate|write down|write|give|say)) *how many (.+)/i;
const NUMBER_OF =
  /(?:\bwhat (?:is|was|are|will be)|^(?:work out|find|calculate|estimate|write down|give)) the (?:[a-z]+ ){0,2}?number of (.+)/i;

/** Plurals with no s at the end. */
const PLURALS = new Set('children people men women vertices dice sheep mice feet teeth'.split(' '));
/** Units written the same for one and for many, that the table of equal units does not hold. */
const SHORT_UNITS = new Set(['lb', '°', '°C', '%']);
/** Words that end the search when no plural came before them. */
const SMALL = new Set(
  'a an the of to in on at by from for with and or than is are was were be been do does did has have had can could will would shall should must may might this these those that its his as each every it he she they we you there thousand hundred million'.split(
    ' ',
  ),
);

const isUnit = (word) => SHORT_UNITS.has(word) || hasOtherUnits([word]);
const isPlural = (word) =>
  PLURALS.has(word.toLowerCase()) || (/^[a-z-]{3,}s$/i.test(word) && !/(?:ss|us|is)$/i.test(word));

/** The stem's sentences without Markdown stars, dollar signs and line breaks inside them. */
function sentences(stem) {
  return stem
    .replace(/\\mu(?![a-z])/g, 'μ')
    .replace(/\\(?:text|mathrm)|\\[,;! ]|[${}*]/g, '')
    .split(/[.?!](?=\s|$)|\n\s*\n|\n(?=\s*[-*\d])/)
    .map((sentence) => sentence.replace(/\s+/g, ' ').trim());
}

/** The word a question counts, read from what follows "how many"; null when it gives none. */
function thingIn(rest) {
  const words = rest.split(' ');
  if (/^(?:are|were)$/i.test(words[0])) words.shift();
  for (const [i, raw] of words.entries()) {
    const word = raw.replace(/[,;:)]+$/, '');
    if (SMALL.has(word.toLowerCase())) return null;
    if (!isPlural(word) && !isUnit(word)) {
      if (word !== raw) return null;
      continue;
    }
    const power = /^(?:square|cubic)$/i.test(words[i - 1] ?? '') ? `${words[i - 1]} ` : '';
    if (word !== raw) return power + word;
    const next = (words[i + 2] ?? '').replace(/[,;:)]+$/, '');
    if (/^per$/i.test(words[i + 1] ?? '') && next) return `${power}${word} per ${next}`;
    if (/^and$/i.test(words[i + 1] ?? '') && isPlural(next)) return `${word} and ${next}`;
    return power + word;
  }
  return null;
}

/** What a stem asks the number of, one word or phrase for each time it asks: `songs`, `cm^2`. */
export function countedThings(stem) {
  const found = sentences(stem).flatMap((sentence) => {
    const asked = HOW_MANY.exec(sentence) ?? NUMBER_OF.exec(sentence);
    return (asked && thingIn(asked[1])) ?? [];
  });
  return [...new Set(found)];
}

/** The problem of a question whose key refuses its number with the question's own word. */
export function countedProblems(question) {
  if (question.type !== 'numeric') return [];
  const { answer_key: key, stem_md } = question;
  return countedThings(stem_md ?? '').flatMap((thing) => {
    const text = `${keyedNumberText(key)} ${thing}`;
    if (mark({ type: 'numeric', marks: 1, stem_md }, key, { text }).isCorrect) return [];
    const unit = hasOtherUnits([thing]) ? ' and "unit_asked": true (docs/adr/0148)' : '';
    return [
      `${question.ref}.answer_key: the question asks how many ${thing}, but "${text}" is marked wrong; add "${thing}" to "units"${unit}`,
    ];
  });
}
