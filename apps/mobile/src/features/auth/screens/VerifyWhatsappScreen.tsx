import { useState } from 'react';
import { Controller } from 'react-hook-form';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Input, Notice, Screen, space, toast } from '@/ui';
import type { PendingChallenge } from '../api/mfa';
import { CodeStep } from '../components/CodeStep';
import { ResendButton } from '../components/ResendButton';
import { useZodForm } from '../components/useZodForm';
import { useCooldown } from '../hooks/useCooldown';
import { useEnrollWhatsapp, useResendWhatsapp, useVerifyChallenge } from '../hooks/useAuthActions';
import { authMessage } from '../model/messages';
import { maskPhone } from '../model/phone';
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
  error: string | null;
  initialPhone?: string;
  validateOnMount?: boolean;
  /** A back control on the number step, when opened from the Security screen. */
  onBack?: () => void;
  /** Hides the switch to the authenticator app (the Security screen has its own). */
  hideAuthenticator?: boolean;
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
      <Button label={words.send} onPress={submit} loading={props.sending} />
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
  const [pending, setPending] = useState<PendingChallenge | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const enroll = useEnrollWhatsapp();
  const resend = useResendWhatsapp();
  const verify = useVerifyChallenge();
  const cooldown = useCooldown();
  const error = enroll.error ?? resend.error ?? verify.error;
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
      onVerify={(code) => pending && verify.mutate({ pending, code })}
      verifying={verify.isPending}
      onResend={() =>
        pending &&
        resend.mutate(pending.factorId, {
          onSuccess: (challenge) => {
            setPending(challenge);
            cooldown.start();
            toast.show(strings.auth.emailCode.sent, 'success');
          },
        })
      }
      resending={resend.isPending}
      resendIn={cooldown.left}
      onChangeNumber={() => {
        enroll.reset();
        verify.reset();
        setSentTo(null);
        setPending(null);
      }}
      onUseAuthenticator={() => router.replace(ROUTES.addAuthenticator)}
      error={error ? authMessage(error) : null}
    />
  );
}

const styles = StyleSheet.create({
  form: { gap: space(5) },
  links: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' },
});
