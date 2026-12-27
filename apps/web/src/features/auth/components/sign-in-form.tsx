'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useCallback, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import { useServerAction } from '@/lib/use-server-action';
import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { TextField } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { PasswordInput } from '@/ui/password-input';
import { Turnstile } from '@/ui/turnstile';
import { fail, failureOfThrow, type AuthResult, type ShownFailure } from '../model/failures';
import {
  signInFormSchema,
  type NumberSignInInput,
  type SignInFormResult,
  type SignInFormValues,
  type SignInInput,
} from '../model/schemas';
import { FailureNotice } from './failure-notice';

const linkClass =
  'inline-flex min-h-11 items-center self-start text-sky-deep type-body underline-offset-4 hover:underline';

export type SignInAction = (input: SignInInput) => Promise<AuthResult>;
export type NumberSignInAction = (input: NumberSignInInput) => Promise<AuthResult>;

interface SignInFormProps {
  action: SignInAction;
  next?: string;
  /** Turnstile site key; null while Turnstile is off. */
  siteKey?: string | null;
  /** For the gallery: show the form as it looks after a failed try. */
  initialFailure?: ShownFailure;
  /** Sign-in by a parent's WhatsApp number; absent while WhatsApp is not offered (docs/adr/0131). */
  numberAction?: NumberSignInAction;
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
  numberAction,
  forgotHref,
  parentLinks,
}: SignInFormProps) {
  const t = strings.auth.signIn;
  // An email and a number go to two actions, each with every check of its own on the server.
  const send = useCallback(
    async ({ identifier, ...rest }: SignInFormResult & { captchaToken?: string }) => {
      if (identifier.kind === 'email') return action({ ...rest, email: identifier.email, next });
      if (numberAction) return numberAction({ ...rest, phone: identifier.phone, next });
      return fail('invalid_credentials');
    },
    [action, numberAction, next],
  );
  const { run, pending, result } = useServerAction(send, failureOfThrow);
  const whatsappOn = numberAction !== undefined;
  const schema = useMemo(() => signInFormSchema(whatsappOn), [whatsappOn]);
  const form = useForm<SignInFormValues, unknown, SignInFormResult>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { identifier: '', password: '' },
  });
  const errors = form.formState.errors;
  const failure = result && !result.ok ? result : initialFailure;
  const unconfirmed =
    failure && typeof failure !== 'string' && failure.failure === 'email_unconfirmed';
  // Each Turnstile pass works once: after a try, the widget makes a new one.
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [captchaRound, setCaptchaRound] = useState(0);
  const [needsTap, setNeedsTap] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const submit = async (values: SignInFormResult) => {
    if (siteKey && !captcha) {
      setWaiting(true);
      return;
    }
    setWaiting(false);
    await run({ ...values, captchaToken: captcha ?? undefined });
    if (siteKey) setCaptchaRound((n) => n + 1);
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col">
      <FailureNotice failure={failure} />
      {parentLinks && unconfirmed ? (
        <Link href={parentLinks.confirm} className={cn(linkClass, '-mt-4 mb-4')}>
          {t.confirmEmail}
        </Link>
      ) : null}
      <div className="flex flex-col gap-5">
        <TextField
          label={whatsappOn ? t.emailOrNumber : t.email}
          type={whatsappOn ? 'text' : 'email'}
          autoComplete="username"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          error={errors.identifier?.message}
          {...form.register('identifier')}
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
            setNeedsTap(false);
            if (token) setWaiting(false);
          }}
          onInteractive={() => setNeedsTap(true)}
          className="mt-6"
        />
      ) : null}
      {waiting ? (
        <Notice tone="info" className="mt-4">
          {needsTap ? strings.auth.signIn.captchaTap : t.captchaWait}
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
