import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Notice, Screen, space, toast, type ErrorWords } from '@/ui';
import { CaptchaView } from '../components/CaptchaView';
import { CodeStep } from '../components/CodeStep';
import { NewPasswordFields } from '../components/NewPasswordFields';
import { ResendButton } from '../components/ResendButton';
import { useZodForm } from '../components/useZodForm';
import { useAuthFlowStore } from '../hooks/sessionStore';
import { useCaptcha, useEarlyPass } from '../hooks/useCaptcha';
import { useCooldown } from '../hooks/useCooldown';
import { useResendEmail, useVerifyEmail } from '../hooks/useAuthActions';
import { authMessage, passwordRefused } from '../model/messages';
import { newestError } from '../model/newestError';
import { ROUTES } from '../model/route';
import { chosenPasswordSchema } from '../model/schemas';

export interface EmailCodeViewProps {
  email: string;
  onSubmit: (code: string) => void;
  submitting: boolean;
  error: ErrorWords | null;
  onResend: () => void;
  resending: boolean;
  resendIn: number;
  onBack?: () => void;
  initialCode?: string;
  /** The Turnstile widget while Turnstile is on (W24). */
  captcha?: ReactNode;
  /** The code was right and the password typed at sign-up was refused: another one is chosen. */
  onChoosePassword?: (password: string) => void;
}

function OtherPassword(props: { email: string; submitting: boolean; onSave: (p: string) => void }) {
  const words = strings.auth.emailCode;
  const context = { email: props.email };
  const form = useZodForm(chosenPasswordSchema(context), { password: '', confirm: '' });
  const submit = () => void form.handleSubmit(({ password }) => props.onSave(password))();
  return (
    <View style={styles.form}>
      <NewPasswordFields
        control={form.control}
        label={strings.auth.reset.password}
        context={context}
        errors={form.formState.errors}
        onSubmit={submit}
      />
      <Button label={words.savePassword} onPress={submit} loading={props.submitting} />
    </View>
  );
}

export function EmailCodeView(props: EmailCodeViewProps) {
  const words = strings.auth.emailCode;
  if (props.onChoosePassword) {
    return (
      <Screen
        testID="email-code-password"
        title={strings.auth.reset.codeTitle}
        subtitle={words.otherPassword}
      >
        {props.error ? <Notice tone="danger" message={props.error} /> : null}
        <OtherPassword
          email={props.email}
          submitting={props.submitting}
          onSave={props.onChoosePassword}
        />
      </Screen>
    );
  }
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
  useEarlyPass(captcha);
  // The password is needed on this screen only.
  useEffect(() => () => setPending(null), [setPending]);
  const [refusedCode, setRefusedCode] = useState<string | null>(null);
  if (!pending) return <Redirect href={ROUTES.signUp} />;
  const { email } = pending;
  const error = newestError(verify, resend);
  const confirm = (code: string, password: string, captchaToken?: string) =>
    verify.mutate(
      { email, code, password, captchaToken },
      {
        onSettled: captcha.renew,
        onError: (failure) => {
          if (passwordRefused(failure)) setRefusedCode(code);
        },
      },
    );
  return (
    <EmailCodeView
      email={email}
      onSubmit={(code) => captcha.withPass((token) => confirm(code, pending.password, token))}
      onChoosePassword={
        // The code is proven already, so nothing is checked by a robot check again.
        refusedCode === null ? undefined : (password) => confirm(refusedCode, password)
      }
      submitting={verify.isPending || captcha.waiting}
      error={error ? authMessage(error) : null}
      onResend={() =>
        captcha.withPass((captchaToken) =>
          resend.mutate(
            { email, captchaToken },
            {
              onSettled: captcha.renew,
              onSuccess: () => {
                cooldown.start();
                toast.show(strings.auth.emailCode.sent, 'success');
              },
            },
          ),
        )
      }
      resending={resend.isPending || captcha.waiting}
      resendIn={cooldown.left}
      onBack={router.canGoBack() ? () => router.back() : undefined}
      captcha={<CaptchaView captcha={captcha} />}
    />
  );
}

const styles = StyleSheet.create({
  form: { gap: space(5) },
});
