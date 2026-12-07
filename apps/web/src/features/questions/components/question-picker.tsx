'use client';

import * as React from 'react';
import { Plus, Search } from 'lucide-react';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Input } from '@/ui/field';
import { MathMarkdown } from '@/ui/math-markdown';
import { Notice } from '@/ui/notice';
import type { ActionResult, QuestionListRow } from '../model/types';

const t = strings.questions.builder;
const networkFailure = (): ActionResult<never> => ({ ok: false, code: 'network' });

/** Search the bank and add questions to the quiz or exam being built. */
function QuestionPicker({
  find,
  chosen,
  onAdd,
  initialResults,
}: {
  find: (input: { text: string }) => Promise<ActionResult<QuestionListRow[]>>;
  chosen: ReadonlySet<string>;
  onAdd: (row: QuestionListRow) => void;
  initialResults?: QuestionListRow[];
}) {
  const [text, setText] = React.useState('');
  const search = useServerAction(find, networkFailure);
  const id = React.useId();
  const results = search.result?.ok ? search.result.data : (initialResults ?? null);

  // Not a <form>: the picker sits inside the builder's form, and a nested form would submit
  // the builder (browsers drop the inner form when they parse the page).
  const onSearch = () => void search.run({ text });

  return (
    <div className="flex flex-col gap-4">
      <div role="search" className="flex items-end gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <label htmlFor={id} className="text-ink type-label">
            {t.pickerSearch}
          </label>
          <Input
            id={id}
            type="search"
            value={text}
            maxLength={100}
            placeholder={t.pickerSearchPlaceholder}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return;
              e.preventDefault();
              onSearch();
            }}
          />
        </div>
        <Button
          type="button"
          variant="secondary"
          size="lg"
          loading={search.pending}
          onClick={onSearch}
        >
          <Search strokeWidth={1.5} aria-hidden />
          {t.pickerFind}
        </Button>
      </div>
      <div aria-live="polite">
        {search.result?.ok === false ? <Notice tone="error">{t.pickerError}</Notice> : null}
        {results && results.length === 0 ? (
          <p className="text-text-muted type-body">{t.pickerEmpty}</p>
        ) : null}
        {results && results.length > 0 ? (
          <ul className="divide-y divide-line rounded-control border border-line">
            {results.map((row) => {
              const added = chosen.has(row.id);
              return (
                <li key={row.id} className="flex min-h-11 items-center gap-4 px-4 py-2">
                  <MathMarkdown
                    source={row.stem}
                    inline
                    className="min-w-0 flex-1 truncate text-ink type-table"
                  />
                  <span className="shrink-0 text-text-muted type-caption">
                    {strings.questions.types[row.type]}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={added}
                    aria-label={added ? t.pickerAdded : t.pickerAdd(row.stem)}
                    onClick={() => onAdd(row)}
                  >
                    <Plus strokeWidth={1.5} aria-hidden />
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

export { QuestionPicker };
