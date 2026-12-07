'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import * as React from 'react';
import { useForm } from 'react-hook-form';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { TextField } from '@/ui/field';
import type { PhoneEnrolment, TotpEnrolment as TotpData } from '../model/enrolment';
import type { MethodKind } from '../model/factors';
import type { AuthFailure, AuthResult } from '../model/failures';
import { phoneSchema, type PhoneInput, type VerifyInput } from '../model/schemas';
import { AuthHeading } from './auth-frame';
import { CodeForm } from './code-form';
import { FailureNotice } from './failure-notice';
import { MethodChoice } from './method-choice';
import { TotpEnrolment } from './totp-enrolment';

export interface SetupActions {
  startTotp: () => Promise<AuthResult<TotpData>>;
  startPhone: (input: PhoneInput) => Promise<AuthResult<PhoneEnrolment>>;
  finish: (input: VerifyInput) => Promise<AuthResult>;
}

export type SetupStep = 'choose' | 'totp' | 'phone' | 'phone-code';

interface SetupFlowProps {
  actions: SetupActions;
  whatsappOn: boolean;
  next?: string;
  /** The final button; "Turn on two-step sign-in" by default. */
  submitLabel?: string;
  /** Called when the finish action succeeds without leaving the page (the Security page). */
  onDone?: () => void;
  /** For the gallery: open on a given step with its data. */
  initial?: {
    step: SetupStep;
    totp?: TotpData;
    phone?: PhoneEnrolment;
    failure?: AuthFailure;
  };
}

function SetupFlow({ actions, whatsappOn, next, submitLabel, onDone, initial }: SetupFlowProps) {
  const t = strings.auth.setup;
  const turnOn = submitLabel ?? t.turnOn;
  const firstStep: SetupStep = initial?.step ?? (whatsappOn ? 'choose' : 'totp');
  const [step, setStep] = React.useState<SetupStep>(firstStep);
  const [choice, setChoice] = React.useState<MethodKind>('totp');
  const [totp, setTotp] = React.useState<TotpData | null>(initial?.totp ?? null);
  const [phone, setPhone] = React.useState<PhoneEnrolment | null>(initial?.phone ?? null);
  const [failure, setFailure] = React.useState<AuthFailure | null>(initial?.failure ?? null);
  const [pending, startTransition] = React.useTransition();

  const { startTotp } = actions;
  const requested = React.useRef(Boolean(initial?.totp));
  React.useEffect(() => {
    if (step !== 'totp' || requested.current) return;
    requested.current = true;
    startTotp()
      .then((result) => {
        if (result.ok) setTotp(result.data);
        else setFailure(result.failure);
      })
      .catch(() => setFailure('network'));
  }, [step, startTotp]);

  function go(next: SetupStep) {
    setFailure(null);
    setStep(next);
  }

  function finish(enrolment: { factorId: string; challengeId: string }, code: string) {
    startTransition(async () => {
      try {
        const result = await actions.finish({ ...enrolment, code, next });
        if (!result.ok) setFailure(result.failure);
        else onDone?.();
      } catch {
        setFailure('network');
      }
    });
  }

  const back = whatsappOn ? (
    <Button type="button" variant="tertiary" className="mt-4" onClick={() => go('choose')}>
      {t.back}
    </Button>
  ) : null;

  if (step === 'choose') {
    return (
      <div>
        <AuthHeading title={t.title} body={t.body} />
        <MethodChoice value={choice} onChange={setChoice} whatsappOn={whatsappOn} />
        <Button
          type="button"
          size="lg"
          block
          className="mt-8"
          onClick={() => go(choice === 'totp' ? 'totp' : 'phone')}
        >
          {t.choose}
        </Button>
      </div>
    );
  }

  if (step === 'totp') {
    return (
      <div>
        <AuthHeading title={t.totpStepTitle} body={t.totpStepBody} />
        <TotpEnrolment enrolment={totp} />
        <div className="mt-8">
          <CodeForm
            onSubmit={(code) => totp && finish(totp, code)}
            pending={pending}
            failure={failure}
            submitLabel={turnOn}
            disabled={!totp}
          />
        </div>
        {back}
      </div>
    );
  }

  if (step === 'phone-code' && phone) {
    return (
      <div>
        <AuthHeading title={strings.auth.verify.title} body={t.phoneCodeBody(phone.maskedPhone)} />
        <CodeForm
          onSubmit={(code) => finish(phone, code)}
          pending={pending}
          failure={failure}
          submitLabel={turnOn}
          resetKey={phone.challengeId}
        />
        <Button type="button" variant="tertiary" className="mt-4" onClick={() => go('phone')}>
          {t.changeNumber}
        </Button>
      </div>
    );
  }

  return (
    <PhoneStep
      startPhone={actions.startPhone}
      initialFailure={failure}
      onSent={(enrolment) => {
        setPhone(enrolment);
        go('phone-code');
      }}
      back={back}
    />
  );
}

function PhoneStep({
  startPhone,
  initialFailure,
  onSent,
  back,
}: {
  startPhone: SetupActions['startPhone'];
  initialFailure: AuthFailure | null;
  onSent: (enrolment: PhoneEnrolment) => void;
  back: React.ReactNode;
}) {
  const t = strings.auth.setup;
  const [failure, setFailure] = React.useState<AuthFailure | null>(initialFailure);
  const [pending, startTransition] = React.useTransition();
  const form = useForm<PhoneInput>({
    resolver: zodResolver(phoneSchema),
    mode: 'onTouched',
    defaultValues: { phone: '' },
  });

  return (
    <div>
      <AuthHeading title={t.phoneStepTitle} body={t.phoneStepBody} />
      <form
        noValidate
        onSubmit={form.handleSubmit((values) =>
          startTransition(async () => {
            try {
              const result = await startPhone(values);
              if (result.ok) onSent(result.data);
              else setFailure(result.failure);
            } catch {
              setFailure('network');
            }
          }),
        )}
      >
        <FailureNotice failure={failure} />
        <TextField
          label={t.phone}
          hint={t.phoneHint}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          error={form.formState.errors.phone?.message}
          {...form.register('phone')}
        />
        <Button type="submit" size="lg" block loading={pending} className="mt-8">
          {t.sendCode}
        </Button>
      </form>
      {back}
    </div>
  );
}

export { SetupFlow };
