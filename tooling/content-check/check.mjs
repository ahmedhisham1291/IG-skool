// Lesson text check (W47): every text a student sees in content/**/pack.json goes through the
// apps' own renderers, and the run fails on anything that would show broken.
//
//   node tooling/content-check/check.mjs            check every pack and caption file (CI)
//   node tooling/content-check/check.mjs --dump     also print every maths fragment, for review
//
// - Notes, stems, options and solutions are rendered by the web panel's renderer
//   (apps/web/src/ui/math-markdown-render.ts: markdown-it and KaTeX) and by the phone's reader
//   (apps/mobile/src/ui/math/markdown.ts) with KaTeX in strict mode: an error or a strict warning
//   fails, and so does any markup that would be shown literally (a `$`, `**`, a table pipe, a
//   heading mark), or a formula that the two apps cut differently.
// - Titles and the summary are shown as plain text by both apps, so they may hold no markup.
// - A few style rules catch maths that renders but reads wrong (see `mathStyle` and `textStyle`).
// - No option is empty, only its id or a bare letter, and no question is tagged with a school year
//   (W121). A single-choice question worth more than 1 mark is a warning, not a failure.
// - Nothing that stays leads to a withdrawn item (withdrawn.mjs, docs/adr/0129).
// - Every video/captions.vtt is WebVTT with cues in order, not overlapping, and slow enough to read;
//   a video-rich/captions.vtt the same but for the speed (docs/adr/0116).
// Node strips the types of the .ts files it imports (Node 22.18 or later).

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname, join, relative, resolve } from 'node:path';

import { parseMarkdown } from '../../apps/mobile/src/ui/math/markdown.ts';
import { renderMathMarkdown } from '../../apps/web/src/ui/math-markdown-render.ts';
import { splitNotes } from '../../packages/shared/src/images.ts';
import {
  rewritePackPictures,
  packPictureLinks,
} from '../../packages/shared/src/lesson-pack/pictures.ts';
import {
  CHAPTER_EXAM_SIZES,
  TRAINING_EXAM_SIZE,
  LESSON_MIN_QUIZ,
} from '../../packages/shared/src/lesson-pack/course-rules.ts';
import { groupSlots, poolReport } from '../../packages/shared/src/pools/index.ts';
import { cardProblems } from './card.mjs';
import { checksBeside, keyRuleProblems, noiseInText } from './keys.mjs';
import { checkWithdrawn } from './withdrawn.mjs';

const ROOT = resolve(import.meta.dirname, '../..');
const katex = createRequire(join(ROOT, 'apps/mobile/package.json'))('katex');

/** The phone's KaTeX options (apps/mobile/src/ui/math/html.ts), made strict for the check. */
function katexProblems(tex, display) {
  const warnings = [];
  try {
    katex.renderToString(tex, {
      displayMode: display,
      throwOnError: true,
      trust: false,
      maxSize: 20,
      maxExpand: 200,
      output: 'htmlAndMathml',
      strict: (code, message) => {
        warnings.push(`KaTeX warning ${code}: ${message}`);
        return 'ignore';
      },
    });
  } catch (error) {
    return [`KaTeX error: ${error instanceof Error ? error.message : 'unknown'}`];
  }
  return warnings;
}

