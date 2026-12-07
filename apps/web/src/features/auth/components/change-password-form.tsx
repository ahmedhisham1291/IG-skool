'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { checkPassword, passwordStrength, type PasswordContext } from '@ig-skool/shared';
import { useCallback } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Notice } from '@/ui/notice';
import { PasswordInput } from '@/ui/password-input';
import { fail, type AuthFailure, type AuthResult } from '../model/failures';
import { passwordProblemMessage } from '../model/schemas';
import { changePasswordSchema, type ChangePasswordInput } from '../model/security';
import { FailureNotice } from './failure-notice';

export type ChangePasswordAction = (input: ChangePasswordInput) => Promise<AuthResult>;

interface ChangePasswordFormProps {
  action: ChangePasswordAction;
  context: PasswordContext;
  initialFailure?: AuthFailure;
}

/** Current password, then the new one with its strength. Other sessions end on success. */
function ChangePasswordForm({ action, context, initialFailure }: ChangePasswordFormProps) {
  const t = strings.security.password;
  const onThrow = useCallback(() => fail('network'), []);
  const { run, pending, result } = useServerAction(action, onThrow);
  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    mode: 'onTouched',
    defaultValues: { current: '', password: '' },
  });
  const value = useWatch({ control: form.control, name: 'password' }) ?? '';
  const failure = result && !result.ok ? result.failure : initialFailure;
  const saved = result?.ok === true;

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={form.handleSubmit(async (values) => {
        const problem = checkPassword(values.password, context).problems[0];
        if (problem) {
          form.setError('password', { message: passwordProblemMessage(problem) });
          return;
        }
        const done = await run(values);
        if (done?.ok) form.reset();
      })}
    >
      <FailureNotice failure={failure} />
      {saved ? <Notice tone="success">{t.saved}</Notice> : null}
      <PasswordInput
        label={t.current}
        autoComplete="current-password"
        error={form.formState.errors.current?.message}
        {...form.register('current')}
      />
      <PasswordInput
        label={t.next}
        hint={strings.auth.password.hint}
        autoComplete="new-password"
        strength={passwordStrength(value, context)}
        error={form.formState.errors.password?.message}
        {...form.register('password')}
      />
      <Button type="submit" loading={pending} className="self-start">
        {t.submit}
      </Button>
    </form>
  );
}

export { ChangePasswordForm };
