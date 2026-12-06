'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { checkPassword, passwordStrength, type PasswordContext } from '@ig-skool/shared';
import { useCallback } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { PasswordInput } from '@/ui/password-input';
import { fail, type AuthFailure, type AuthResult } from '../model/failures';
import {
  passwordProblemMessage,
  passwordSchema,
  type PasswordInput as Input,
} from '../model/schemas';
import { FailureNotice } from './failure-notice';

export type SetPasswordAction = (input: Input) => Promise<AuthResult>;

interface PasswordFormProps {
  action: SetPasswordAction;
  /** What the password must not contain (the shared policy). */
  context: PasswordContext;
  initialPassword?: string;
  initialFailure?: AuthFailure;
}

function PasswordForm({
  action,
  context,
  initialPassword = '',
  initialFailure,
}: PasswordFormProps) {
  const t = strings.auth.password;
  const onThrow = useCallback(() => fail('network'), []);
  const { run, pending, result } = useServerAction(action, onThrow);
  const form = useForm<Input>({
    resolver: zodResolver(passwordSchema),
    mode: 'onTouched',
    defaultValues: { password: initialPassword },
  });
  const value = useWatch({ control: form.control, name: 'password' }) ?? '';
  const failure = result && !result.ok ? result.failure : initialFailure;

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((values) => {
        const check = checkPassword(values.password, context);
        const problem = check.problems[0];
        if (problem) {
          form.setError('password', { message: passwordProblemMessage(problem) });
          return;
        }
        return run(values);
      })}
    >
      <FailureNotice failure={failure} />
      <PasswordInput
        label={t.label}
        hint={t.hint}
        autoComplete="new-password"
        strength={passwordStrength(value, context)}
        error={form.formState.errors.password?.message}
        {...form.register('password')}
      />
      <Button type="submit" size="lg" block loading={pending} className="mt-8">
        {t.submit}
      </Button>
    </form>
  );
}

export { PasswordForm };
