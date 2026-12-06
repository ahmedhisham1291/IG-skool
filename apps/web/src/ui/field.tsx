import * as React from 'react';
import { Label as LabelPrimitive } from 'radix-ui';
import { CircleExclamationPoint } from 'lucide-react';

import { cn } from '@/lib/utils';

// Form fields (docs/DESIGN.md, "Ease of use"): one column, the label above the field, the
// message under it. Works with react-hook-form: spread `register(name)` onto the control.

export const controlClass = cn(
  'h-12 w-full min-w-0 rounded-control border border-line bg-surface px-4 text-ink type-body-lg',
  'placeholder:text-text-muted/70',
  'transition-[border-color,box-shadow] duration-(--duration-press) ease-(--ease-out)',
  'hover:border-ink/30 focus-visible:border-ink focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky/25',
  'aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/20',
  'disabled:cursor-not-allowed disabled:bg-paper disabled:text-text-muted',
);

function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn('block text-ink type-label', className)}
      {...props}
    />
  );
}

function Input({ className, ...props }: React.ComponentProps<'input'>) {
  return <input data-slot="input" className={cn(controlClass, className)} {...props} />;
}

/** The ids and aria attributes a control needs to be tied to its label and messages. */
export interface FieldControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

interface FieldProps {
  label: React.ReactNode;
  /** Help under the field. Hidden while an error shows. */
  hint?: React.ReactNode;
  error?: string;
  /** Extra content under the message, such as a strength meter. */
  footer?: React.ReactNode;
  /** Something on the label line, aligned right (a link, a counter). */
  aside?: React.ReactNode;
  id?: string;
  className?: string;
  children: (control: FieldControlProps) => React.ReactNode;
}

function Field({ label, hint, error, footer, aside, id, className, children }: FieldProps) {
  const autoId = React.useId();
  const controlId = id ?? `field-${autoId}`;
  const messageId = `${controlId}-message`;
  const message = error ?? hint;
  const control: FieldControlProps = {
    id: controlId,
    'aria-describedby': message ? messageId : undefined,
    'aria-invalid': error ? true : undefined,
  };
  return (
    <div data-slot="field" className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-baseline justify-between gap-4">
        <Label htmlFor={controlId}>{label}</Label>
        {aside}
      </div>
      {children(control)}
      {message ? (
        <FieldMessage id={messageId} error={Boolean(error)}>
          {message}
        </FieldMessage>
      ) : null}
      {footer}
    </div>
  );
}

function FieldMessage({
  error,
  className,
  children,
  ...props
}: React.ComponentProps<'p'> & { error?: boolean }) {
  return (
    <p
      className={cn(
        'flex items-start gap-1.5 type-caption',
        error ? 'text-danger' : 'text-text-muted',
        className,
      )}
      role={error ? 'alert' : undefined}
      {...props}
    >
      {error ? (
        <CircleExclamationPoint className="mt-px size-4 shrink-0" strokeWidth={1.5} aria-hidden />
      ) : null}
      <span>{children}</span>
    </p>
  );
}

type TextFieldProps = Omit<React.ComponentProps<'input'>, 'id' | 'children'> &
  Pick<FieldProps, 'label' | 'hint' | 'error' | 'aside' | 'id'> & { fieldClassName?: string };

/** A labelled text input. Pass `register(name)` from react-hook-form as props. */
function TextField({
  label,
  hint,
  error,
  aside,
  id,
  fieldClassName,
  ref,
  ...inputProps
}: TextFieldProps) {
  return (
    <Field label={label} hint={hint} error={error} aside={aside} id={id} className={fieldClassName}>
      {(control) => <Input ref={ref} {...control} {...inputProps} />}
    </Field>
  );
}

export { Field, FieldMessage, Input, Label, TextField };
