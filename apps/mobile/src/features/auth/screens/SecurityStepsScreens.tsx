// Adding an authenticator app and changing the WhatsApp number from the Security screen (W24).
// They reuse the enrolment views of sign-up; only what happens on success differs.
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Linking } from 'react-native';
import { strings } from '@/strings';
import { toast } from '@/ui';
import { CaptchaView } from '../components/CaptchaView';
import { useAddTotp, useReplaceWhatsapp, useStartTotp } from '../hooks/useAuthActions';
import { useCaptcha } from '../hooks/useCaptcha';
import { useWhatsappSetup } from '../hooks/useWhatsappSetup';
import { stepMessage } from '../model/messages';
import { SECURITY_ROUTES } from '../model/route';
import { isOtpauthUri } from '../model/totp';
import { AddAuthenticatorView, type SetupState } from './AddAuthenticatorScreen';
import { VerifyWhatsappView } from './VerifyWhatsappScreen';

export function SecurityAuthenticatorScreen() {
  const router = useRouter();
  const enroll = useStartTotp();
  const add = useAddTotp();
  const { mutate } = enroll;
  useEffect(() => {
    mutate();
  }, [mutate]);
  const setup = enroll.data;
  const state: SetupState = setup
    ? { status: 'ready', setup }
    : enroll.error
      ? { status: 'error', message: stepMessage(enroll.error) }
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
        add.mutate(code, {
          onSuccess: () => {
            toast.show(strings.security.methods.added, 'success');
            router.back();
          },
        })
      }
      verifying={add.isPending}
      error={add.error ? stepMessage(add.error) : null}
      onBack={() => router.back()}
    />
  );
}

export function SecurityWhatsappScreen() {
  const router = useRouter();
  const captcha = useCaptcha();
  const setup = useWhatsappSetup(captcha);
  const replace = useReplaceWhatsapp();
  const error = setup.start.error ?? replace.error;
  return (
    <VerifyWhatsappView
      sentTo={setup.sentTo}
      onSendCode={(phone) => setup.send(phone)}
      sending={setup.start.isPending && setup.sentTo === null}
      onVerify={(code) =>
        replace.mutate(code, {
          onSuccess: () => {
            toast.show(strings.security.methods.numberSaved, 'success');
            router.back();
          },
        })
      }
      verifying={replace.isPending}
      onResend={setup.resend}
      resending={setup.start.isPending && setup.sentTo !== null}
      resendIn={setup.cooldown.left}
      onChangeNumber={() => {
        setup.reset();
        replace.reset();
      }}
      onUseAuthenticator={() => router.replace(SECURITY_ROUTES.addAuthenticator)}
      hideAuthenticator
      onBack={() => router.back()}
      error={error ? stepMessage(error) : null}
      captcha={<CaptchaView captcha={captcha} />}
      captchaReady={captcha.ready}
    />
  );
}
