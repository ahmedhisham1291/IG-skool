'use client';

import { ArrowDown, ArrowUp, X } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Input } from '@/ui/field';
import { ItemText } from './item-text';
import {
  builderSlots,
  moveSlot,
  setSlotMarks,
  type AssessmentFormValues,
} from '../model/assessment-form';

const t = strings.questions.builder;

/**
 * The chosen questions in the order kids meet them, with their marks and controls to reorder and
 * remove. The alternatives of one slot (docs/adr/0115) form one question: they move together and
 * share one mark; the slots themselves are set by the content packs and kept on save.
 */
function BuilderItems({ form }: { form: UseFormReturn<AssessmentFormValues> }) {
  const items = form.watch('items');
  const set = (next: AssessmentFormValues['items']) =>
    form.setValue('items', next, { shouldDirty: true });
  const remove = (questionId: string) => set(items.filter((i) => i.questionId !== questionId));

  if (items.length === 0) return <p className="text-text-muted type-body">{t.noQuestions}</p>;
  const slots = builderSlots(items);

  return (
    <>
      {slots.some((slot) => slot.length > 1) ? (
        <p className="text-text-muted type-caption">{t.slotsNote}</p>
      ) : null}
      <ol className="divide-y divide-line rounded-control border border-line">
        {slots.map((slot, index) => {
          const position = index + 1;
          const [first] = slot;
          if (!first) return null;
          const pooled = slot.length > 1;
          return (
            <li key={first.questionId} className="py-2 pr-2 pl-4">
              <div className="flex items-center gap-3">
                <span className="w-6 shrink-0 text-text-muted tabular-nums type-label">
                  {position}
                </span>
                {pooled ? (
                  <span className="min-w-0 flex-1 text-text-muted type-caption">
                    {t.slotHeading(slot.length)}
                  </span>
                ) : (
                  <ItemText item={first} />
                )}
                <Input
                  aria-label={t.itemMarks(position)}
                  inputMode="numeric"
                  className="h-11 w-16 px-3 text-right tabular-nums"
                  value={first.marks}
                  onChange={(e) => set(setSlotMarks(items, index, e.target.value))}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t.moveUp(position)}
                  disabled={index === 0}
                  onClick={() => set(moveSlot(items, index, -1))}
                >
                  <ArrowUp strokeWidth={1.5} aria-hidden />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t.moveDown(position)}
                  disabled={index === slots.length - 1}
                  onClick={() => set(moveSlot(items, index, 1))}
                >
                  <ArrowDown strokeWidth={1.5} aria-hidden />
                </Button>
                {pooled ? (
                  <span className="size-11 shrink-0" aria-hidden />
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={t.remove(position)}
                    onClick={() => remove(first.questionId)}
                  >
                    <X strokeWidth={1.5} aria-hidden />
                  </Button>
                )}
              </div>
              {pooled ? (
                <ul className="mt-1 ml-9 border-l border-line">
                  {slot.map((item, alt) => (
                    <li key={item.questionId} className="flex items-center gap-3 pl-3">
                      <ItemText item={item} />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={t.removeAlternative(position, alt + 1)}
                        onClick={() => remove(item.questionId)}
                      >
                        <X strokeWidth={1.5} aria-hidden />
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ol>
    </>
  );
}

export { BuilderItems };
