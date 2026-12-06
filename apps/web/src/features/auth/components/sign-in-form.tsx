'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback } from 'react';
import { useForm } from 'react-hook-form';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { TextField } from '@/ui/field';
import { PasswordInput } from '@/ui/password-input';
import { fail, type AuthFailure, type AuthResult } from '../model/failures';
import { signInSchema, type SignInInput } from '../model/schemas';
import { FailureNotice } from './failure-notice';

export type SignInAction = (input: SignInInput) => Promise<AuthResult>;

interface SignInFormProps {
  action: SignInAction;
  next?: string;
  /** For the gallery: show the form as it looks after a failed try. */
  initialFailure?: AuthFailure;
}

function SignInForm({ action, next, initialFailure }: SignInFormProps) {
  const t = strings.auth.signIn;
  const onThrow = useCallback(() => fail('network'), []);
  const { run, pending, result } = useServerAction(action, onThrow);
  const form = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '', next },
  });
  const errors = form.formState.errors;
  const failure = result && !result.ok ? result.failure : initialFailure;

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((values) => run({ ...values, next }))}
      className="flex flex-col"
    >
      <FailureNotice failure={failure} />
      <div className="flex flex-col gap-5">
        <TextField
          label={t.email}
          type="email"
          autoComplete="username"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          error={errors.email?.message}
          {...form.register('email')}
        />
        <PasswordInput
          label={t.password}
          autoComplete="current-password"
          error={errors.password?.message}
          {...form.register('password')}
        />
      </div>
      <Button type="submit" size="lg" block loading={pending} className="mt-8">
        {t.submit}
      </Button>
      <p className="mt-6 text-text-muted type-body">{t.help}</p>
    </form>
  );
}

export { SignInForm };
