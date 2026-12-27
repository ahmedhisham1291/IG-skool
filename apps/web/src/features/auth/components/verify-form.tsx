'use client';

import * as React from 'react';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { useCooldown } from '../hooks/use-cooldown';
import { useStepCaptcha } from '../hooks/use-step-captcha';
import type { PhoneEnrolment } from '../model/enrolment';
import type { Method } from '../model/factors';
import { failureOfThrow, type AuthResult, type ShownFailure } from '../model/failures';
import { formatCountdown } from '../model/idle-timer';
import type { SendInput, VerifyInput } from '../model/schemas';
import { AuthHeading } from './auth-frame';
import { CodeForm } from './code-form';
import { StepCaptcha } from './step-captcha';

export type SendCodeAction = (input: SendInput) => Promise<AuthResult<PhoneEnrolment>>;
export type VerifyCodeAction = (input: VerifyInput) => Promise<AuthResult>;

const RESEND_SECONDS = 60;

interface VerifyFormProps {
  methods: Method[];
  sendCode: SendCodeAction;
  verifyCode: VerifyCodeAction;
  next?: string;
  /** For the gallery. */
  initialFailure?: ShownFailure;
  /** For the gallery: do not send a WhatsApp code on arrival. */
  autoSend?: boolean;
  /** Turnstile site key; null while Turnstile is off. */
  siteKey?: string | null;
}

function VerifyForm({
  methods,
  sendCode,
  verifyCode,
  next,
  initialFailure,
  autoSend = true,
  siteKey = null,
}: VerifyFormProps) {
  const t = strings.auth.verify;
  const [index, setIndex] = React.useState(0);
  const captcha = useStepCaptcha(siteKey);
  const [failure, setFailure] = React.useState<ShownFailure>(initialFailure ?? null);
  const { run, pending } = useServerAction(verifyCode, failureOfThrow);
  const [sending, setSending] = React.useState(false);
  const [sentCount, setSentCount] = React.useState(0);
  const { remainingMs: resendMs, start: startCooldown } = useCooldown(RESEND_SECONDS);
  const method = methods[index];
  const isWhatsapp = method?.kind === 'whatsapp';
  const other = methods.find((m) => m.kind !== method?.kind);

  const { token, ready, renew } = captcha;
  const send = React.useCallback(async () => {
    setSending(true);
    try {
      const result = await sendCode({ captchaToken: token });
      if (result.ok) {
        setSentCount((n) => n + 1);
        setFailure(null);
      } else {
        setFailure(result);
      }
    } catch (error) {
      setFailure(failureOfThrow(error));
    } finally {
      setSending(false);
      renew();
    }
  }, [sendCode, token, renew]);

  // WhatsApp sends a code on arrival, once a Turnstile pass is ready.
  const autoSent = React.useRef(false);
  React.useEffect(() => {
    if (!autoSend || !ready || method?.kind !== 'whatsapp' || autoSent.current) return;
    autoSent.current = true;
    startCooldown();
    void send();
  }, [autoSend, ready, method, send, startCooldown]);

  if (!method) return null;

  async function submit(code: string) {
    if (!method) return;
    const result = await run({ method: method.kind, code, next });
    if (result?.ok === false) setFailure(result);
  }

  function switchMethod() {
    if (!other) return;
    setIndex(methods.indexOf(other));
    setFailure(null);
  }

  const phone = method.maskedPhone ?? '';
  const body = isWhatsapp
    ? sentCount > 0 || !autoSend
      ? t.bodyWhatsapp(phone)
      : t.bodyWhatsappIdle(phone)
    : t.bodyTotp;

  return (
    <div>
      <AuthHeading title={t.title} body={body} />
      <CodeForm
        onSubmit={(code) => void submit(code)}
        pending={pending}
        failure={failure}
        submitLabel={t.submit}
        resetKey={`${method.kind}-${sentCount}`}
      />
      {isWhatsapp ? <StepCaptcha captcha={captcha} /> : null}
      <div className="mt-4 flex flex-col items-start">
        {isWhatsapp ? (
          <Button
            type="button"
            variant="tertiary"
            disabled={resendMs > 0 || sending || !ready}
            onClick={() => {
              startCooldown();
              void send();
            }}
          >
            {resendMs > 0 ? t.resendIn(formatCountdown(resendMs)) : t.resend}
          </Button>
        ) : null}
        {other ? (
          <Button type="button" variant="tertiary" onClick={switchMethod}>
            {other.kind === 'totp' ? t.useTotp : t.useWhatsapp}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export { VerifyForm };
