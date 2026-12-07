import { strings } from '@/strings';
import { MathMarkdown } from '@/ui/math-markdown';
import type { QuestionFormValues } from '../model/question-form';

/** The question as students see it, from the form as it is now. */
function QuestionPreview({
  values,
  imageUrl,
}: {
  values: QuestionFormValues;
  imageUrl: string | null;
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
    </div>
  );
}

export { QuestionPreview };
