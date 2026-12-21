import assert from 'node:assert/strict';
import { AppError } from '@ig-skool/shared';
import { contentRuleError } from './content_rules.ts';

Deno.test('the quiz and exam rule is a conflict that names itself', () => {
  const error = contentRuleError({
    code: '23514',
    message: 'a question is in quizzes or in exams, never both',
  });
  assert.ok(error instanceof AppError);
  assert.equal(error.code, 'conflict');
  assert.match(error.message, /^question_kind: /);
});

Deno.test('an exam that takes a shown question is a conflict', () => {
  const error = contentRuleError({
    code: 'IG001',
    message: 'this question may already have been shown with its answer',
  });
  assert.equal(error?.code, 'conflict');
  assert.match(error?.message ?? '', /^answer_shown: /);
});

Deno.test('the slot and unit test section rules are conflicts', () => {
  for (const [message, name] of [
    ['the alternatives of a slot carry different marks', 'slot_marks'],
    ['the recorded unit test is not an exam of this section', 'unit_test_section'],
  ]) {
    assert.match(
      contentRuleError({ code: '23514', message })?.message ?? '',
      new RegExp(`^${name}: `),
    );
  }
});

Deno.test('any other error stays unexpected and nothing of it is passed on', () => {
  assert.equal(
    contentRuleError({
      code: '23514',
      message: 'a check on a column with a row id',
    }),
    null,
  );
  assert.equal(contentRuleError({ code: '42501', message: 'permission denied' }), null);
  assert.equal(contentRuleError({ message: 'fetch failed' }), null);
});
