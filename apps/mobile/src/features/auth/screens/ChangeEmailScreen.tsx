// Another email for the account, from the Security screen (docs/adr/0131): a parent who came back
// by WhatsApp because the old mailbox is lost. The new address is proven before it counts.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { isAppError } from '@ig-skool/shared';
import { strings } from '@/strings';
import { Button, Input, Notice, Screen, space, toast, type ErrorWords } from '@/ui';
import { CodeStep } from '../components/CodeStep';
import { ResendButton } from '../components/ResendButton';
import { useZodForm } from '../components/useZodForm';
import { useConfirmEmailChange, useStartEmailChange } from '../hooks/useAuthActions';
import { useCooldown } from '../hooks/useCooldown';
import { authMessage } from '../model/messages';
import { newestError } from '../model/newestError';
import { emailOnlySchema } from '../model/schemas';

export interface ChangeEmailViewProps {
  /** Null while the address is being entered. */
  sentTo: string | null;
  onSend: (email: string) => void;
  sending: boolean;
  resendIn: number;
  onConfirm: (code: string) => void;
  confirming: boolean;
  error: ErrorWords | null;
  onBack: () => void;
  initialEmail?: string;
}

function EmailStep(props: ChangeEmailViewProps) {
  const words = strings.security.email;
  const form = useZodForm(emailOnlySchema, { email: props.initialEmail ?? '' });
  const submit = () => void form.handleSubmit((values) => props.onSend(values.email))();
  return (
    <View style={styles.form}>
      <Controller
        control={form.control}
        name="email"
        render={({ field }) => (
          <Input
            label={words.next}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={form.formState.errors.email?.message}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="send"
            onSubmitEditing={submit}
          />
        )}
      />
      <Button label={words.send} onPress={submit} loading={props.sending} />
    </View>
  );
}

export function ChangeEmailView(props: ChangeEmailViewProps) {
  const words = strings.security.email;
  const { sentTo } = props;
  return (
    <Screen
      testID="change-email"
      title={words.changeTitle}
      subtitle={sentTo ? words.codeBody(sentTo) : words.changeBody}
      onBack={props.onBack}
    >
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      {sentTo ? (
        <View style={styles.form}>
          <CodeStep
            label={words.code}
            submitLabel={words.submit}
            onSubmit={props.onConfirm}
            submitting={props.confirming}
          />
          <ResendButton
            secondsLeft={props.resendIn}
            onPress={() => props.onSend(sentTo)}
            loading={props.sending}
          />
        </View>
      ) : (
        <EmailStep {...props} />
      )}
    </Screen>
  );
}

export function ChangeEmailScreen() {
  const router = useRouter();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const start = useStartEmailChange();
  const confirm = useConfirmEmailChange();
  const cooldown = useCooldown();
  const error = newestError(start, confirm);
  const same = error === start.error && isAppError(error) && error.code === 'conflict';
  return (
    <ChangeEmailView
      sentTo={sentTo}
      onSend={(email) =>
        start.mutate(email, {
          onSuccess: () => {
            setSentTo(email);
            cooldown.start();
          },
        })
      }
      sending={start.isPending}
      resendIn={cooldown.left}
      onConfirm={(code) =>
        confirm.mutate(code, {
          onSuccess: () => {
            toast.show(strings.security.email.saved, 'success');
            router.back();
          },
        })
      }
      confirming={confirm.isPending}
      error={same ? strings.security.email.same : error ? authMessage(error) : null}
      onBack={() => {
        if (!sentTo) return router.back();
        start.reset();
        confirm.reset();
        setSentTo(null);
      }}
    />
  );
}

const styles = StyleSheet.create({
  form: { gap: space(5) },
});
