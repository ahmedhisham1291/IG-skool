'use client';

import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { CODE_LENGTH, CodeInput } from '@/ui/code-input';
import type { ShownFailure } from '../model/failures';
import { FailureNotice } from './failure-notice';

// The code field with its submit button. Submits by itself once all six digits are in; keeps
// what was typed after a wrong code so the user can correct one digit.

interface CodeFormProps {
  onSubmit: (code: string) => void;
  pending: boolean;
  failure?: ShownFailure;
  submitLabel: string;
  disabled?: boolean;
  /** Changing this key clears the field (for example after a new code is sent). */
  resetKey?: string | number;
}

function CodeForm({ onSubmit, pending, failure, submitLabel, disabled, resetKey }: CodeFormProps) {
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState<string | undefined>();
  const [lastReset, setLastReset] = React.useState(resetKey);
  if (resetKey !== lastReset) {
    setLastReset(resetKey);
    setCode('');
    setError(undefined);
  }

  // The code is accepted and spent: typing it again could only fail.
  if (failure && typeof failure !== 'string' && failure.goOn) {
    return <FailureNotice failure={failure} />;
  }

  function submit(value: string) {
    if (value.length !== CODE_LENGTH) {
      setError(strings.auth.validation.codeLength);
      return;
    }
    setError(undefined);
    onSubmit(value);
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit(code);
      }}
      className="flex flex-col"
    >
      <FailureNotice failure={failure} />
      <CodeInput
        value={code}
        onChange={(value) => {
          setCode(value);
          if (error && value.length === CODE_LENGTH) setError(undefined);
        }}
        onComplete={(value) => {
          if (!pending) submit(value);
        }}
        onBlur={() => {
          if (code.length > 0 && code.length < CODE_LENGTH)
            setError(strings.auth.validation.codeLength);
        }}
        error={error}
        disabled={disabled}
        autoFocus
      />
      <Button type="submit" size="lg" block loading={pending} disabled={disabled} className="mt-8">
        {submitLabel}
      </Button>
    </form>
  );
}

export { CodeForm };
