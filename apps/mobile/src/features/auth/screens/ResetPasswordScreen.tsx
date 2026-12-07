import { useRouter } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, CodeInput, Input, Notice, PasswordInput, Screen, space, toast } from '@/ui';
import { CaptchaView } from '../components/CaptchaView';
import { ResendButton } from '../components/ResendButton';
import { useZodForm } from '../components/useZodForm';
import { useCaptcha } from '../hooks/useCaptcha';
import { useCooldown } from '../hooks/useCooldown';
import { useResetPassword, useSendResetCode } from '../hooks/useAuthActions';
import { authMessage } from '../model/messages';
import { meterLevel } from '../model/password';
import { ROUTES } from '../model/route';
import { emailOnlySchema, newPasswordSchema, type NewPasswordValues } from '../model/schemas';

export interface ResetPasswordViewProps {
  /** Null until a code was sent. */
  email: string | null;
  onSendCode: (email: string) => void;
  sending: boolean;
  onSave: (values: NewPasswordValues) => void;
  saving: boolean;
  resendIn: number;
  error: string | null;
  onBack?: () => void;
  initialEmail?: string;
  /** The Turnstile widget while Turnstile is on (W24). */
  captcha?: ReactNode;
}

function EmailStep(props: ResetPasswordViewProps) {
  const words = strings.auth.reset;
  const form = useZodForm(emailOnlySchema, { email: props.initialEmail ?? '' });
  const submit = () => void form.handleSubmit((values) => props.onSendCode(values.email))();
  return (
    <View style={styles.form}>
      <Controller
        control={form.control}
        name="email"
        render={({ field }) => (
          <Input
            label={words.email}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={form.formState.errors.email?.message}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="username"
            returnKeyType="send"
            onSubmitEditing={submit}
          />
        )}
      />
      {props.captcha}
      <Button label={words.send} onPress={submit} loading={props.sending} />
    </View>
  );
}

function NewPasswordStep(props: ResetPasswordViewProps & { email: string }) {
  const words = strings.auth.reset;
  const schema = useMemo(() => newPasswordSchema({ email: props.email }), [props.email]);
  const form = useZodForm(schema, { code: '', password: '' });
  const errors = form.formState.errors;
  const password = useWatch({ control: form.control, name: 'password' });
  const submit = () => void form.handleSubmit(props.onSave)();
  return (
    <View style={styles.form}>
      <Controller
        control={form.control}
        name="code"
        render={({ field }) => (
          <CodeInput
            label={words.code}
            value={field.value}
            onChangeText={field.onChange}
            error={errors.code?.message}
            autoFocus
          />
        )}
      />
      <Controller
        control={form.control}
        name="password"
        render={({ field }) => (
          <PasswordInput
            label={words.password}
            purpose="new"
            hint={strings.auth.signUp.passwordHint}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.password?.message}
            strength={meterLevel(password ?? '', { email: props.email })}
            returnKeyType="go"
            onSubmitEditing={submit}
          />
        )}
      />
      <Button label={words.submit} onPress={submit} loading={props.saving} />
      {props.captcha}
      <ResendButton
        secondsLeft={props.resendIn}
        onPress={() => props.onSendCode(props.email)}
        loading={props.sending}
      />
    </View>
  );
}

export function ResetPasswordView(props: ResetPasswordViewProps) {
  const words = strings.auth.reset;
  const { email } = props;
  return (
    <Screen
      testID="reset-password"
      title={email ? words.codeTitle : words.title}
      subtitle={email ? words.codeSubtitle(email) : words.subtitle}
      onBack={props.onBack}
    >
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      {email ? <NewPasswordStep {...props} email={email} /> : <EmailStep {...props} />}
    </Screen>
  );
}

export function ResetPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const send = useSendResetCode();
  const reset = useResetPassword();
  const cooldown = useCooldown();
  const error = send.error ?? reset.error;
  const captcha = useCaptcha();
  return (
    <ResetPasswordView
      email={email}
      onSendCode={(address) =>
        captcha.ready &&
        send.mutate(
          { email: address, captchaToken: captcha.token },
          {
            onSettled: captcha.renew,
            onSuccess: () => {
              setEmail(address);
              cooldown.start();
              toast.show(strings.auth.reset.sentNeutral);
            },
          },
        )
      }
      sending={send.isPending}
      onSave={(values) =>
        email &&
        reset.mutate(
          { email, ...values },
          {
            onSuccess: () => {
              toast.show(strings.auth.reset.done, 'success');
              router.replace(ROUTES.signIn);
            },
          },
        )
      }
      saving={reset.isPending}
      resendIn={cooldown.left}
      error={error ? authMessage(error) : null}
      onBack={() => (email ? setEmail(null) : router.back())}
      captcha={<CaptchaView captcha={captcha} />}
    />
  );
}

const styles = StyleSheet.create({
  form: { gap: space(5) },
});
