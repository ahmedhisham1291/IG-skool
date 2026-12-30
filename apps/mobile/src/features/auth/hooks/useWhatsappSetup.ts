// The number step of a WhatsApp set-up or change (adr 0026), for sign-up and the Security screen.
import { useState } from 'react';
import { strings } from '@/strings';
import { toast } from '@/ui';
import { useStartWhatsapp } from './useAuthActions';
import type { Captcha } from './useCaptcha';
import { useCooldown } from './useCooldown';

/**
 * The number step of set-up and change, shared with the Security screen: the number is sent once
 * with a Turnstile pass, kept as pending on the server, and a resend sends to it again.
 */
export function useWhatsappSetup(captcha: Captcha) {
  const [phone, setPhone] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const start = useStartWhatsapp();
  const cooldown = useCooldown();
  const send = (number: string, after?: () => void) => {
    if (start.isPending) return;
    captcha.withPass((captchaToken) =>
      start.mutate(
        { phone: number, captchaToken },
        {
          onSuccess: (masked) => {
            setPhone(number);
            setSentTo(masked);
            cooldown.start();
            after?.();
          },
          onSettled: captcha.renew,
        },
      ),
    );
  };
  return {
    sentTo,
    start,
    /** The number is on its way, its robot check included. */
    sending: start.isPending || captcha.waiting,
    cooldown,
    send,
    resend: () => phone && send(phone, () => toast.show(strings.auth.emailCode.sent, 'success')),
    reset: () => {
      captcha.cancel();
      start.reset();
      setSentTo(null);
      setPhone(null);
    },
  };
}
