// The content of a pull request against what main has already published (W214, docs/adr/0120).
// The CI dry run imports nothing, and a fresh database would accept every pack anyway; but the
// database keeps a question in quizzes or in exams, never both (check_question_kind, 23514), and
// a published exam takes no question whose answer may have been shown (check_exam_key_revealed,
// IG001). Both bite only against rows an earlier publish run made: #343 moved questions of the
// published chapter exam into quizzes, and the shared run failed. `stateOf` reads one content
// tree the way the publish tool does; `compareStates` names what a publish of `head` after
// `base` would be refused.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { isLessonItem, parseUnitTest } from '@ig-skool/shared';
import { discover } from './lessons.mjs';
import { readLesson } from './publish.mjs';
import { readUnitTest, unitsOf } from './unit-tests.mjs';

const fileOf = (key, name) => `content/${key}/${name}`;
function addMember(members, question, member) {
  const list = members.get(question) ?? [];
  list.push(member);
  members.set(question, list);
}

/**
 * One content tree as the publish run sees it: for each lesson question (`<lesson key>#<ref>`)
 * the quizzes and exams that hold it. A lesson or unit test the publish tool refuses holds
 * nothing (it never reaches the database; the dry run reports it).
 */
export async function stateOf(contentDir, config) {
  const lessons = discover(contentDir);
  const state = { lessons: 0, units: 0, members: new Map() };
  for (const lesson of lessons) {
    const file = fileOf(lesson.key, 'pack.json');
    let request;
    try {
      // The key check is for what is about to be published; with it, every new key rule would hide
      // the lessons of `base` that are older than the rule from this comparison.
      request = await readLesson(lesson, config, { checkKeys: false });
    } catch {
      continue;
    }
    const pack = JSON.parse(request.pack_text);
    state.lessons += 1;
    for (const kind of ['quiz', 'exam'])
      for (const item of pack[kind]?.questions ?? [])
        addMember(state.members, `${lesson.key}#${item.ref}`, {
          kind,
          id: `${lesson.key}:${kind}`,
          file,
          lesson: lesson.key,
        });
  }
  for (const unit of unitsOf(lessons)) {
    const file = fileOf(unit.key, 'unit-test.json');
    let request;
    try {
      request = await readUnitTest(unit, config, { publish: false });
    } catch {
      continue;
    }
    const parsed = parseUnitTest(request.test_text);
    state.units += 1;
    for (const item of parsed.test.items.filter(isLessonItem))
      addMember(state.members, `${unit.key}/${item.lesson}#${item.ref}`, {
        kind: 'exam',
        id: `${unit.key}:unit-test`,
        file,
        lesson: null,
        reuse: item.reuse === true,
      });
  }
  return state;
}

const refOf = (question) => question.split('#')[1];
const where = (m) =>
  m.lesson ? `the lesson ${m.kind} of ${m.file}` : `the chapter exam ${m.file}`;
const label = (m) => (m.lesson ? `the lesson ${m.kind}` : 'the chapter exam');

/** The kind rules (23514, IG001) for one lesson question, from its places before and after. */
function questionProblems(question, before, after) {
  const problems = [];
  const notes = [];
  const ref = refOf(question);
  const quiz = after.find((m) => m.kind === 'quiz');
  const exams = after.filter((m) => m.kind === 'exam');
  if (quiz && exams.length > 0)
    problems.push({
      key: `both:${question}`,
      text: `${quiz.file}: ${ref} is in the quiz and in ${where(exams[0])}. A question is in quizzes or in exams, never both: the import fails on any database.`,
    });
  // The lesson's own exam is emptied before its quiz is saved; any other exam is not.
  const exam = quiz && before.find((m) => m.kind === 'exam' && m.id !== `${quiz.lesson}:exam`);
  if (exam)
    problems.push({
      key: `exam_to_quiz:${question}`,
      text: `${quiz.file}: the quiz takes ${ref}, which main has in ${where(exam)}. A question is in quizzes or in exams, never both (check_question_kind), and lessons import before their unit test, so the publish run fails with "a question is in quizzes or in exams, never both". Give the quiz a question of a new ref instead.`,
    });
  for (const target of exams) {
    if (before.some((m) => m.id === target.id)) continue;
    const shown = before.find((m) => m.kind === 'quiz');
    const other = before.find((m) => m.kind === 'exam');
    if (shown)
      problems.push({
        key: `quiz_to_exam:${question}:${target.id}`,
        text: `${target.file}: ${label(target)} takes ${ref}, which main has in ${where(shown)}. A quiz shows its worked solution after each try, so the database refuses it in an exam (check_question_kind while the quiz holds it, check_exam_key_revealed once a kid answered it): the publish run fails. Give the exam a question of a new ref instead.`,
      });
    else if (other && target.reuse)
      notes.push(
        `${target.file}: ${ref} comes from ${where(other)} with "reuse": true; the publish is refused once a kid has finished that exam.`,
      );
    else if (other)
      problems.push({
        key: `exam_to_exam:${question}:${target.id}`,
        text: `${target.file}: ${label(target)} takes ${ref}, which main has in ${where(other)}. Once a kid has finished that exam its answers may have been shown, and the database refuses the question in another exam (check_exam_key_revealed): the publish run fails. Give it a question of a new ref, or, in a unit test, mark the item "reuse": true on purpose.`,
      });
  }
  return { problems, notes };
}

/**
 * What a publish run of `head` after `base` would be refused (`{ key, text }`, the key the same
 * for the same refusal against another base), and notes that do not fail.
 */
export function compareStates(base, head) {
  const problems = [];
  const notes = [];
  for (const [question, after] of head.members) {
    const found = questionProblems(question, base.members.get(question) ?? [], after);
    problems.push(...found.problems);
    notes.push(...found.notes);
  }
  return { problems, notes };
}

/** Reads `config.json` of a content-publish folder (the base or the head). */
export async function configAt(root) {
  return JSON.parse(
    await readFile(path.join(root, 'tooling', 'content-publish', 'config.json'), 'utf8'),
  );
}
