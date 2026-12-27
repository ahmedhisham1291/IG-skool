import { strings } from '@/strings';
import { Figure } from '@/ui/figure';
import { MathMarkdown } from '@/ui/math-markdown';
import type { QuestionFormValues } from '../model/question-form';
import type { QuestionDetail } from '../model/types';

export type QuestionFigures = Pick<QuestionDetail, 'figure' | 'solutionFigure'>;

/** The question as students see it, from the form as it is now. */
function QuestionPreview({
  values,
  imageUrl,
  figures,
}: {
  values: QuestionFormValues;
  imageUrl: string | null;
  /** Stored figures: this form shows them and never changes them. */
  figures?: QuestionFigures | undefined;
}) {
  const t = strings.questions.form;
  if (!values.stem_md.trim()) {
    return <p className="text-text-muted type-body">{t.previewEmpty}</p>;
  }
  return (
    <div className="flex flex-col gap-4">
      <MathMarkdown source={values.stem_md} className="type-body" />
      {imageUrl ? (
        // A signed link or a local blob: next/image cannot optimise either.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={t.imageAlt}
          className="max-h-64 w-auto max-w-full self-start rounded-control border border-line"
        />
      ) : null}
      {figures?.figure ? <Figure figure={figures.figure} /> : null}
      {values.type === 'mcq' ? (
        <ul className="flex flex-col gap-2">
          {values.options.map((option) => (
            <li
              key={option.id}
              className="flex items-baseline gap-3 rounded-control border border-line px-4 py-3"
            >
              <span className="text-text-muted type-label">{option.id}</span>
              <MathMarkdown source={option.text_md || ' '} inline className="type-body" />
            </li>
          ))}
        </ul>
      ) : null}
      {figures?.solutionFigure ? (
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <p className="text-text-muted type-label">{t.solutionFigure}</p>
          <Figure figure={figures.solutionFigure} />
        </div>
      ) : null}
      {figures?.figure || figures?.solutionFigure ? (
        <p className="text-text-muted type-caption">{t.figureNote}</p>
      ) : null}
    </div>
  );
}

export { QuestionPreview };
