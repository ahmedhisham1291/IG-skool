import { Redirect, useRouter } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Notice, Screen, space, toast } from '@/ui';
import { CaptchaView } from '../components/CaptchaView';
import { CodeStep } from '../components/CodeStep';
import { ResendButton } from '../components/ResendButton';
import { useAuthFlowStore } from '../hooks/sessionStore';
import { useCaptcha } from '../hooks/useCaptcha';
import { useCooldown } from '../hooks/useCooldown';
import { useResendEmail, useVerifyEmail } from '../hooks/useAuthActions';
import { authMessage } from '../model/messages';
import { ROUTES } from '../model/route';

export interface EmailCodeViewProps {
  email: string;
  onSubmit: (code: string) => void;
  submitting: boolean;
  error: string | null;
  onResend: () => void;
  resending: boolean;
  resendIn: number;
  onBack?: () => void;
  initialCode?: string;
  /** The Turnstile widget while Turnstile is on (W24). */
  captcha?: ReactNode;
}

export function EmailCodeView(props: EmailCodeViewProps) {
  const words = strings.auth.emailCode;
  return (
    <Screen
      testID="email-code"
      title={words.title}
      subtitle={words.subtitle(props.email)}
      onBack={props.onBack}
    >
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      <View style={styles.form}>
        <CodeStep
          label={words.code}
          submitLabel={words.submit}
          onSubmit={props.onSubmit}
          submitting={props.submitting}
          initialCode={props.initialCode}
        />
        {props.captcha}
        <ResendButton
          secondsLeft={props.resendIn}
          onPress={props.onResend}
          loading={props.resending}
        />
      </View>
    </Screen>
  );
}

export function EmailCodeScreen() {
  const router = useRouter();
  const pending = useAuthFlowStore((s) => s.pendingSignUp);
  const setPending = useAuthFlowStore((s) => s.setPendingSignUp);
  const verify = useVerifyEmail();
  const resend = useResendEmail();
  const cooldown = useCooldown(true);
  const captcha = useCaptcha();
  // The password is needed on this screen only.
  useEffect(() => () => setPending(null), [setPending]);
  if (!pending) return <Redirect href={ROUTES.signUp} />;
  const { email } = pending;
  const error = verify.error ?? resend.error;
  return (
    <EmailCodeView
      email={email}
      onSubmit={(code) => verify.mutate({ ...pending, code })}
      submitting={verify.isPending}
      error={error ? authMessage(error) : null}
      onResend={() =>
        captcha.ready &&
        resend.mutate(
          { email, captchaToken: captcha.token },
          {
            onSettled: captcha.renew,
            onSuccess: () => {
              cooldown.start();
              toast.show(strings.auth.emailCode.sent, 'success');
            },
          },
        )
      }
      resending={resend.isPending}
      resendIn={cooldown.left}
      onBack={router.canGoBack() ? () => router.back() : undefined}
      captcha={<CaptchaView captcha={captcha} />}
    />
  );
}

const styles = StyleSheet.create({
  form: { gap: space(5) },
});
