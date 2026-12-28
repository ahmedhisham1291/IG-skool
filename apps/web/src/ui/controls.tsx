import * as React from 'react';

import { cn } from '@/lib/utils';
import { controlClass, FieldMessage } from './field';

// Form controls styled like the kit's inputs. Use inside `Field`.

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
  error,
  className,
  ...props
}: Omit<React.ComponentProps<'input'>, 'type'> & {
  label: string;
  hint?: string;
  error?: string;
}) {
  const messageId = React.useId();
  // One tree with and without an error, so the box keeps its focus when the message comes or goes.
  return (
    <div className="flex flex-col gap-1">
      <label className={cn('flex min-h-11 cursor-pointer items-start gap-3 py-2', className)}>
        <input
          type="checkbox"
          className="mt-0.5 size-5 shrink-0 cursor-pointer rounded-[6px] accent-ink"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? messageId : undefined}
          {...props}
        />
        <span className="flex flex-col gap-0.5">
          <span className="text-ink type-body">{label}</span>
          {hint ? <span className="text-text-muted type-caption">{hint}</span> : null}
        </span>
      </label>
      {error ? (
        <FieldMessage id={messageId} error>
          {error}
        </FieldMessage>
      ) : null}
    </div>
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

export { CheckRow, FormSection, Select, TextArea };
