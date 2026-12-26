'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { PasswordContext } from '@ig-skool/shared';
import { useCallback, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { PasswordInput, strengthFor } from '@/ui/password-input';
import { fail, type AuthFailure, type AuthResult } from '../model/failures';
import { passwordSchema, type PasswordInput as Input } from '../model/schemas';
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
  const schema = useMemo(() => passwordSchema(context), [context]);
  const form = useForm<Input>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { password: initialPassword, confirm: initialPassword },
  });
  const value = useWatch({ control: form.control, name: 'password' }) ?? '';
  const failure = result && !result.ok ? result.failure : initialFailure;

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={form.handleSubmit((values) => run(values))}
    >
      <FailureNotice failure={failure} />
      <PasswordInput
        label={t.label}
        hint={t.hint}
        autoComplete="new-password"
        strength={strengthFor(value, context)}
        error={form.formState.errors.password?.message}
        {...form.register('password')}
      />
      <PasswordInput
        label={t.repeat}
        autoComplete="new-password"
        error={form.formState.errors.confirm?.message}
        {...form.register('confirm')}
      />
      <Button type="submit" size="lg" block loading={pending} className="mt-3">
        {t.submit}
      </Button>
    </form>
  );
}

export { PasswordForm };
