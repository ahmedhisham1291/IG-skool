// The try-it preview: marks an answer against the key being edited, with the same engine the
// Edge Functions use. Runs in the editor's browser; the key is the editor's own form.

import { mark, type MarkResult } from '@ig-skool/shared';

import { checkQuestion, type QuestionFormValues } from './question-form';

export type TryItResult = { ok: true; result: MarkResult } | { ok: false; reason: 'incomplete' };

export function tryAnswer(values: QuestionFormValues, answer: string): TryItResult {
  const check = checkQuestion(values);
  if (!check.ok) return { ok: false, reason: 'incomplete' };
  const q = check.question;
  const given = q.type === 'mcq' ? (answer ? { choice: answer } : null) : { text: answer };
  return {
    ok: true,
    result: mark(
      { type: q.type, marks: q.marks, options: q.options, stem_md: q.stem_md },
      q.answer_key,
      given,
    ),
  };
}
