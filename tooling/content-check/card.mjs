// The revision card rule (docs/CONTENT_AGENT_BRIEF.md, section 7; the owner's rule of 20
// December): a lesson's notes are a one-screen card for the night before the exam, so long notes
// cannot come back. Empty notes pass (a lesson may have none yet); anything else must be a card.
//
// - A one-topic lesson: `## Remember`, `## Key points`, `## Example`, `## Watch out`, in order.
// - A recap item (it covers several lessons): `## Remember` (one bullet per covered topic),
//   `## Key formulas` only when the topics have formulas, `## Watch out`.
// Both: 60 to 120 words (a `$...$` formula is one word, headings and pictures none), at most one
// display formula and one picture, and an inline formula with an operator or a relation wrapped
// in braces, `${3x = 15}$`, so the phone never breaks it across two lines.

import { cardParts } from '../../packages/shared/src/notes-card.ts';

export const CARD_WORDS = { min: 60, max: 120 };
const LESSON_PARTS = ['Remember', 'Key points', 'Example', 'Watch out'];
const LIMITS = { Remember: 30, Example: 40, 'Watch out': 25, bullet: 20, recapLine: 25 };
const LIST = /^\s*([-*+]|\d+[.)])\s/;
const BULLET = /^\s*[-*+]\s/;

/** Words as a reader counts them: a formula is one word; a picture, a heading mark none. */
export function cardWords(text) {
  const t = text
    .replace(/\$\$[\s\S]*?\$\$/g, ' M ')
    .replace(/\$[^$]+\$/g, ' M ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/[*_#>-]/g, ' ');
  return t.split(/\s+/).filter((w) => /[\p{L}\p{N}✓]/u.test(w)).length;
}

/**
 * The parts of a card, cut at its `##` headings by the apps' own rule (cardParts of
 * packages/shared), and what is wrong with its shape.
 */
function parts(md, kind) {
  const problems = [];
  const body = new Map();
  for (const part of cardParts(md, kind)) {
    if (part.heading === null) {
      problems.push('text before the first heading');
      continue;
    }
    if (body.has(part.heading)) problems.push(`"${part.heading}" twice`);
    body.set(part.heading, part.md);
  }
  for (const line of md.split('\n')) {
    const heading = /^(#{1,6})\s+/.exec(line.trim());
    if (heading && (heading[1] !== '##' || !/^##\s/.test(line)))
      problems.push(`only ## headings: "${line.trim()}"`);
  }
  return { body, problems };
}

const lines = (text) => text.split('\n').filter((l) => l.trim());

/** An inline formula with an operator or relation between two terms must sit in braces. */
export function unbracedFormulas(md) {
  const out = [];
  const inline = md.replace(/\$\$[\s\S]*?\$\$/g, ' ');
  for (const m of inline.matchAll(/\$([^$]+)\$/g)) {
    const tex = m[1].trim();
    if (tex.startsWith('{') && tex.endsWith('}')) continue;
    const relation = /[\w)}\]]\s*(=|<|>|\\(le|ge|leq|geq|ne|neq|approx)\b)\s*[\w({\\-]/.test(tex);
    const operator = /[\w)}\]]\s*(\+|-|\\times|\\div|\\pm)\s*[\w({\\]/.test(tex);
    if (relation || operator) out.push(`wrap the formula in braces: \${${tex}}$`);
  }
  return out;
}

function common(md, body) {
  const problems = [];
  const total = [...body.values()].reduce((n, v) => n + cardWords(v), 0);
  if (total < CARD_WORDS.min || total > CARD_WORDS.max)
    problems.push(`${total} words; a card has ${CARD_WORDS.min} to ${CARD_WORDS.max}`);
  if ((md.match(/\$\$/g) ?? []).length > 2) problems.push('more than one display formula');
  if ((md.match(/!\[/g) ?? []).length > 1) problems.push('more than one picture');
  problems.push(...unbracedFormulas(md));
  return { problems, total };
}

function oneLine(body, name, limit, problems) {
  const text = body.get(name) ?? '';
  if (lines(text).length !== 1) problems.push(`${name}: one line, found ${lines(text).length}`);
  if (cardWords(text) > limit) problems.push(`${name}: ${cardWords(text)} words, limit ${limit}`);
  if (LIST.test(text)) problems.push(`${name}: no list here`);
}

function lessonProblems(body) {
  const problems = [];
  for (const name of ['Remember', 'Example']) {
    const text = body.get(name) ?? '';
    if (cardWords(text) > LIMITS[name])
      problems.push(`${name}: ${cardWords(text)} words, limit ${LIMITS[name]}`);
    if (lines(text).some((l) => LIST.test(l))) problems.push(`${name}: no list here`);
  }
  if (lines(body.get('Example') ?? '').length > 3) problems.push('Example: more than 3 lines');
  oneLine(body, 'Watch out', LIMITS['Watch out'], problems);
  const key = lines(body.get('Key points') ?? '');
  const bullets = key.filter((l) => BULLET.test(l));
  if (bullets.length < 3 || bullets.length > 5)
    problems.push(`Key points: ${bullets.length} bullets, need 3 to 5`);
  if (bullets.length !== key.length) problems.push('Key points: bullets only');
  for (const b of bullets)
    if (cardWords(b) > LIMITS.bullet)
      problems.push(`Key point over ${LIMITS.bullet} words: "${b.trim().slice(0, 50)}"`);
  return problems;
}

function recapProblems(body, covers) {
  const problems = [];
  const remember = lines(body.get('Remember') ?? '');
  const bullets = remember.filter((l) => BULLET.test(l));
  if (bullets.length !== remember.length) problems.push('Remember: one bullet per topic, only');
  const want = Math.min(Math.max(covers, 1), 5);
  if (bullets.length < want || bullets.length > 5)
    problems.push(`Remember: ${bullets.length} lines, need ${want} to 5 (one per covered topic)`);
  for (const b of bullets)
    if (cardWords(b) > LIMITS.recapLine)
      problems.push(`Remember line over ${LIMITS.recapLine} words: "${b.trim().slice(0, 50)}"`);
  if (body.has('Key formulas')) {
    const f = lines(body.get('Key formulas'));
    if (f.length < 1 || f.length > 3) problems.push('Key formulas: 1 to 3 lines');
    if (f.some((l) => !l.includes('$'))) problems.push('Key formulas: formulas only');
  }
  oneLine(body, 'Watch out', LIMITS['Watch out'], problems);
  return problems;
}

/**
 * The problems of a pack's notes as a revision card, and its word count. `lesson` is the pack's
 * `lesson` object: its `kind` picks the card, its `covers` the recap's number of topics.
 */
export function cardProblems(lesson) {
  const md = (lesson?.notes_md ?? '').trim();
  if (md === '') return { problems: [], words: 0 };
  const recap = (lesson.kind ?? 'lesson') === 'recap';
  const { body, problems } = parts(md, recap ? 'recap' : 'lesson');
  const names = [...body.keys()];
  const wanted = recap
    ? ['Remember', ...(body.has('Key formulas') ? ['Key formulas'] : []), 'Watch out']
    : LESSON_PARTS;
  if (names.join('|') !== wanted.join('|'))
    problems.push(
      `headings must be ${wanted.join(', ')}, in this order; found ${names.join(', ')}`,
    );
  const shared = common(md, body);
  problems.push(...shared.problems);
  problems.push(
    ...(recap ? recapProblems(body, lesson.covers?.length ?? 1) : lessonProblems(body)),
  );
  return { problems, words: shared.total };
}
