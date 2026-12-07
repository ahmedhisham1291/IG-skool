'use client';

import { ArrowDown, ArrowUp, X } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Input } from '@/ui/field';
import { MathMarkdown } from '@/ui/math-markdown';
import { moveItem, type AssessmentFormValues } from '../model/assessment-form';

const t = strings.questions.builder;

/** The chosen questions in order, with their marks and controls to reorder and remove. */
function BuilderItems({ form }: { form: UseFormReturn<AssessmentFormValues> }) {
  const items = form.watch('items');
  const set = (next: AssessmentFormValues['items']) =>
    form.setValue('items', next, { shouldDirty: true });

  if (items.length === 0) return <p className="text-text-muted type-body">{t.noQuestions}</p>;

  return (
    <ol className="divide-y divide-line rounded-control border border-line">
      {items.map((item, index) => {
        const position = index + 1;
        return (
          <li key={item.questionId} className="flex items-center gap-3 py-2 pr-2 pl-4">
            <span className="w-6 shrink-0 text-text-muted tabular-nums type-label">{position}</span>
            <span className="min-w-0 flex-1">
              <MathMarkdown
                source={item.stem}
                inline
                className="block truncate text-ink type-table"
              />
              <span className="text-text-muted type-caption">
                {strings.questions.types[item.type]}
              </span>
            </span>
            <Input
              aria-label={t.itemMarks(position)}
              inputMode="numeric"
              className="h-11 w-16 px-3 text-right tabular-nums"
              value={item.marks}
              onChange={(e) =>
                set(items.map((it, i) => (i === index ? { ...it, marks: e.target.value } : it)))
              }
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t.moveUp(position)}
              disabled={index === 0}
              onClick={() => set(moveItem(items, index, -1))}
            >
              <ArrowUp strokeWidth={1.5} aria-hidden />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t.moveDown(position)}
              disabled={index === items.length - 1}
              onClick={() => set(moveItem(items, index, 1))}
            >
              <ArrowDown strokeWidth={1.5} aria-hidden />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t.remove(position)}
              onClick={() => set(items.filter((_, i) => i !== index))}
            >
              <X strokeWidth={1.5} aria-hidden />
            </Button>
          </li>
        );
      })}
    </ol>
  );
}

export { BuilderItems };
