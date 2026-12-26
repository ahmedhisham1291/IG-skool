'use client';

import { toAsciiDigits } from '@ig-skool/shared';
import * as React from 'react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Field } from './field';

export const CODE_LENGTH = 6;

/**
 * Keep the digits of whatever was typed or pasted ("123 456", "12-34-56", "١٢٣٤٥٦"), up to
 * `length`; Arabic-Indic digits are read as 0-9.
 */
export function toDigits(raw: string, length = CODE_LENGTH): string {
  return toAsciiDigits(raw).replace(/\D/g, '').slice(0, length);
}

interface CodeInputProps {
  value: string;
  onChange: (value: string) => void;
  /** Called once all digits are in, so a form can submit by itself. */
  onComplete?: (value: string) => void;
  onBlur?: () => void;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  name?: string;
  id?: string;
  ref?: React.Ref<HTMLInputElement>;
}

/**
 * A 6-digit code field. One real input sits over six boxes, so paste, the system's code
 * suggestion (`autocomplete="one-time-code"`), screen readers and password managers all work.
 */
function CodeInput({
  value,
  onChange,
  onComplete,
  onBlur,
  label = strings.ui.code.label,
  hint,
  error,
  disabled,
  autoFocus,
  name,
  id,
  ref,
}: CodeInputProps) {
  const [focused, setFocused] = React.useState(false);
  const digits = toDigits(value);
  const active = Math.min(digits.length, CODE_LENGTH - 1);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const next = toDigits(event.target.value);
    onChange(next);
    if (next.length === CODE_LENGTH && digits.length !== CODE_LENGTH) onComplete?.(next);
  }

  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(control) => (
        <div className="relative w-full max-w-[356px]">
          <div className="flex items-center gap-1.5 sm:gap-2" aria-hidden>
            {Array.from({ length: CODE_LENGTH }, (_, index) => {
              const char = digits[index] ?? '';
              const isActive = focused && index === active;
              return (
                <React.Fragment key={index}>
                  {index === CODE_LENGTH / 2 ? (
                    <span className="h-px w-3 shrink-0 bg-line sm:mx-1" />
                  ) : null}
                  <span
                    className={cn(
                      'flex h-15 max-w-12 min-w-0 flex-1 items-center justify-center rounded-control border bg-surface',
                      'font-display text-2xl font-medium text-ink tabular-nums',
                      'transition-[border-color,box-shadow] duration-(--duration-press) ease-(--ease-out)',
                      char ? 'border-ink/40' : 'border-line',
                      isActive && 'border-ink ring-3 ring-sky/25',
                      error && 'border-danger',
                      error && isActive && 'ring-danger/20',
                      disabled && 'bg-paper text-text-muted',
                    )}
                  >
                    {char}
                    {isActive && !char ? <span className="h-6 w-px bg-ink" /> : null}
                  </span>
                </React.Fragment>
              );
            })}
          </div>
          <input
            ref={ref}
            {...control}
            name={name}
            value={digits}
            onChange={handleChange}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              onBlur?.();
            }}
            disabled={disabled}
            autoFocus={autoFocus}
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={CODE_LENGTH + 6}
            className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent opacity-[0.01] outline-none selection:bg-transparent"
          />
        </div>
      )}
    </Field>
  );
}

export { CodeInput };
