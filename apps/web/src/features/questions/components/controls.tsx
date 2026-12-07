import * as React from 'react';

import { cn } from '@/lib/utils';
import { CheckRow, FormSection, Select, TextArea } from '@/ui/controls';

// Form controls of the question tools, styled like the kit's inputs. Use inside `Field`.

/** A group of large radio choices, such as the question type. */
function ChoiceCards<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
  hideLegend = false,
}: {
  legend: string;
  /** When the section heading above already says it. */
  hideLegend?: boolean;
  name: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: string; hint: string }>;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={hideLegend ? 'sr-only' : 'mb-2 text-ink type-label'}>{legend}</legend>
      <div className={cn('grid gap-3', options.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3')}>
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'flex min-h-11 cursor-pointer flex-col gap-1 rounded-control border bg-surface px-4 py-3 transition-colors',
              value === option.value ? 'border-ink' : 'border-line hover:border-ink/30',
              'has-focus-visible:ring-3 has-focus-visible:ring-sky/25',
            )}
          >
            <span className="flex items-center gap-2 text-ink type-body">
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={value === option.value}
                onChange={() => onChange(option.value)}
                className="size-4 accent-ink"
              />
              {option.label}
            </span>
            {option.hint ? (
              <span className="text-text-muted type-caption">{option.hint}</span>
            ) : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export { CheckRow, ChoiceCards, FormSection, Select, TextArea };
