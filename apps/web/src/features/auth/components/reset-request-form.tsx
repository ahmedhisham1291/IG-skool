'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { TextField } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { Turnstile } from '@/ui/turnstile';
import { useStepCaptcha } from '../hooks/use-step-captcha';
import { failureOfThrow, type AuthResult, type ShownFailure } from '../model/failures';
import { resetRequestSchema, type ResetRequestInput } from '../model/schemas';
import { FailureNotice } from './failure-notice';

export type ResetRequestAction = (input: ResetRequestInput) => Promise<AuthResult>;

interface ResetRequestFormProps {
  action: ResetRequestAction;
  siteKey: string | null;
  /** The name Turnstile reports the check under. */
  captchaAction?: string;
  defaultEmail: string;
  /** Called with the address once the server has answered; it never says if it is registered. */
  onSent: (email: string) => void;
  initialFailure?: ShownFailure;
}

/** The address an emailed code goes to (a reset, a new sign-up code), with the robot check while Turnstile is on. */
function ResetRequestForm({
  action,
  siteKey,
  captchaAction = 'password-reset',
  defaultEmail,
  onSent,
  initialFailure,
}: ResetRequestFormProps) {
  const t = strings.auth.reset;
  const { run, pending, result } = useServerAction(action, failureOfThrow, { exclusive: true });
  const captcha = useStepCaptcha(siteKey);
  const [waiting, setWaiting] = useState(false);
  const form = useForm<ResetRequestInput>({
    resolver: zodResolver(resetRequestSchema),
    mode: 'onTouched',
    defaultValues: { email: defaultEmail },
  });
  const failure = result && !result.ok ? result : initialFailure;

  const submit = async (values: ResetRequestInput) => {
    if (!captcha.ready) {
      setWaiting(true);
      return;
    }
    setWaiting(false);
    const answer = await run({ email: values.email, captchaToken: captcha.token });
    captcha.renew();
    if (answer?.ok) onSent(values.email.trim());
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col">
      <FailureNotice failure={failure} />
      <TextField
        label={t.email}
        type="email"
        autoComplete="username"
        inputMode="email"
        autoCapitalize="none"
        spellCheck={false}
        error={form.formState.errors.email?.message}
        {...form.register('email')}
      />
      {siteKey ? (
        <Turnstile
          siteKey={siteKey}
          action={captchaAction}
          label={strings.auth.signIn.captcha}
          resetKey={captcha.round}
          onToken={(token) => {
            captcha.setToken(token);
            if (token) setWaiting(false);
          }}
          onInteractive={captcha.asksForTap}
          className="mt-6"
        />
      ) : null}
      {waiting ? (
        <Notice tone="info" className="mt-4">
          {captcha.needsTap ? strings.auth.signIn.captchaTap : t.captchaWait}
        </Notice>
      ) : null}
      <Button type="submit" size="lg" block loading={pending} className="mt-8">
        {t.submit}
      </Button>
    </form>
  );
}

export { ResetRequestForm };
