'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';

import { useServerAction } from '@/lib/use-server-action';
import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { TextField } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { PasswordInput } from '@/ui/password-input';
import { Turnstile } from '@/ui/turnstile';
import { fail, type AuthFailure, type AuthResult } from '../model/failures';
import { signInSchema, type SignInInput } from '../model/schemas';
import { FailureNotice } from './failure-notice';

const linkClass =
  'inline-flex min-h-11 items-center self-start text-sky-deep type-body underline-offset-4 hover:underline';

export type SignInAction = (input: SignInInput) => Promise<AuthResult>;

interface SignInFormProps {
  action: SignInAction;
  next?: string;
  /** Turnstile site key; null while Turnstile is off. */
  siteKey?: string | null;
  /** For the gallery: show the form as it looks after a failed try. */
  initialFailure?: AuthFailure;
  /** "Forgot password?" (review E-2). */
  forgotHref: string;
  /** A parent's new account, and a new code for one never confirmed; absent while parents are off. */
  parentLinks?: { signUp: string; confirm: string };
}

function SignInForm({
  action,
  next,
  siteKey = null,
  initialFailure,
  forgotHref,
  parentLinks,
}: SignInFormProps) {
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
  // Each Turnstile pass works once: after a try, the widget makes a new one.
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [captchaRound, setCaptchaRound] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const submit = async (values: SignInInput) => {
    if (siteKey && !captcha) {
      setWaiting(true);
      return;
    }
    setWaiting(false);
    await run({ ...values, next, captchaToken: captcha ?? undefined });
    if (siteKey) setCaptchaRound((n) => n + 1);
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col">
      <FailureNotice failure={failure} />
      {parentLinks && failure === 'email_unconfirmed' ? (
        <Link href={parentLinks.confirm} className={cn(linkClass, '-mt-4 mb-4')}>
          {t.confirmEmail}
        </Link>
      ) : null}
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
      <Link href={forgotHref} className={cn(linkClass, 'mt-2')}>
        {t.forgot}
      </Link>
      {siteKey ? (
        <Turnstile
          siteKey={siteKey}
          action="sign-in"
          label={t.captcha}
          resetKey={captchaRound}
          onToken={(token) => {
            setCaptcha(token);
            if (token) setWaiting(false);
          }}
          className="mt-6"
        />
      ) : null}
      {waiting ? (
        <Notice tone="info" className="mt-4">
          {t.captchaWait}
        </Notice>
      ) : null}
      <Button type="submit" size="lg" block loading={pending} className="mt-8">
        {t.submit}
      </Button>
      {parentLinks ? (
        <Link href={parentLinks.signUp} className={cn(linkClass, 'mt-4')}>
          {t.signUp}
        </Link>
      ) : null}
      <p className="mt-4 text-text-muted type-body">{t.help}</p>
    </form>
  );
}

export { SignInForm };
