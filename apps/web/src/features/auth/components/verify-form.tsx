'use client';

import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { useCooldown } from '../hooks/use-cooldown';
import type { Method } from '../model/factors';
import type { AuthFailure, AuthResult } from '../model/failures';
import { formatCountdown } from '../model/idle-timer';
import type { VerifyInput } from '../model/schemas';
import { AuthHeading } from './auth-frame';
import { CodeForm } from './code-form';

export type SendCodeAction = (input: {
  factorId: string;
}) => Promise<AuthResult<{ challengeId: string }>>;
export type VerifyCodeAction = (input: VerifyInput) => Promise<AuthResult>;

const RESEND_SECONDS = 60;

interface VerifyFormProps {
  methods: Method[];
  sendCode: SendCodeAction;
  verifyCode: VerifyCodeAction;
  next?: string;
  /** For the gallery. */
  initialFailure?: AuthFailure;
  /** For the gallery: do not send a WhatsApp code on arrival. */
  autoSend?: boolean;
}

function VerifyForm({
  methods,
  sendCode,
  verifyCode,
  next,
  initialFailure,
  autoSend = true,
}: VerifyFormProps) {
  const t = strings.auth.verify;
  const [index, setIndex] = React.useState(0);
  const [challengeId, setChallengeId] = React.useState<string | null>(null);
  const [failure, setFailure] = React.useState<AuthFailure | null>(initialFailure ?? null);
  const [pending, startTransition] = React.useTransition();
  const [sending, setSending] = React.useState(false);
  const [sentCount, setSentCount] = React.useState(0);
  const { remainingMs: resendMs, start: startCooldown } = useCooldown(RESEND_SECONDS);
  const method = methods[index];
  const isWhatsapp = method?.kind === 'whatsapp';
  const other = methods.find((m) => m.kind !== method?.kind);

  const send = React.useCallback(
    async (factorId: string) => {
      setSending(true);
      try {
        const result = await sendCode({ factorId });
        if (result.ok) {
          setChallengeId(result.data.challengeId);
          setSentCount((n) => n + 1);
          setFailure(null);
        } else {
          setFailure(result.failure);
        }
        return result.ok ? result.data.challengeId : null;
      } catch {
        setFailure('network');
        return null;
      } finally {
        setSending(false);
      }
    },
    [sendCode],
  );

  const autoSent = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (!autoSend || !method || method.kind !== 'whatsapp' || autoSent.current === method.factorId)
      return;
    autoSent.current = method.factorId;
    startCooldown();
    void send(method.factorId);
  }, [autoSend, method, send, startCooldown]);

  if (!method) return null;

  function submit(code: string) {
    if (!method) return;
    startTransition(async () => {
      const id = challengeId ?? (await send(method.factorId));
      if (!id) return;
      const result = await verifyCode({ factorId: method.factorId, challengeId: id, code, next });
      if (!result.ok) {
        setFailure(result.failure);
        // An authenticator code needs a fresh challenge after a failure.
        if (!isWhatsapp || result.failure === 'code_expired') setChallengeId(null);
      }
    });
  }

  function switchMethod() {
    if (!other) return;
    setIndex(methods.indexOf(other));
    setChallengeId(null);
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
        onSubmit={submit}
        pending={pending}
        failure={failure}
        submitLabel={t.submit}
        resetKey={`${method.factorId}-${sentCount}`}
      />
      <div className="mt-4 flex flex-col items-start">
        {isWhatsapp ? (
          <Button
            type="button"
            variant="tertiary"
            disabled={resendMs > 0 || sending}
            onClick={() => {
              startCooldown();
              void send(method.factorId);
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
