import { useRouter } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { Controller } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import type { Identifier } from '@ig-skool/shared';
import { strings } from '@/strings';
import {
  Button,
  CodeInput,
  Input,
  Notice,
  Screen,
  Segmented,
  space,
  toast,
  type InputProps,
  type ErrorWords,
} from '@/ui';
import { CaptchaView } from '../components/CaptchaView';
import { NewPasswordFields } from '../components/NewPasswordFields';
import { ResendButton } from '../components/ResendButton';
import { useZodForm } from '../components/useZodForm';
import { useCaptcha, useEarlyPass } from '../hooks/useCaptcha';
import { useCooldown } from '../hooks/useCooldown';
import { useResetPassword, useSendResetCode, useWhatsappSignIn } from '../hooks/useAuthActions';
import { authMessage } from '../model/messages';
import { newestError } from '../model/newestError';
import { ROUTES } from '../model/route';
import {
  emailOnlySchema,
  newPasswordSchema,
  phoneSchema,
  type NewPasswordValues,
} from '../model/schemas';

export type ResetChannel = Identifier['kind'];

export interface ResetPasswordViewProps {
  /** Where the code was sent, as the parent typed it; null until then. */
  sentTo: Identifier | null;
  onSendCode: (to: Identifier) => void;
  sending: boolean;
  onSave: (values: NewPasswordValues) => void;
  saving: boolean;
  resendIn: number;
  error: ErrorWords | null;
  onBack?: () => void;
  /** WhatsApp is offered: the parent chooses where the code goes (docs/adr/0131). */
  whatsappOn?: boolean;
  initialChannel?: ResetChannel;
  /** The Turnstile widget while Turnstile is on (W24). */
  captcha?: ReactNode;
}

interface AddressStepProps {
  submitting: boolean;
  onSubmit: (to: Identifier) => void;
  captcha?: ReactNode;
}

const EMAIL_FIELD = {
  keyboardType: 'email-address',
  autoCapitalize: 'none',
  autoCorrect: false,
  autoComplete: 'email',
  textContentType: 'username',
} as const satisfies Partial<InputProps>;
const PHONE_FIELD = {
  keyboardType: 'phone-pad',
  autoComplete: 'tel',
  textContentType: 'telephoneNumber',
} as const satisfies Partial<InputProps>;

function EmailStep(props: AddressStepProps) {
  const words = strings.auth.reset;
  const form = useZodForm(emailOnlySchema, { email: '' });
  const submit = () =>
    void form.handleSubmit(({ email }) => props.onSubmit({ kind: 'email', email }))();
  return (
    <View style={styles.form}>
      <Controller
        control={form.control}
        name="email"
        render={({ field }) => (
          <Input
            {...EMAIL_FIELD}
            label={words.email}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={form.formState.errors.email?.message}
            returnKeyType="send"
            onSubmitEditing={submit}
          />
        )}
      />
      {props.captcha}
      <Button label={words.send} onPress={submit} loading={props.submitting} />
    </View>
  );
}

function PhoneStep(props: AddressStepProps) {
  const words = strings.auth.whatsapp;
  const form = useZodForm(phoneSchema, { phone: '+20 ' });
  const submit = () =>
    void form.handleSubmit(({ phone }) => props.onSubmit({ kind: 'phone', phone }))();
  return (
    <View style={styles.form}>
      <Controller
        control={form.control}
        name="phone"
        render={({ field }) => (
          <Input
            {...PHONE_FIELD}
            label={words.number}
            hint={words.numberHint}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={form.formState.errors.phone?.message}
            returnKeyType="send"
            onSubmitEditing={submit}
          />
        )}
      />
      {props.captcha}
      <Button label={strings.auth.reset.send} onPress={submit} loading={props.submitting} />
    </View>
  );
}

