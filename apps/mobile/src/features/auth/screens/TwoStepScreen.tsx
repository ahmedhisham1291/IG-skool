import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Notice, Screen, Segmented, Text, space, toast, type ErrorWords } from '@/ui';
import { CaptchaView } from '../components/CaptchaView';
import { CodeStep } from '../components/CodeStep';
import { ResendButton } from '../components/ResendButton';
import { useCaptcha } from '../hooks/useCaptcha';
import { useCooldown } from '../hooks/useCooldown';
import { useSendSignInCode, useSignOut, useVerifyStep } from '../hooks/useAuthActions';
import { useSessionGate } from '../hooks/useSessionGate';
import { stepLocked, stepMessage } from '../model/messages';
import { ROUTES } from '../model/route';

export type TwoStepMethod = 'whatsapp' | 'app';

export interface TwoStepViewProps {
  methods: readonly TwoStepMethod[];
  method: TwoStepMethod;
  onMethodChange: (method: TwoStepMethod) => void;
  maskedPhone: string | null;
  /** WhatsApp: whether a code has been sent in this visit. */
  codeSent: boolean;
  onSend: () => void;
  sending: boolean;
  resendIn: number;
  onVerify: (code: string) => void;
  verifying: boolean;
  error: ErrorWords | null;
  /** Too many wrong codes: the method is locked and the session is gone, so only the way back is offered. */
  locked?: boolean;
  onSignOut: () => void;
  /** A lost number may be replaced from this session. */
  onReplaceNumber?: () => void;
  /** The WhatsApp number is the only second step: how to come back without it. */
  numberOnly?: boolean;
  /** The Turnstile widget for a WhatsApp send while Turnstile is on. */
  captcha?: ReactNode;
  captchaReady?: boolean;
}

export function TwoStepView(props: TwoStepViewProps) {
  const words = strings.auth.twoStep;
  const phone = props.maskedPhone ?? '';
  const whatsapp = props.method === 'whatsapp';
  return (
    <Screen
      testID="two-step"
      title={words.title}
      footer={
        props.locked ? null : (
          <Button label={words.signOut} variant="text" onPress={props.onSignOut} />
        )
      }
    >
      {props.methods.length > 1 && !props.locked ? (
        <Segmented
          accessibilityLabel={words.method}
          value={props.method}
          onChange={props.onMethodChange}
          options={props.methods.map((m) => ({
            value: m,
            label: m === 'whatsapp' ? words.whatsapp : words.app,
          }))}
        />
      ) : null}
      <Text variant="bodyLarge" tone="textMuted">
        {whatsapp
          ? props.codeSent
            ? words.whatsappSent(phone)
            : words.whatsappBody(phone)
          : words.appBody}
      </Text>
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      {whatsapp && !props.locked ? props.captcha : null}
      {props.locked ? (
        <Button label={words.backToSignIn} onPress={props.onSignOut} />
      ) : whatsapp && !props.codeSent ? (
        <Button
          label={words.send}
          onPress={props.onSend}
          loading={props.sending}
          disabled={props.captchaReady === false}
        />
      ) : (
        <View style={styles.form}>
          <CodeStep
            key={props.method}
            label={words.code}
            submitLabel={words.submit}
            onSubmit={props.onVerify}
            submitting={props.verifying}
          />
          {whatsapp ? (
            <ResendButton
              secondsLeft={props.resendIn}
              onPress={props.onSend}
              loading={props.sending}
              label={words.resend}
            />
          ) : null}
        </View>
      )}
      {props.onReplaceNumber && !props.locked ? (
        <Button label={words.replaceNumber} variant="text" onPress={props.onReplaceNumber} />
      ) : (
        <Text variant="caption" tone="textMuted">
          {props.numberOnly ? words.lostNumber : words.lost}
        </Text>
      )}
    </Screen>
  );
}

export function TwoStepScreen() {
  const router = useRouter();
  const { gate } = useSessionGate();
  const step = gate.status === 'signedIn' ? gate.secondStep : null;
  const methods: TwoStepMethod[] = [];
  if (step?.hasPhone && gate.status === 'signedIn' && gate.whatsappAvailable)
    methods.push('whatsapp');
  if (step?.hasTotp && step.totpAvailable) methods.push('app');
  if (methods.length === 0 && step?.hasPhone) methods.push('whatsapp');

  const [chosen, setChosen] = useState<TwoStepMethod | null>(null);
  const method = chosen ?? methods[0] ?? 'app';
  const [sentTo, setSentTo] = useState<string | null>(null);
  const send = useSendSignInCode();
  const verify = useVerifyStep();
  const signOut = useSignOut();
  const cooldown = useCooldown();
  const captcha = useCaptcha();
  const error = (method === 'whatsapp' ? send.error : null) ?? verify.error;

  return (
    <TwoStepView
      methods={methods}
      method={method}
      onMethodChange={(next) => {
        verify.reset();
        setChosen(next);
      }}
      maskedPhone={sentTo ?? step?.maskedPhone ?? null}
      codeSent={sentTo !== null}
      onSend={() => {
        if (!captcha.ready) return;
        send.mutate(captcha.token, {
          onSuccess: (masked) => {
            setSentTo(masked);
            cooldown.start();
            toast.show(strings.auth.emailCode.sent, 'success');
          },
          onSettled: captcha.renew,
        });
      }}
      sending={send.isPending}
      resendIn={cooldown.left}
      onVerify={(code) => verify.mutate({ method: method === 'app' ? 'totp' : 'whatsapp', code })}
      verifying={verify.isPending}
      error={error ? stepMessage(error, methods.length > 1) : null}
      locked={stepLocked(error)}
      onSignOut={() => signOut.mutate()}
      onReplaceNumber={
        step?.canReplaceNumber ? () => router.push(ROUTES.verifyWhatsapp) : undefined
      }
      numberOnly={
        gate.status === 'signedIn' && gate.role === 'parent' && !!step?.hasPhone && !step.hasTotp
      }
      captcha={<CaptchaView captcha={captcha} />}
      captchaReady={captcha.ready}
    />
  );
}

const styles = StyleSheet.create({
  form: { gap: space(5) },
});
