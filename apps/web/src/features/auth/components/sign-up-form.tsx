'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { TextField } from '@/ui/field';
import { PasswordInput, strengthFor } from '@/ui/password-input';
import { useStepCaptcha } from '../hooks/use-step-captcha';
import { failureOfThrow, type AuthResult, type ShownFailure } from '../model/failures';
import { signUpSchema, type SignUpInput } from '../model/schemas';
import { FailureNotice } from './failure-notice';
import { StepCaptcha } from './step-captcha';

export type SignUpAction = (input: SignUpInput) => Promise<AuthResult>;

interface SignUpFormProps {
  action: SignUpAction;
  siteKey: string | null;
  /** Called with the address once the server has answered; it never says if it is registered. */
  onSent: (email: string, password: string) => void;
  initialFailure?: ShownFailure;
  /** WhatsApp is offered: the number is asked here and verified after the email. */
  whatsappOn?: boolean;
}

/** Email and a new password typed twice, checked by the shared policy with the email as context. */
function SignUpForm({
  action,
  siteKey,
  onSent,
  initialFailure,
  whatsappOn = false,
}: SignUpFormProps) {
  const t = strings.auth.signUp;
  const { run, pending, result } = useServerAction(action, failureOfThrow, { exclusive: true });
  const captcha = useStepCaptcha(siteKey, { early: true });
  const schema = useMemo(() => signUpSchema(whatsappOn), [whatsappOn]);
  const form = useForm<SignUpInput>({
    resolver: zodResolver(schema, undefined, { raw: true }),
    mode: 'onTouched',
    defaultValues: { email: '', password: '', confirm: '', ...(whatsappOn ? { phone: '' } : {}) },
  });
  const [email = '', password = ''] = useWatch({
    control: form.control,
    name: ['email', 'password'],
  });
  const errors = form.formState.errors;
  const failure = result && !result.ok ? result : initialFailure;

  const submit = (values: SignUpInput) =>
    captcha.withPass(async (captchaToken) => {
      const answer = await run({ ...values, captchaToken });
      if (answer?.ok) onSent(values.email.trim(), values.password);
    });

  return (
    <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col">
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
        {whatsappOn ? (
          <TextField
            label={strings.auth.setup.phone}
            hint={strings.auth.setup.phoneHint}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            error={errors.phone?.message}
            {...form.register('phone')}
          />
        ) : null}
        <PasswordInput
          label={t.password}
          hint={strings.auth.password.hint}
          autoComplete="new-password"
          strength={strengthFor(password, { email })}
          error={errors.password?.message}
          {...form.register('password')}
        />
        <PasswordInput
          label={strings.auth.password.repeat}
          autoComplete="new-password"
          error={errors.confirm?.message}
          {...form.register('confirm')}
        />
      </div>
      <StepCaptcha captcha={captcha} action="sign-up" />
      <Button type="submit" size="lg" block loading={pending || captcha.waiting} className="mt-8">
        {t.submit}
      </Button>
      <p className="mt-4 text-text-muted type-body">{t.agree}</p>
    </form>
  );
}

export { SignUpForm };
