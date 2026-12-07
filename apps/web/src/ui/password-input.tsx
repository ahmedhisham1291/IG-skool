'use client';

import * as React from 'react';
import { Eye, EyeOff } from 'lucide-react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Field, controlClass } from './field';
import { passwordStrength, type PasswordContext, type PasswordStrength } from '@ig-skool/shared';

/** The score of `passwordStrength` in packages/shared: the meter shows it, the policy computes it. */
export type StrengthScore = PasswordStrength;

/** The meter's value for a field: `null` until something is typed, so an empty field is not judged. */
function strengthFor(password: string, context: PasswordContext = {}): StrengthScore | null {
  return password.length === 0 ? null : passwordStrength(password, context);
}

const SEGMENT_TONE: Record<StrengthScore, string> = {
  0: 'bg-line',
  1: 'bg-danger',
  2: 'bg-brass',
  3: 'bg-success',
  4: 'bg-success',
};

/**
 * Four hairline segments and a label. The caller works out the score from the password policy;
 * `null` (nothing typed yet) shows empty segments and no verdict.
 */
function StrengthMeter({ score, className }: { score: StrengthScore | null; className?: string }) {
  const level = score ?? 0;
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="flex flex-1 gap-1" aria-hidden>
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn(
              'h-1 flex-1 rounded-full transition-colors duration-(--duration-press)',
              score !== null && segment <= level ? SEGMENT_TONE[level] : 'bg-line',
            )}
          />
        ))}
      </div>
      <span className="min-w-24 text-right text-text-muted type-caption" aria-live="polite">
        {score === null
          ? ''
          : strings.ui.password.strengthLabel(strings.ui.password.strength[score])}
      </span>
    </div>
  );
}

type PasswordInputProps = Omit<React.ComponentProps<'input'>, 'type' | 'id'> & {
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: string;
  id?: string;
  /** Show the strength meter (for a new password), from `strengthFor`. Leave out on a sign-in form. */
  strength?: StrengthScore | null;
};

/**
 * A password field with a show and hide control. Works with password managers: pass
 * `autoComplete="current-password"` on sign-in and `"new-password"` when setting one.
 */
function PasswordInput({
  label,
  hint,
  error,
  id,
  strength,
  className,
  ref,
  ...inputProps
}: PasswordInputProps) {
  const [visible, setVisible] = React.useState(false);
  const toggleLabel = visible ? strings.ui.password.hide : strings.ui.password.show;
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      id={id}
      footer={strength === undefined ? null : <StrengthMeter score={strength} />}
    >
      {(control) => (
        <div className="relative">
          <input
            ref={ref}
            type={visible ? 'text' : 'password'}
            spellCheck={false}
            autoCapitalize="none"
            className={cn(controlClass, 'pr-14', className)}
            {...control}
            {...inputProps}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={toggleLabel}
            aria-pressed={visible}
            aria-controls={control.id}
            className="absolute top-1/2 right-1 flex size-11 -translate-y-1/2 items-center justify-center rounded-[10px] text-text-muted transition-colors hover:bg-fill hover:text-ink"
          >
            {visible ? (
              <EyeOff className="size-5" strokeWidth={1.5} aria-hidden />
            ) : (
              <Eye className="size-5" strokeWidth={1.5} aria-hidden />
            )}
          </button>
        </div>
      )}
    </Field>
  );
}

export { PasswordInput, StrengthMeter, strengthFor };
