import * as React from 'react';

import { cn } from '@/lib/utils';
import { controlClass } from '@/ui/field';

// Form controls the kit does not have yet, styled like its inputs. Use inside `Field`.

function TextArea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(controlClass, 'h-auto min-h-28 py-3 leading-[1.5] type-body', className)}
      {...props}
    />
  );
}

function Select({ className, ...props }: React.ComponentProps<'select'>) {
  return <select className={cn(controlClass, 'appearance-auto pr-3', className)} {...props} />;
}

/** A checkbox with its label to the right; the whole row is the tap target. */
function CheckRow({
  label,
  hint,
  className,
  ...props
}: Omit<React.ComponentProps<'input'>, 'type'> & { label: string; hint?: string }) {
  return (
    <label className={cn('flex min-h-11 cursor-pointer items-start gap-3 py-2', className)}>
      <input
        type="checkbox"
        className="mt-0.5 size-5 shrink-0 cursor-pointer rounded-[6px] accent-ink"
        {...props}
      />
      <span className="flex flex-col gap-0.5">
        <span className="text-ink type-body">{label}</span>
        {hint ? <span className="text-text-muted type-caption">{hint}</span> : null}
      </span>
    </label>
  );
}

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

/** A card of the form: a hairline box with a heading. */
function FormSection({
  title,
  description,
  children,
  className,
  id,
}: {
  title: string;
  id?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        'flex flex-col gap-6 rounded-card border border-line bg-surface p-6 sm:p-8',
        className,
      )}
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-ink type-heading">{title}</h2>
        {description ? <p className="text-text-muted type-body">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

export { CheckRow, ChoiceCards, FormSection, Select, TextArea };
