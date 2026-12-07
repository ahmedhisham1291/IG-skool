'use client';

import * as React from 'react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Input } from '@/ui/field';
import { Notice } from '@/ui/notice';
import type { QuestionFormValues } from '../model/question-form';
import { tryAnswer, type TryItResult } from '../model/try-it';

/** Answer the question as a student and see how the marking engine marks it. */
function TryItPanel({
  values,
  initialAnswer,
}: {
  values: QuestionFormValues;
  initialAnswer?: string;
}) {
  const t = strings.questions.tryIt;
  const [answer, setAnswer] = React.useState(initialAnswer ?? '');
  const [result, setResult] = React.useState<TryItResult | null>(() =>
    initialAnswer === undefined ? null : tryAnswer(values, initialAnswer),
  );
  const inputId = React.useId();

  const check = (event: React.FormEvent) => {
    event.preventDefault();
    setResult(tryAnswer(values, answer));
  };

  return (
    <form onSubmit={check} className="flex flex-col gap-4" aria-label={t.title}>
      {values.type === 'mcq' ? (
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">{t.choice}</legend>
          {values.options.map((option) => (
            <label
              key={option.id}
              className={cn(
                'flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-control border px-4 type-body',
                answer === option.id
                  ? 'border-ink text-ink'
                  : 'border-line text-text-muted hover:border-ink/30',
              )}
            >
              <input
                type="radio"
                name="try-it-choice"
                value={option.id}
                checked={answer === option.id}
                onChange={() => setAnswer(option.id)}
                className="size-4 accent-ink"
              />
              {option.id}
            </label>
          ))}
        </fieldset>
      ) : (
        <div className="flex flex-col gap-2">
          <label htmlFor={inputId} className="text-ink type-label">
            {t.answer}
          </label>
          <Input
            id={inputId}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
      )}
      <Button type="submit" variant="secondary" className="self-start">
        {t.check}
      </Button>
      <div aria-live="polite">
        {result && !result.ok ? <Notice>{t.incomplete}</Notice> : null}
        {result?.ok ? (
          <Notice tone={result.result.isCorrect ? 'success' : 'error'}>
            <p className="font-medium">{t.result[result.result.feedback]}</p>
            <p className="text-text-muted type-caption tabular-nums">
              {t.marks(result.result.marksAwarded, result.result.maxMarks)}
              {result.result.normalised ? ` · ${t.readAs(result.result.normalised)}` : ''}
            </p>
          </Notice>
        ) : null}
      </div>
    </form>
  );
}

export { TryItPanel };
