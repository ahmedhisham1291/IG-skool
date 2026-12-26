'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { PasswordContext } from '@ig-skool/shared';
import { useCallback, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Notice } from '@/ui/notice';
import { PasswordInput, strengthFor } from '@/ui/password-input';
import { fail, type AuthFailure, type AuthResult } from '../model/failures';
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
  const schema = useMemo(() => changePasswordSchema(context), [context]);
  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { current: '', password: '', confirm: '' },
  });
  const value = useWatch({ control: form.control, name: 'password' }) ?? '';
  const failure = result && !result.ok ? result.failure : initialFailure;
  const saved = result?.ok === true;

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={form.handleSubmit(async (values) => {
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
        strength={strengthFor(value, context)}
        error={form.formState.errors.password?.message}
        {...form.register('password')}
      />
      <PasswordInput
        label={strings.auth.password.repeat}
        autoComplete="new-password"
        error={form.formState.errors.confirm?.message}
        {...form.register('confirm')}
      />
      <Button type="submit" loading={pending} className="self-start">
        {t.submit}
      </Button>
    </form>
  );
}

export { ChangePasswordForm };
