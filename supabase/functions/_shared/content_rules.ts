// The database rules a publish run can meet only against rows an earlier run made (W214,
// docs/adr/0119): the content functions answer them as `conflict` with a fixed text of their own,
// so "import: internal: internal" no longer hides the cause. Nothing of the database's own error
// is passed on; an error that is not one of these rules stays unexpected (internal, logged).
import { AppError } from '@ig-skool/shared';

const RULES: readonly { code: string; message: string; answer: string }[] = [
  {
    code: '23514',
    message: 'a question is in quizzes or in exams, never both',
    answer:
      'question_kind: a question is in quizzes or in exams, never both (tooling/content-publish/published-check.mjs names the refs).',
  },
  {
    code: '23514',
    message: 'the alternatives of a slot carry different marks',
    answer: 'slot_marks: the alternatives of a slot carry different marks.',
  },
  {
    code: '23514',
    message: 'the recorded unit test is not an exam of this section',
    answer: 'unit_test_section: the published unit test is an exam of another section.',
  },
  {
    code: 'IG001',
    message: '',
    answer:
      'answer_shown: an exam takes a question whose answer may already have been shown (tooling/content-publish/published-check.mjs names the refs).',
  },
];

/** The content rule a database error is, as an AppError; null for any other error. */
export function contentRuleError(error: { code?: string; message?: string }): AppError | null {
  const rule = RULES.find(
    (r) => r.code === error.code && (r.message === '' || r.message === error.message),
  );
  return rule ? new AppError('conflict', rule.answer) : null;
}