/** Maths that renders but reads wrong. */
export function mathStyle(tex) {
  const out = [];
  if (/(?<![\^_])\*/.test(tex)) out.push('`*` for multiplication: use \\times');
  if (/\d\s*x\s*\d/.test(tex)) out.push('`x` between numbers: use \\times');
  if (/\^(?:\d{2}|[A-Za-z]{2})/.test(tex))
    out.push('an exponent of more than one character needs braces: 2^{10}');
  if (/\^-/.test(tex)) out.push('a negative exponent needs braces: 2^{-3}');
  if (/(?<!\\)\b(sqrt|frac|times|div|pm|cdot)\b/.test(tex))
    out.push('a command without its backslash');
  if (/[−–—×÷]/.test(tex)) out.push('a Unicode sign inside maths: use -, \\times or \\div');
  if (/\\left(?![.([|{\\])/.test(tex)) out.push('a \\left without a delimiter');
  return out;
}

/** Text outside maths that should be maths. */
export function textStyle(text) {
  const out = [];
  if (/(^|[\s(=])[-−–]\d/.test(text)) out.push('a negative number outside maths: write $-3$');
  if (/\d\s*[x×*]\s*\d/.test(text)) out.push('multiplication outside maths: write $3 \\times 4$');
  if (/\d\^/.test(text) || /\bsqrt\b/.test(text)) out.push('a power or root outside maths');
  return out;
}

/** What is left of markup in the phone's text runs: it would be shown as typed. */
function leftovers(text) {
  const out = [];
  if (text.includes('$'))
    out.push('a `$` shown as text (unbalanced maths or a currency sign: write \\$)');
  if (/\*\*|__/.test(text)) out.push('`**` or `__` shown as text');
  if (/^\s*\|.*\|\s*$/m.test(text) || /\|\s*-{3,}/.test(text))
    out.push('a table (the phone has none)');
  if (/^#{1,6}\s/m.test(text) || /^#{4,}/.test(text)) out.push('a heading mark shown as text');
  if (/!?\[[^\]]*\]\([^)]*\)/.test(text)) out.push('a link or picture shown as text');
  if (/^>\s/.test(text)) out.push('a quote mark shown as text');
  if (/\\[a-zA-Z]/.test(text)) out.push('a LaTeX command outside maths');
  if (/<[a-zA-Z/!]/.test(text)) out.push('something that looks like HTML');
  return out;
}

function inlineWalk(nodes, visit) {
  for (const n of nodes) {
    if (n.t === 'strong' || n.t === 'em') inlineWalk(n.c, visit);
    else visit(n);
  }
}

/** Every inline and display node the phone reads from one Markdown text. */
function phoneNodes(md) {
  const nodes = [];
  for (const b of parseMarkdown(md)) {
    if (b.t === 'math') nodes.push({ t: 'math', v: b.v, display: true });
    else if (b.t === 'list') for (const item of b.items) inlineWalk(item, (n) => nodes.push(n));
    else inlineWalk(b.c, (n) => nodes.push(n));
  }
  return nodes;
}

/** The maths sources the web panel cut, in order, from its MathML annotations or error elements. */
function webMaths(html) {
  const found = [];
  const re =
    /<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>|class="math-error"[^>]*>([\s\S]*?)<\/(?:code|pre)>/g;
  for (const m of html.matchAll(re)) {
    const raw = m[1] ?? m[2] ?? '';
    found.push(
      raw
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&amp;/g, '&')
        .trim(),
    );
  }
  return found;
}

const ENTITIES = { '&quot;': '"', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&#39;': "'" };

/**
 * The text the web panel shows from its own rendered HTML: a scan, character by character, that
 * drops every tag and every `<math>…</math>` element (each becomes `gap`), then decodes the five
 * entities the renderer writes, in one pass so `&amp;lt;` stays `&lt;`. An unclosed `<` is text.
 */
export function htmlText(html, gap = ' ') {
  let out = '';
  let i = 0;
  while (i < html.length) {
    if (html[i] !== '<') {
      out += html[i];
      i += 1;
      continue;
    }
    const mathEnd = html.startsWith('<math', i) ? html.indexOf('</math>', i) : -1;
    const end = mathEnd >= 0 ? mathEnd + '</math>'.length : html.indexOf('>', i) + 1;
    if (end <= 0) {
      out += html.slice(i);
      break;
    }
    out += gap;
    i = end;
  }
  return out.replace(/&(?:quot|amp|lt|gt|#39);/g, (e) => ENTITIES[e]);
}

/** The problems of one Markdown text, and the maths fragments in it. */
export function markdownProblems(md) {
  const problems = [];
  const fragments = [];
  const html = renderMathMarkdown(md);
  if (html.includes('math-error')) problems.push('the web panel cannot render a formula');
  const webText = htmlText(html);
  if (webText.includes('$')) problems.push('the web panel shows a `$` as text');
  if (/\*\*/.test(webText)) problems.push('the web panel shows `**` as text');

  const nodes = phoneNodes(md);
  for (const n of nodes) {
    if (n.t === 'math') {
      fragments.push(n.v);
      for (const p of [...katexProblems(n.v, n.display), ...mathStyle(n.v)])
        problems.push(`$${n.v}$: ${p}`);
    } else if (n.t === 'text') {
      for (const p of [...leftovers(n.v), ...textStyle(n.v)])
        problems.push(`"${n.v.trim().slice(0, 60)}": ${p}`);
    }
  }
  const phone = fragments.map((f) => f.trim()).join('\u0000');
  const web = webMaths(html).join('\u0000');
  if (phone !== web) problems.push('the phone and the web panel cut the maths differently');
  return { problems, fragments };
}

/** Plain text fields (titles, summary): both apps show them as typed. */
export function plainProblems(text) {
  return [...leftovers(text), ...textStyle(text)];
}

/** Every text of a pack a student sees, with its place in the file. */
export function packTexts(pack) {
  const plain = [['lesson.title', pack.lesson?.title]];
  if (pack.lesson?.summary !== undefined) plain.push(['lesson.summary', pack.lesson.summary]);
  if (pack.quiz) plain.push(['quiz.title', pack.quiz.title]);
  if (pack.exam) plain.push(['exam.title', pack.exam.title]);
  const md = [];
  const notes = pack.lesson?.notes_md;
  if (notes) {
    const { files } = packPictureLinks(notes);
    // Import names each picture by a new id; any id in the stored form will do here.
    const id = (i) => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}.png`;
    const names = Object.fromEntries(files.map((f, i) => [f, id(i)]));
    splitNotes(rewritePackPictures(notes, names)).forEach((s, i) => {
      if (s.t === 'text') md.push([`lesson.notes_md (part ${i + 1})`, s.v]);
    });
  }
  for (const q of pack.questions ?? []) {
    md.push([`${q.ref}.stem_md`, q.stem_md]);
    for (const o of q.options ?? []) md.push([`${q.ref}.options.${o.id}`, o.text_md]);
    if (q.solution_md) md.push([`${q.ref}.solution_md`, q.solution_md]);
  }
  (pack.lesson?.mistakes ?? []).forEach((m, i) => {
    for (const part of ['wrong_md', 'why_md', 'right_md'])
      md.push([`lesson.mistakes.${i}.${part}`, m[part]]);
  });
  return { plain, md };
}

/**
 * The owner's size rules for a lesson under content/ (docs/adr/0112): a one-topic lesson has a
 * quiz of at least LESSON_MIN_QUIZ questions (none while it is coming soon, docs/adr/0117) and no
 * exam: its exam questions go to its chapter's unit-test.json; a recap item has neither quiz nor
 * exam.
 */
export function assessmentProblems(pack) {
  const problems = [];
  if ((pack.lesson?.kind ?? 'lesson') === 'recap') {
    for (const kind of ['quiz', 'exam'])
      if (pack[kind]) problems.push(`a recap item has no ${kind}; its questions go to its lessons`);
    return problems;
  }
  if (pack.exam)
    problems.push(
      'a one-topic lesson has no exam (docs/adr/0112); its questions go to the chapter exam (unit-test.json)',
    );
  // A coming-soon lesson (docs/adr/0117) has no quiz or exam yet; the pack schema refuses one, so
  // a quiz of 1 or 2 questions is never published by marking its lesson coming soon.
  if (pack.lesson?.coming_soon === true) return problems;
  const marksOf = new Map((pack.questions ?? []).map((q) => [q.ref, q.marks ?? 1]));
  // A quiz shows one question per slot (docs/adr/0115): its size is its number of slots.
  const quizItems = poolItems(pack.quiz?.questions, marksOf);
  const quiz = groupSlots(quizItems).length;
  if (quiz < LESSON_MIN_QUIZ)
    problems.push(`the quiz has ${quiz} questions; a lesson needs at least ${LESSON_MIN_QUIZ}`);
  problems.push(...poolReport(quizItems, 'quiz').problems.map((p) => `quiz: ${p}`));
  return problems;
}

/** Quiz or exam items as the pool rules read them: ref, position, marks and slot. */
export function poolItems(items, marksOf) {
  return (items ?? []).map((item, position) => ({
    id: item.lesson ? `${item.lesson}/${item.ref}` : item.ref,
    position,
    marks: item.marks ?? marksOf.get(item.ref) ?? 1,
    slot: item.slot ?? null,
  }));
}

/**
 * The pool of a chapter exam (unit-test.json, docs/adr/0115): its items with their marks from the
 * unit's lesson packs (`packOf(folder)`) or its own questions. A slot needs equal marks and, once
 * the test uses slots, an alternative for every attempt, so that all of them ask different questions.
 */
export function unitTestPool(test, packOf, training = false) {
  const own = new Map((test.questions ?? []).map((q) => [q.ref, q.marks ?? 1]));
  const items = (test.items ?? []).map((item, position) => {
    const lessonMarks = item.lesson
      ? packOf(item.lesson)?.questions?.find((q) => q.ref === item.ref)?.marks
      : own.get(item.ref);
    return {
      id: item.lesson ? `${item.lesson}/${item.ref}` : item.ref,
      position,
      marks: item.marks ?? lessonMarks ?? 1,
      slot: item.slot ?? null,
    };
  });
  return poolReport(items, training ? 'trainingExam' : 'chapterExam');
}

const sizeText = (s) =>
  `${s.marks} marks, ${s.questions ? `${s.questions} questions, ` : ''}${s.time_limit_s} s (${s.time_limit_s / 60} minutes) and ${s.max_attempts} attempts`;

/**
 * A chapter exam has the one size of CHAPTER_EXAM_SIZES (CLAUDE.md, Product rules): its marks and its
 * questions a try (`marks` and `slots`, as unitTestPool counts them), its `time_limit_s` and its
 * `max_attempts`. A training exam, alone in its unit (`training`, docs/adr/0183), is the one
 * TRAINING_EXAM_SIZE, with any number of questions.
 */
export function unitTestSizeProblems(test, { marks, slots }, training = false) {
  const { time_limit_s, max_attempts } = test;
  const size = { marks, questions: slots, time_limit_s, max_attempts };
  const fits = (s) => Object.keys(s).every((k) => s[k] === size[k]);
  const [kind, name, sizes] = training
    ? ['training', 'TRAINING_EXAM_SIZE', [TRAINING_EXAM_SIZE]]
    : ['chapter', 'CHAPTER_EXAM_SIZES', CHAPTER_EXAM_SIZES];
  if (sizes.some(fits)) return [];
  return [
    `the ${kind} exam has ${sizeText(size)}; a ${kind} exam has ${sizes.map(sizeText).join(', or ')} (${name})`,
  ];
}

// A plain letter outside maths, optionally in brackets or with a dot: `a`, `(b)`, `C.`. Point
// labels are written `$A$` or `point A`.
const BARE_LETTER = /^\(?[A-Za-z]\)?\.?$/;
// A tag that names a school year (`year 9`, `Year-9`, `y9`, `yr 9`, `grade 9`, `year nine`): kids
// see tags, and a lesson's year is its folder, not a tag.
const YEAR_TAG =
  /^(?:year|yr|y|grade)[\s_-]*(?:0?\d|1[0-3]|seven|eight|nine|ten|eleven|twelve|thirteen)$/i;

/** Problems of the questions themselves: placeholder options and school-year tags (W121). */
export function questionProblems(questions) {
  const problems = [];
  for (const q of questions ?? []) {
    for (const o of q.options ?? []) {
      const text = (o.text_md ?? '').trim();
      if (text === '') problems.push(`${q.ref}.options.${o.id}: the option has no text`);
      else if (text.toLowerCase() === String(o.id).trim().toLowerCase())
        problems.push(`${q.ref}.options.${o.id}: the option's text is only its id`);
      else if (BARE_LETTER.test(text))
        problems.push(
          `${q.ref}.options.${o.id}: the option is a bare letter; write the choice itself (a point is $A$)`,
        );
    }
    for (const tag of q.tags ?? [])
      if (YEAR_TAG.test(String(tag).trim()))
        problems.push(`${q.ref}.tags: "${tag}" names a school year; kids see tags`);
  }
  return problems;
}

/** Warnings, not failures: a single-choice question worth more than 1 mark where it is used. */
export function questionWarnings(pack) {
  const warnings = [];
  const mcq = new Map(
    (pack.questions ?? []).filter((q) => q.type === 'mcq').map((q) => [q.ref, q.marks ?? 1]),
  );
  for (const [ref, marks] of mcq)
    if (marks > 1) warnings.push(`${ref}: a single-choice question worth ${marks} marks`);
  for (const kind of ['quiz', 'exam'])
    for (const item of pack[kind]?.questions ?? [])
      if (mcq.has(item.ref) && (item.marks ?? 0) > 1)
        warnings.push(
          `${item.ref}: a single-choice question worth ${item.marks} marks in the ${kind}`,
        );
  return warnings;
}

/** The texts of a unit-test.json (W66c): its title and its own questions. */
export function unitTestTexts(test) {
  const { md } = packTexts({ questions: test.questions ?? [] });
  return { plain: [['title', test.title]], md };
}

/** Most characters a second a caption may ask a student to read. */
export const MAX_CAPTION_CPS = 20;

const seconds = (t) => {
  const m = /^(?:(\d+):)?(\d{2}):(\d{2})\.(\d{3})$/.exec(t);
  return m
    ? Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000
    : NaN;
};

/** The problems of one WebVTT file. */
export function captionProblems(vtt, { speed = true } = {}) {
  const problems = [];
  const text = vtt.replace(/\r\n?/g, '\n');
  if (!/^(?:\uFEFF)?WEBVTT(?:[ \t].*)?\n/.test(text)) problems.push('does not start with WEBVTT');
  let previousEnd = 0;
  for (const block of text.split(/\n{2,}/).slice(1)) {
    if (block.trim() === '' || /^NOTE\b/.test(block)) continue;
    const lines = block.split('\n');
    const at = lines.findIndex((l) => l.includes('-->'));
    if (at < 0) {
      problems.push(`a cue without a time: "${block.slice(0, 40)}"`);
      continue;
    }
    const [from, to] = lines[at].split(/\s+-->\s+/).map((t) => seconds((t ?? '').split(/\s/)[0]));
    const words = lines
      .slice(at + 1)
      .join(' ')
      .trim();
    if (!(from < to)) problems.push(`a cue that ends before it starts: ${lines[at]}`);
    if (from < previousEnd - 0.0005)
      problems.push(`a cue that starts before the last one ends: ${lines[at]}`);
    if (words === '') problems.push(`an empty cue: ${lines[at]}`);
    if (/[<>]/.test(words)) problems.push(`markup in a cue: ${words.slice(0, 40)}`);
    if (speed && to > from && words.length / (to - from) > MAX_CAPTION_CPS)
      problems.push(`a cue too fast to read: "${words.slice(0, 40)}"`);
    previousEnd = Math.max(previousEnd, to);
  }
  return problems;
}

/** A lesson folder's pack.json, or null when the folder has none (read once, no check first). */
function readPack(folder) {
  try {
    return JSON.parse(readFileSync(join(folder, 'pack.json'), 'utf8'));
  } catch (error) {
    if (error?.code === 'ENOENT' || error?.code === 'ENOTDIR') return null;
    throw error;
  }
}

function contentFiles(dir, name) {
  const found = [];
  for (const entry of readdirSync(dir).sort()) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) found.push(...contentFiles(path, name));
    else if (entry === name) found.push(path);
  }
  return found;
}

function main() {
  const dump = process.argv.includes('--dump');
  let fragments = 0;
  let texts = 0;
  const failures = [];
  const warnings = [];
  for (const file of contentFiles(join(ROOT, 'content'), 'captions.vtt')) {
    texts += 1;
    // A rich video draws its captions in the picture as the voice takes them (docs/adr/0116):
    // its captions.vtt is a record of those times, so the reading speed is not checked there.
    const rich = basename(dirname(file)) === 'video-rich';
    const vtt = readFileSync(file, 'utf8');
    for (const p of captionProblems(vtt, { speed: !rich }))
      failures.push(`${relative(ROOT, file)}: ${p}`);
    for (const n of noiseInText(vtt))
      failures.push(
        `${relative(ROOT, file)}: floating-point noise (${n}): write the short decimal`,
      );
  }
  const packFiles = contentFiles(join(ROOT, 'content'), 'pack.json');
  const testFiles = contentFiles(join(ROOT, 'content'), 'unit-test.json');
  failures.push(...checkWithdrawn(ROOT, packFiles, testFiles));
  const files = [
    ...packFiles.map((f) => [f, packTexts]),
    ...testFiles.map((f) => [f, unitTestTexts]),
  ];
  for (const [file, textsOf] of files) {
    const where = relative(ROOT, file);
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    if (textsOf === packTexts) {
      for (const p of assessmentProblems(parsed)) failures.push(`${where}: ${p}`);
      // The revision card (card.mjs): notes are a one-screen card or nothing.
      for (const p of cardProblems(parsed.lesson).problems)
        failures.push(`${where} lesson.notes_md (revision card): ${p}`);
    }
    if (textsOf === unitTestTexts) {
      const training = !packFiles.some((f) => f.startsWith(`${dirname(file)}/`));
      const packOf = (folder) => readPack(join(dirname(file), folder));
      const report = unitTestPool(parsed, packOf, training);
      for (const p of report.problems) failures.push(`${where}: ${p}`);
      for (const p of unitTestSizeProblems(parsed, report, training))
        failures.push(`${where}: ${p}`);
      for (const w of report.warnings) warnings.push(`${where} ${w}`);
    }
    for (const p of questionProblems(parsed.questions)) failures.push(`${where} ${p}`);
    for (const w of questionWarnings(parsed)) warnings.push(`${where} ${w}`);
    const { plain, md } = textsOf(parsed);
    for (const p of keyRuleProblems(parsed, checksBeside(file), [...plain, ...md]))
      failures.push(`${where} ${p}`);
    for (const [field, text] of plain) {
      texts += 1;
      for (const p of plainProblems(text ?? '')) failures.push(`${where} ${field}: ${p}`);
    }
    for (const [field, text] of md) {
      texts += 1;
      const result = markdownProblems(text);
      fragments += result.fragments.length;
      if (dump) for (const f of result.fragments) console.log(`${where} ${field}\t${f}`);
      for (const p of result.problems) failures.push(`${where} ${field}: ${p}`);
    }
  }
  for (const w of warnings) console.log(`warning: ${w}`);
  for (const f of failures) console.error(f);
  console.log(
    `content-check: ${texts} texts and ${fragments} maths fragments, ${failures.length} problem(s), ${warnings.length} warning(s)`,
  );
  if (failures.length > 0) process.exit(1);
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) main();
