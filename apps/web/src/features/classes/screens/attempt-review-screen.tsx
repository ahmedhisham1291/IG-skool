import type { ReviewQuestion } from '@ig-skool/shared';
import { Check, ChevronLeft, X } from 'lucide-react';
import Link from 'next/link';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Arc } from '@/ui/arc';
import { Figure } from '@/ui/figure';
import { MathMarkdown } from '@/ui/math-markdown';
import { Notice } from '@/ui/notice';
import { LocalTime } from '@/ui/local-time';
import { PageHeader } from '@/ui/page-header';
import { formatPct, formatScore, toFraction } from '../model/format';
import { kidLabel } from '../model/names';
import { CLASS_ROUTES } from '../model/routes';
import type { AttemptReview } from '../model/types';

const r = strings.classes.review;

/** One closed attempt: the score, then each question with the kid's answer and the solution. */
function AttemptReviewScreen({ data }: { data: AttemptReview }) {
  const { info, kid, review } = data;
  const { attempt } = review;
  const name = kidLabel(kid);

  return (
    <>
      <PageHeader
        eyebrow={
          <Link
            href={CLASS_ROUTES.kid(info.id, kid.kidId)}
            className="inline-flex items-center gap-1 hover:text-ink"
          >
            <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
            {name}
          </Link>
        }
        title={r.title(attempt.title)}
        description={
          <>
            {name}
            {attempt.submitted_at ? (
              <>
                {`, ${r.submitted} `}
                <LocalTime iso={attempt.submitted_at} />
              </>
            ) : null}
          </>
        }
        actions={
          <div className="flex items-center gap-4">
            <Arc
              value={toFraction(attempt.percent)}
              size={56}
              label={`${r.score} ${formatPct(attempt.percent)}`}
            >
              <span className="font-display text-ink tabular-nums text-[15px] font-medium">
                {formatPct(attempt.percent)}
              </span>
            </Arc>
            <div className="flex flex-col">
              <span className="text-text-muted type-label">{r.score}</span>
              <span className="text-ink tabular-nums type-body">
                {formatScore(attempt.score, attempt.max_score)}
              </span>
            </div>
          </div>
        }
      />
      {attempt.status === 'expired' ? (
        <Notice tone="info" className="mb-6">
          {r.expired}
        </Notice>
      ) : null}
      <ol className="flex max-w-[800px] flex-col gap-4">
        {review.questions.map((q, index) => (
          <QuestionCard key={q.question_id} question={q} number={index + 1} />
        ))}
      </ol>
    </>
  );
}

function answerText(q: ReviewQuestion): string | null {
  const given = q.answer;
  if (!given) return null;
  if ('choice' in given) {
    return q.options?.find((o) => o.id === given.choice)?.text_md ?? given.choice;
  }
  return given.text;
}

function QuestionCard({ question: q, number }: { question: ReviewQuestion; number: number }) {
  const answer = answerText(q);
  const right = q.correct_choice ? q.options?.find((o) => o.id === q.correct_choice) : undefined;
  return (
    <li className="flex flex-col gap-4 rounded-card border border-line bg-surface p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-ink type-heading">{r.question(number)}</h2>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 type-label',
            q.is_correct ? 'text-success' : 'text-danger',
          )}
        >
          {q.is_correct ? (
            <Check className="size-4" strokeWidth={1.5} aria-hidden />
          ) : (
            <X className="size-4" strokeWidth={1.5} aria-hidden />
          )}
          {q.is_correct ? r.correct : r.wrong}
          <span className="text-text-muted tabular-nums">
            , {r.marks(q.marks_awarded, q.marks)}
          </span>
        </span>
      </div>
      <MathMarkdown source={q.stem_md} />
      {q.figure ? <Figure figure={q.figure} /> : null}
      <dl className="grid gap-3 border-t border-line pt-4 sm:grid-cols-[160px_1fr]">
        <dt className="text-text-muted type-label">{r.answer}</dt>
        <dd className="text-ink type-body">
          {answer === null ? (
            <span className="text-text-muted">{r.noAnswer}</span>
          ) : (
            <MathMarkdown source={answer} inline />
          )}
        </dd>
        {right && !q.is_correct ? (
          <>
            <dt className="text-text-muted type-label">{r.rightOption}</dt>
            <dd className="text-ink type-body">
              <MathMarkdown source={right.text_md} inline />
            </dd>
          </>
        ) : null}
        {q.solution_md === undefined ? null : (
          <>
            <dt className="text-text-muted type-label">{r.solution}</dt>
            <dd className="flex min-w-0 flex-col gap-3">
              {q.solution_figure ? <Figure figure={q.solution_figure} /> : null}
              <MathMarkdown source={q.solution_md} className="type-body" />
            </dd>
          </>
        )}
      </dl>
    </li>
  );
}

export { AttemptReviewScreen };
