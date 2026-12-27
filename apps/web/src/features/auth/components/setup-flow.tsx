'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import * as React from 'react';
import { useForm } from 'react-hook-form';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { TextField } from '@/ui/field';
import type { PhoneEnrolment, TotpEnrolment as TotpData } from '../model/enrolment';
import type { MethodKind } from '../model/factors';
import { failureOfThrow, type AuthResult, type ShownFailure } from '../model/failures';
import { useStepCaptcha } from '../hooks/use-step-captcha';
import { phoneSchema, type PhoneInput, type VerifyInput } from '../model/schemas';
import { AuthHeading } from './auth-frame';
import { CodeForm } from './code-form';
import { FailureNotice } from './failure-notice';
import { MethodChoice } from './method-choice';
import { StepCaptcha } from './step-captcha';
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
  /** The authenticator app is offered by the server; default on. */
  totpOn?: boolean;
  /** A parent starts at the WhatsApp number while it is offered, as in the phone app. */
  phoneFirst?: boolean;
  /** The number typed at sign-up, to fill the field. */
  knownPhone?: string;
  /** Turnstile site key for WhatsApp sends; null while Turnstile is off. */
  siteKey?: string | null;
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
    failure?: ShownFailure;
  };
}

function SetupFlow({
  actions,
  whatsappOn,
  totpOn = true,
  phoneFirst = false,
  knownPhone,
  siteKey = null,
  next,
  submitLabel,
  onDone,
  initial,
}: SetupFlowProps) {
  const t = strings.auth.setup;
  const turnOn = submitLabel ?? t.turnOn;
  const both = whatsappOn && totpOn;
  const offered: SetupStep = whatsappOn ? 'phone' : 'totp';
  const firstStep: SetupStep = initial?.step ?? (both && !phoneFirst ? 'choose' : offered);
  const [step, setStep] = React.useState<SetupStep>(firstStep);
  const [choice, setChoice] = React.useState<MethodKind>('totp');
  const [totp, setTotp] = React.useState<TotpData | null>(initial?.totp ?? null);
  const [phone, setPhone] = React.useState<PhoneEnrolment | null>(initial?.phone ?? null);
  const [failure, setFailure] = React.useState<ShownFailure>(initial?.failure ?? null);
  // A right code ends in a redirect, which must not be taken for a failure (use-server-action.ts).
  const finishing = useServerAction(actions.finish, failureOfThrow);
  const { pending } = finishing;

  const { startTotp } = actions;
  const requested = React.useRef(Boolean(initial?.totp));
  React.useEffect(() => {
    if (step !== 'totp' || requested.current) return;
    requested.current = true;
    startTotp()
      .then((result) => {
        if (result.ok) setTotp(result.data);
        else setFailure(result);
      })
      .catch((error: unknown) => setFailure(failureOfThrow(error)));
  }, [step, startTotp]);

  function go(next: SetupStep) {
    setFailure(null);
    setStep(next);
  }

  async function finish(method: MethodKind, code: string) {
    const result = await finishing.run({ method, code, next });
    if (result?.ok === false) setFailure(result);
    else if (result) onDone?.();
  }

  const back = both ? (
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
            onSubmit={(code) => void (totp && finish('totp', code))}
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
          onSubmit={(code) => void finish('whatsapp', code)}
          pending={pending}
          failure={failure}
          submitLabel={turnOn}
          resetKey={phone.maskedPhone}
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
      siteKey={siteKey}
      knownPhone={knownPhone}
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
  siteKey,
  knownPhone = '',
  initialFailure,
  onSent,
  back,
}: {
  startPhone: SetupActions['startPhone'];
  siteKey: string | null;
  knownPhone?: string;
  initialFailure: ShownFailure;
  onSent: (enrolment: PhoneEnrolment) => void;
  back: React.ReactNode;
}) {
  const t = strings.auth.setup;
  const [failure, setFailure] = React.useState<ShownFailure>(initialFailure);
  const [pending, startTransition] = React.useTransition();
  const captcha = useStepCaptcha(siteKey);
  const form = useForm<PhoneInput>({
    resolver: zodResolver(phoneSchema),
    mode: 'onTouched',
    defaultValues: { phone: knownPhone },
  });

  return (
    <div>
      <AuthHeading title={t.phoneStepTitle} body={t.phoneStepBody} />
      <form
        noValidate
        onSubmit={form.handleSubmit((values) =>
          startTransition(async () => {
            try {
              const result = await startPhone({ ...values, captchaToken: captcha.token });
              if (result.ok) onSent(result.data);
              else setFailure(result);
            } catch (error) {
              setFailure(failureOfThrow(error));
            } finally {
              captcha.renew();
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
        <StepCaptcha captcha={captcha} />
        <Button
          type="submit"
          size="lg"
          block
          loading={pending}
          disabled={!captcha.ready}
          className="mt-8"
        >
          {t.sendCode}
        </Button>
      </form>
      {back}
    </div>
  );
}

export { SetupFlow };
