import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Notice, Screen, Segmented, Text, space, toast } from '@/ui';
import type { PendingChallenge } from '../api/mfa';
import { CodeStep } from '../components/CodeStep';
import { ResendButton } from '../components/ResendButton';
import { useCooldown } from '../hooks/useCooldown';
import {
  useSendSignInCode,
  useSignOut,
  useVerifyChallenge,
  useVerifySignInTotp,
} from '../hooks/useAuthActions';
import { useSessionGate } from '../hooks/useSessionGate';
import { authMessage } from '../model/messages';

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
  error: string | null;
  onSignOut: () => void;
}

export function TwoStepView(props: TwoStepViewProps) {
  const words = strings.auth.twoStep;
  const phone = props.maskedPhone ?? '';
  const whatsapp = props.method === 'whatsapp';
  return (
    <Screen
      testID="two-step"
      title={words.title}
      footer={<Button label={words.signOut} variant="text" onPress={props.onSignOut} />}
    >
      {props.methods.length > 1 ? (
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
      {whatsapp && !props.codeSent ? (
        <Button label={words.send} onPress={props.onSend} loading={props.sending} />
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
      <Text variant="caption" tone="textMuted">
        {words.lost}
      </Text>
    </Screen>
  );
}

export function TwoStepScreen() {
  const { gate } = useSessionGate();
  const step = gate.status === 'signedIn' ? gate.secondStep : null;
  const methods: TwoStepMethod[] = [];
  if (step?.hasPhone && gate.status === 'signedIn' && gate.whatsappAvailable)
    methods.push('whatsapp');
  if (step?.hasTotp) methods.push('app');
  if (methods.length === 0 && step?.hasPhone) methods.push('whatsapp');

  const [chosen, setChosen] = useState<TwoStepMethod | null>(null);
  const method = chosen ?? methods[0] ?? 'app';
  const [pending, setPending] = useState<PendingChallenge | null>(null);
  const send = useSendSignInCode();
  const verifyPhone = useVerifyChallenge();
  const verifyApp = useVerifySignInTotp();
  const signOut = useSignOut();
  const cooldown = useCooldown();
  const verify = method === 'whatsapp' ? verifyPhone : verifyApp;
  const error = (method === 'whatsapp' ? send.error : null) ?? verify.error;

  return (
    <TwoStepView
      methods={methods}
      method={method}
      onMethodChange={(next) => {
        verifyPhone.reset();
        verifyApp.reset();
        setChosen(next);
      }}
      maskedPhone={step?.maskedPhone ?? null}
      codeSent={pending !== null}
      onSend={() =>
        send.mutate(undefined, {
          onSuccess: (challenge) => {
            setPending(challenge);
            cooldown.start();
            toast.show(strings.auth.emailCode.sent, 'success');
          },
        })
      }
      sending={send.isPending}
      resendIn={cooldown.left}
      onVerify={(code) => {
        if (method === 'app') verifyApp.mutate(code);
        else if (pending) verifyPhone.mutate({ pending, code });
      }}
      verifying={verify.isPending}
      error={error ? authMessage(error) : null}
      onSignOut={() => signOut.mutate()}
    />
  );
}

const styles = StyleSheet.create({
  form: { gap: space(5) },
});
