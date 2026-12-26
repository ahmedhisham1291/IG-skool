'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { TextField } from '@/ui/field';
import { useStepCaptcha } from '../hooks/use-step-captcha';
import { fail, type AuthFailure, type AuthResult } from '../model/failures';
import {
  phoneSchema,
  type PasswordInput,
  type PhoneInput,
  type ResetPhoneCodeInput,
  type TicketPasswordInput,
} from '../model/schemas';
import { AuthHeading } from './auth-frame';
import { CodeForm } from './code-form';
import { FailureNotice } from './failure-notice';
import { PasswordForm } from './password-form';
import { StepCaptcha } from './step-captcha';

export interface PhoneResetActions {
  request: (input: PhoneInput) => Promise<AuthResult>;
  verify: (input: ResetPhoneCodeInput) => Promise<AuthResult<{ ticket: string }>>;
  finish: (input: TicketPasswordInput) => Promise<AuthResult>;
}

export type PhoneResetStep =
  { step: 'number' } | { step: 'code'; phone: string } | { step: 'password'; ticket: string };

interface PhoneResetProps {
  actions: PhoneResetActions;
  siteKey: string | null;
  /** The choice between email and WhatsApp, shown above the number. */
  choice: React.ReactNode;
  /** For the gallery. */
  initial?: PhoneResetStep;
}

function NumberForm({
  action,
  siteKey,
  onSent,
}: {
  action: PhoneResetActions['request'];
  siteKey: string | null;
  onSent: (phone: string) => void;
}) {
  const t = strings.auth.setup;
  const onThrow = useCallback(() => fail('network'), []);
  const { run, pending, result } = useServerAction(action, onThrow, { exclusive: true });
  const captcha = useStepCaptcha(siteKey);
  const form = useForm<PhoneInput>({
    resolver: zodResolver(phoneSchema),
    mode: 'onTouched',
    defaultValues: { phone: '' },
  });
  const submit = async ({ phone }: PhoneInput) => {
    const answer = await run({ phone, captchaToken: captcha.token });
    captcha.renew();
    if (answer?.ok) onSent(phone);
  };
  return (
    <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col">
      <FailureNotice failure={result && !result.ok ? result.failure : null} />
      <TextField
        label={t.phone}
        hint={t.phoneHint}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        error={form.formState.errors.phone?.message}
        {...form.register('phone')}
      />
      <StepCaptcha captcha={captcha} action="password-reset" />
      <Button
        type="submit"
        size="lg"
        block
        loading={pending}
        disabled={!captcha.ready}
        className="mt-8"
      >
        {strings.auth.reset.submit}
      </Button>
    </form>
  );
}

/** "Forgot password?" by WhatsApp: the number, its code, then the new password typed twice. */
function PhoneReset({ actions, siteKey, choice, initial }: PhoneResetProps) {
  const t = strings.auth.reset;
  const [state, setState] = useState<PhoneResetStep>(initial ?? { step: 'number' });
  const [failure, setFailure] = useState<AuthFailure | null>(null);
  const onThrow = useCallback(() => fail('network'), []);
  const verify = useServerAction(actions.verify, onThrow, { exclusive: true });
  const { finish } = actions;
  const ticket = state.step === 'password' ? state.ticket : '';
  const save = useCallback(
    (input: PasswordInput) => finish({ ...input, ticket }),
    [finish, ticket],
  );

  if (state.step === 'password') {
    return (
      <>
        <AuthHeading title={strings.auth.password.title} body={t.newPasswordBody} />
        <PasswordForm action={save} context={NO_CONTEXT} />
      </>
    );
  }
  if (state.step === 'code') {
    const { phone } = state;
    return (
      <>
        <AuthHeading title={t.codeTitle} body={t.sentWhatsapp} />
        <CodeForm
          submitLabel={t.codeSubmit}
          pending={verify.pending}
          failure={failure}
          onSubmit={(code) =>
            void verify.run({ phone, code }).then((answer) => {
              if (answer?.ok) setState({ step: 'password', ticket: answer.data.ticket });
              else setFailure(answer?.failure ?? null);
            })
          }
        />
        <Button
          variant="tertiary"
          className="mt-6 self-start"
          onClick={() => {
            setFailure(null);
            setState({ step: 'number' });
          }}
        >
          {t.again}
        </Button>
      </>
    );
  }
  return (
    <>
      <AuthHeading title={t.title} body={t.bodyChoice} />
      {choice}
      <NumberForm
        action={actions.request}
        siteKey={siteKey}
        onSent={(phone) => setState({ step: 'code', phone })}
      />
    </>
  );
}

/** Whose account it is, is not known here: the server checks the name and the email. */
const NO_CONTEXT = {};

export { PhoneReset };
