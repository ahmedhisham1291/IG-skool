import { useEffect, type ReactNode } from 'react';
import { Controller } from 'react-hook-form';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Input, Notice, Screen, space, type ErrorWords } from '@/ui';
import { CaptchaView } from '../components/CaptchaView';
import { CodeStep } from '../components/CodeStep';
import { ResendButton } from '../components/ResendButton';
import { useZodForm } from '../components/useZodForm';
import { useAuthFlowStore } from '../hooks/sessionStore';
import { useCaptcha } from '../hooks/useCaptcha';
import { useConfirmWhatsapp } from '../hooks/useAuthActions';
import { useSessionGate } from '../hooks/useSessionGate';
import { useWhatsappSetup } from '../hooks/useWhatsappSetup';
import { stepMessage } from '../model/messages';
import { ROUTES } from '../model/route';
import { phoneSchema } from '../model/schemas';

export interface VerifyWhatsappViewProps {
  /** Null while the number is being entered; the masked number once a code was sent. */
  sentTo: string | null;
  onSendCode: (phone: string) => void;
  sending: boolean;
  onVerify: (code: string) => void;
  verifying: boolean;
  onResend: () => void;
  resending: boolean;
  resendIn: number;
  onChangeNumber: () => void;
  onUseAuthenticator: () => void;
  error: ErrorWords | null;
  initialPhone?: string;
  validateOnMount?: boolean;
  /** A back control on the number step, when opened from the Security screen. */
  onBack?: () => void;
  /** Hides the switch to the authenticator app (the Security screen has its own). */
  hideAuthenticator?: boolean;
  /** The Turnstile widget for a send while Turnstile is on. */
  captcha?: ReactNode;
  captchaReady?: boolean;
}

function NumberStep(props: VerifyWhatsappViewProps) {
  const words = strings.auth.whatsapp;
  const form = useZodForm(
    phoneSchema,
    { phone: props.initialPhone ?? '+20 ' },
    props.validateOnMount,
  );
  const submit = () => void form.handleSubmit((values) => props.onSendCode(values.phone))();
  return (
    <View style={styles.form}>
      <Controller
        control={form.control}
        name="phone"
        render={({ field }) => (
          <Input
            label={words.number}
            hint={words.numberHint}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={form.formState.errors.phone?.message}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            returnKeyType="send"
            onSubmitEditing={submit}
          />
        )}
      />
      {props.captcha}
      <Button
        label={words.send}
        onPress={submit}
        loading={props.sending}
        disabled={props.captchaReady === false}
      />
    </View>
  );
}

export function VerifyWhatsappView(props: VerifyWhatsappViewProps) {
  const words = strings.auth.whatsapp;
  const sent = props.sentTo !== null;
  return (
    <Screen
      testID="verify-whatsapp"
      title={sent ? words.codeTitle : words.title}
      subtitle={sent ? words.codeSubtitle(props.sentTo ?? '') : words.subtitle}
      onBack={sent ? props.onChangeNumber : props.onBack}
      footer={
        props.hideAuthenticator ? undefined : (
          <Button
            label={words.useAuthenticator}
            variant="text"
            onPress={props.onUseAuthenticator}
          />
        )
      }
    >
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      {sent ? (
        <View style={styles.form}>
          <CodeStep
            label={words.code}
            submitLabel={words.verify}
            onSubmit={props.onVerify}
            submitting={props.verifying}
          />
          {props.captcha}
          <View style={styles.links}>
            <ResendButton
              secondsLeft={props.resendIn}
              onPress={props.onResend}
              loading={props.resending}
            />
            <Button label={words.changeNumber} variant="text" onPress={props.onChangeNumber} />
          </View>
        </View>
      ) : (
        <NumberStep {...props} />
      )}
    </Screen>
  );
}

export function VerifyWhatsappScreen() {
  const router = useRouter();
  const captcha = useCaptcha();
  const setup = useWhatsappSetup(captcha);
  const verify = useConfirmWhatsapp();
  const { gate } = useSessionGate();
  const replacing = gate.status === 'signedIn' && gate.secondStep.hasPhone;
  const pendingPhone = useAuthFlowStore((s) => s.pendingPhone);
  const setPendingPhone = useAuthFlowStore((s) => s.setPendingPhone);
  // The number typed at sign-up gets its code by itself, once.
  useEffect(() => {
    if (!pendingPhone || !captcha.ready) return;
    setPendingPhone(null);
    setup.send(pendingPhone);
  });
  const error = setup.start.error ?? verify.error;
  return (
    <VerifyWhatsappView
      sentTo={setup.sentTo}
      onSendCode={(phone) => setup.send(phone)}
      sending={setup.start.isPending && setup.sentTo === null}
      onVerify={(code) => verify.mutate(code)}
      verifying={verify.isPending}
      onResend={setup.resend}
      resending={setup.start.isPending && setup.sentTo !== null}
      resendIn={setup.cooldown.left}
      onChangeNumber={() => {
        setup.reset();
        verify.reset();
      }}
      onUseAuthenticator={() => router.replace(ROUTES.addAuthenticator)}
      hideAuthenticator={replacing}
      onBack={replacing ? () => router.replace(ROUTES.twoStep) : undefined}
      error={error ? stepMessage(error) : null}
      captcha={<CaptchaView captcha={captcha} />}
      captchaReady={captcha.ready}
    />
  );
}

const styles = StyleSheet.create({
  form: { gap: space(5) },
  links: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' },
});
