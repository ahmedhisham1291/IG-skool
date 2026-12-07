import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Card, Notice, Screen, Text, space, toast } from '@/ui';
import { CaptchaView } from '../components/CaptchaView';
import { CodeStep } from '../components/CodeStep';
import { useRegisterDevice, useSignOut } from '../hooks/useAuthActions';
import { useCaptcha } from '../hooks/useCaptcha';
import { useSessionGate } from '../hooks/useSessionGate';
import { authMessage } from '../model/messages';

export interface KidDeviceViewProps {
  whatsappAvailable: boolean;
  onSubmit: (code: string) => void;
  submitting: boolean;
  onSendWhatsapp: () => void;
  sending: boolean;
  /** Masked number the last code went to. */
  sentTo: string | null;
  error: string | null;
  onSignOut: () => void;
  /** The Turnstile widget while Turnstile is on (W24). */
  captcha?: ReactNode;
}

export function KidDeviceView(props: KidDeviceViewProps) {
  const words = strings.auth.kidDevice;
  return (
    <Screen
      testID="kid-device"
      title={words.title}
      subtitle={words.subtitle}
      footer={<Button label={words.signOut} variant="text" onPress={props.onSignOut} />}
    >
      <Card>
        <Text variant="label">{words.howTitle}</Text>
        <Text variant="body" tone="textMuted">
          {words.howBody}
        </Text>
      </Card>
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      {props.sentTo && !props.error ? (
        <Notice tone="success" message={words.sentTo(props.sentTo)} />
      ) : null}
      <View style={styles.form}>
        <CodeStep
          label={words.code}
          submitLabel={words.submit}
          onSubmit={props.onSubmit}
          submitting={props.submitting}
          autoFocus={false}
        />
        {props.whatsappAvailable ? props.captcha : null}
        {props.whatsappAvailable ? (
          <Button
            label={words.sendWhatsapp}
            variant="text"
            onPress={props.onSendWhatsapp}
            loading={props.sending}
          />
        ) : null}
      </View>
    </Screen>
  );
}

export function KidDeviceScreen() {
  const { gate } = useSessionGate();
  const device = gate.status === 'signedIn' ? gate.device : null;
  const pending = device?.status === 'code_required' ? device : null;
  const submit = useRegisterDevice();
  const send = useRegisterDevice();
  const signOut = useSignOut();
  const error = submit.error ?? send.error;
  const sent = send.data?.status === 'code_required' ? send.data.sentTo : null;
  const captcha = useCaptcha();
  return (
    <KidDeviceView
      whatsappAvailable={pending?.whatsappAvailable ?? false}
      onSubmit={(code) => submit.mutate({ code })}
      submitting={submit.isPending}
      onSendWhatsapp={() =>
        captcha.ready &&
        send.mutate(
          { sendWhatsapp: true, captchaToken: captcha.token },
          {
            onSettled: captcha.renew,
            onSuccess: () => toast.show(strings.auth.kidDevice.sent, 'success'),
          },
        )
      }
      sending={send.isPending}
      sentTo={sent ?? null}
      error={error ? authMessage(error, 'kid') : null}
      onSignOut={() => signOut.mutate()}
      captcha={<CaptchaView captcha={captcha} />}
    />
  );
}

const styles = StyleSheet.create({
  form: { gap: space(4) },
});