function AddressStep(props: ResetPasswordViewProps) {
  const words = strings.auth.reset;
  const [channel, setChannel] = useState<ResetChannel>(props.initialChannel ?? 'email');
  const step = { submitting: props.sending, onSubmit: props.onSendCode, captcha: props.captcha };
  if (!props.whatsappOn) return <EmailStep {...step} />;
  return (
    <>
      <Segmented
        accessibilityLabel={words.channel}
        value={channel}
        onChange={setChannel}
        options={[
          { value: 'email', label: words.email },
          { value: 'phone', label: words.whatsapp },
        ]}
      />
      {channel === 'email' ? <EmailStep {...step} /> : <PhoneStep {...step} />}
    </>
  );
}

function NewPasswordStep(props: ResetPasswordViewProps & { to: Identifier }) {
  const words = strings.auth.reset;
  const email = props.to.kind === 'email' ? props.to.email : undefined;
  const schema = useMemo(() => newPasswordSchema({ email }), [email]);
  const form = useZodForm(schema, { code: '', password: '', confirm: '' });
  const errors = form.formState.errors;
  const submit = () => void form.handleSubmit(props.onSave)();
  return (
    <View style={styles.form}>
      <Controller
        control={form.control}
        name="code"
        render={({ field }) => (
          <CodeInput
            label={email ? words.code : words.codeWhatsapp}
            value={field.value}
            onChangeText={field.onChange}
            error={errors.code?.message}
            autoFocus
          />
        )}
      />
      <NewPasswordFields
        control={form.control}
        label={words.password}
        context={{ email }}
        errors={errors}
        onSubmit={submit}
      />
      <Button label={words.submit} onPress={submit} loading={props.saving} />
      {props.captcha}
      <ResendButton
        secondsLeft={props.resendIn}
        onPress={() => props.onSendCode(props.to)}
        loading={props.sending}
      />
    </View>
  );
}

const typed = (to: Identifier) => (to.kind === 'email' ? to.email : to.phone);

export function ResetPasswordView(props: ResetPasswordViewProps) {
  const words = strings.auth.reset;
  const { sentTo } = props;
  return (
    <Screen
      testID="reset-password"
      title={sentTo ? words.codeTitle : words.title}
      subtitle={
        sentTo
          ? words.codeSubtitle(typed(sentTo))
          : props.whatsappOn
            ? words.subtitleChoice
            : words.subtitle
      }
      onBack={props.onBack}
    >
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      {sentTo ? <NewPasswordStep {...props} to={sentTo} /> : <AddressStep {...props} />}
    </Screen>
  );
}

export function ResetPasswordScreen() {
  const router = useRouter();
  const [sentTo, setSentTo] = useState<Identifier | null>(null);
  const send = useSendResetCode();
  const reset = useResetPassword();
  const cooldown = useCooldown();
  const error = newestError(send, reset);
  const captcha = useCaptcha();
  useEarlyPass(captcha);
  const words = strings.auth.reset;
  return (
    <ResetPasswordView
      sentTo={sentTo}
      whatsappOn={useWhatsappSignIn()}
      onSendCode={(to) =>
        !send.isPending &&
        captcha.withPass((captchaToken) =>
          send.mutate(
            { to, captchaToken },
            {
              onSettled: captcha.renew,
              onSuccess: () => {
                setSentTo(to);
                cooldown.start();
                toast.show(to.kind === 'email' ? words.sentNeutral : words.sentNeutralWhatsapp);
              },
            },
          ),
        )
      }
      sending={send.isPending || (captcha.waiting && !reset.isPending)}
      onSave={(values) =>
        sentTo &&
        captcha.withPass((captchaToken) =>
          reset.mutate(
            { to: sentTo, ...values, captchaToken },
            {
              onSettled: captcha.renew,
              onSuccess: () => {
                // The email way ends signed in; the WhatsApp way ends every session.
                toast.show(sentTo.kind === 'email' ? words.done : words.doneSignIn, 'success');
                router.replace(ROUTES.signIn);
              },
            },
          ),
        )
      }
      saving={reset.isPending || captcha.waiting}
      resendIn={cooldown.left}
      error={error ? authMessage(error) : null}
      onBack={() => {
        captcha.cancel();
        if (sentTo) setSentTo(null);
        else router.back();
      }}
      captcha={<CaptchaView captcha={captcha} />}
    />
  );
}

const styles = StyleSheet.create({
  form: { gap: space(5) },
});
