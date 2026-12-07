// Adding an authenticator app and changing the WhatsApp number from the Security screen (W24).
// They reuse the enrolment views of sign-up; only what happens on success differs.
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking } from 'react-native';
import { strings } from '@/strings';
import { toast } from '@/ui';
import type { PendingChallenge } from '../api/mfa';
import {
  useAddTotp,
  useEnrollTotp,
  useEnrollWhatsapp,
  useReplaceWhatsapp,
  useResendWhatsapp,
} from '../hooks/useAuthActions';
import { useCooldown } from '../hooks/useCooldown';
import { authMessage } from '../model/messages';
import { maskPhone } from '../model/phone';
import { SECURITY_ROUTES } from '../model/route';
import { isOtpauthUri } from '../model/totp';
import { AddAuthenticatorView, type SetupState } from './AddAuthenticatorScreen';
import { VerifyWhatsappView } from './VerifyWhatsappScreen';

export function SecurityAuthenticatorScreen() {
  const router = useRouter();
  const enroll = useEnrollTotp();
  const add = useAddTotp();
  const { mutate } = enroll;
  useEffect(() => {
    mutate();
  }, [mutate]);
  const setup = enroll.data;
  const state: SetupState = setup
    ? { status: 'ready', setup }
    : enroll.error
      ? { status: 'error', message: authMessage(enroll.error) }
      : { status: 'loading' };
  return (
    <AddAuthenticatorView
      state={state}
      onRetry={() => mutate()}
      onOpenApp={() => {
        if (setup && isOtpauthUri(setup.uri)) {
          Linking.openURL(setup.uri).catch(() => toast.show(strings.auth.authenticator.keyHint));
        }
      }}
      onVerify={(code) =>
        setup &&
        add.mutate(
          { factorId: setup.factorId, code },
          {
            onSuccess: () => {
              toast.show(strings.security.methods.added, 'success');
              router.back();
            },
          },
        )
      }
      verifying={add.isPending}
      error={add.error ? authMessage(add.error) : null}
      onBack={() => router.back()}
    />
  );
}

export function SecurityWhatsappScreen() {
  const router = useRouter();
  const [pending, setPending] = useState<PendingChallenge | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const enroll = useEnrollWhatsapp();
  const resend = useResendWhatsapp();
  const replace = useReplaceWhatsapp();
  const cooldown = useCooldown();
  const error = enroll.error ?? resend.error ?? replace.error;
  return (
    <VerifyWhatsappView
      sentTo={sentTo}
      onSendCode={(phone) =>
        enroll.mutate(phone, {
          onSuccess: (challenge) => {
            setPending(challenge);
            setSentTo(maskPhone(phone));
            cooldown.start();
          },
        })
      }
      sending={enroll.isPending}
      onVerify={(code) =>
        pending &&
        replace.mutate(
          { pending, code },
          {
            onSuccess: () => {
              toast.show(strings.security.methods.numberSaved, 'success');
              router.back();
            },
          },
        )
      }
      verifying={replace.isPending}
      onResend={() =>
        pending &&
        resend.mutate(pending.factorId, {
          onSuccess: (challenge) => {
            setPending(challenge);
            cooldown.start();
          },
        })
      }
      resending={resend.isPending}
      resendIn={cooldown.left}
      onChangeNumber={() => {
        enroll.reset();
        replace.reset();
        setSentTo(null);
        setPending(null);
      }}
      onUseAuthenticator={() => router.replace(SECURITY_ROUTES.addAuthenticator)}
      hideAuthenticator
      onBack={() => router.back()}
      error={error ? authMessage(error) : null}
    />
  );
}
