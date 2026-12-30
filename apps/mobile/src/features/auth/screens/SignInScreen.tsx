import { useRouter } from 'expo-router';
import { displayCode, KID_CODE_LENGTH } from '@ig-skool/shared';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Controller } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import {
  Button,
  CodeInput,
  HeaderButton,
  Hero,
  Input,
  Notice,
  PasswordInput,
  Screen,
  Segmented,
  Text,
  space,
  type ErrorWords,
} from '@/ui';
import { CaptchaView } from '../components/CaptchaView';
import { useZodForm } from '../components/useZodForm';
import { useCaptcha, useEarlyPass } from '../hooks/useCaptcha';
import { useAuthFlowStore, type SignOutNotice } from '../hooks/sessionStore';
import { useAdultSignIn, useKidSignIn, useWhatsappSignIn } from '../hooks/useAuthActions';
import { authMessage, authReason } from '../model/messages';
import { ROUTES } from '../model/route';
import { adultSignInSchema, kidSignInSchema, type AdultSignInValues } from '../model/schemas';

export type Who = 'kid' | 'adult';

export interface SignInViewProps {
  who: Who;
  onWhoChange: (who: Who) => void;
  onKidSubmit: (code: string) => void;
  onAdultSubmit: (values: AdultSignInValues) => void;
  submitting: boolean;
  error: ErrorWords | null;
  /** Why the app signed this device out by itself, if it did. */
  notice?: ErrorWords | null;
  onForgot: () => void;
  onCreateAccount: () => void;
  onBack?: () => void;
  initial?: { code?: string; email?: string };
  validateOnMount?: boolean;
  /** A parent may type the WhatsApp number in place of the email (docs/adr/0131). */
  whatsappOn?: boolean;
  /** The robot check while a request waits for it. */
  captcha?: ReactNode;
}

interface FormSlots {
  captcha?: ReactNode;
}

/** The student sign-in: one code from a parent, nothing else (adr 0025). */
function KidForm({
  onSubmit,
  submitting,
  initial,
  validateOnMount,
  captcha,
}: {
  onSubmit: SignInViewProps['onKidSubmit'];
  submitting: boolean;
  initial?: string;
  validateOnMount?: boolean;
} & FormSlots) {
  const words = strings.auth.signIn;
  const [code, setCode] = useState(initial ?? '');
  const [touched, setTouched] = useState(validateOnMount ?? false);
  const parsed = kidSignInSchema.safeParse({ code });
  const error = touched && !parsed.success ? parsed.error.issues[0]?.message : undefined;
  const submit = (value = code) => {
    setTouched(true);
    const result = kidSignInSchema.safeParse({ code: value });
    if (result.success && !submitting) onSubmit(result.data.code);
  };
  return (
    <View style={styles.form}>
      <CodeInput
        label={words.kidCode}
        value={code}
        onChangeText={setCode}
        onComplete={submit}
        length={KID_CODE_LENGTH}
        groupSize={4}
        editable={!submitting}
        error={error}
        testID="kid-code"
      />
      <Text variant="body" tone="textMuted">
        {words.kidCodeHelp}
      </Text>
      {captcha}
      <Button label={words.submit} onPress={() => submit()} loading={submitting} />
    </View>
  );
}

function AdultForm({
  onSubmit,
  submitting,
  onForgot,
  initial,
  validateOnMount,
  whatsappOn = false,
  captcha,
}: {
  onSubmit: SignInViewProps['onAdultSubmit'];
  submitting: boolean;
  onForgot: () => void;
  initial?: string;
  validateOnMount?: boolean;
  whatsappOn?: boolean;
} & FormSlots) {
  const words = strings.auth.signIn;
  const schema = useMemo(() => adultSignInSchema(whatsappOn), [whatsappOn]);
  const form = useZodForm(schema, { identifier: initial ?? '', password: '' }, validateOnMount);
  const errors = form.formState.errors;
  // The keyboard's Go key submits too, and it knows nothing of a disabled button.
  const submit = () => void form.handleSubmit((values) => submitting || onSubmit(values))();
  return (
    <View style={styles.form}>
      <Controller
        control={form.control}
        name="identifier"
        render={({ field }) => (
          <Input
            label={whatsappOn ? words.emailOrNumber : words.email}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.identifier?.message}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={whatsappOn ? 'username' : 'email'}
            textContentType="username"
            returnKeyType="next"
          />
        )}
      />
      <Controller
        control={form.control}
        name="password"
        render={({ field }) => (
          <PasswordInput
            label={words.password}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.password?.message}
            returnKeyType="go"
            onSubmitEditing={submit}
          />
        )}
      />
      <Button label={words.forgot} variant="text" onPress={onForgot} />
      {captcha}
      <Button label={words.submit} onPress={submit} loading={submitting} disabled={submitting} />
    </View>
  );
}

export function SignInView(props: SignInViewProps) {
  const words = strings.auth.signIn;
  const { who } = props;
  return (
    <Screen
      testID="sign-in"
      hero={
        <Hero>
          {props.onBack ? <HeaderButton kind="back" onInk onPress={props.onBack} /> : null}
          <Text variant="display" tone="onInk" accessibilityRole="header">
            {words.title}
          </Text>
        </Hero>
      }
      footer={
        who === 'adult' ? (
          <Button label={words.noAccount} variant="text" onPress={props.onCreateAccount} />
        ) : undefined
      }
    >
      <Segmented
        accessibilityLabel={words.who}
        value={who}
        onChange={props.onWhoChange}
        options={[
          { value: 'kid', label: words.student },
          { value: 'adult', label: words.adult },
        ]}
      />
      {props.notice && !props.error ? <Notice tone="info" message={props.notice} /> : null}
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      {who === 'kid' ? (
        <KidForm
          key="kid"
          onSubmit={props.onKidSubmit}
          submitting={props.submitting}
          initial={props.initial?.code}
          validateOnMount={props.validateOnMount}
          captcha={props.captcha}
        />
      ) : (
        <AdultForm
          key="adult"
          onSubmit={props.onAdultSubmit}
          submitting={props.submitting}
          onForgot={props.onForgot}
          initial={props.initial?.email}
          validateOnMount={props.validateOnMount}
          whatsappOn={props.whatsappOn}
          captcha={props.captcha}
        />
      )}
    </Screen>
  );
}

export function SignInScreen() {
  const router = useRouter();
  const [who, setWho] = useState<Who>('kid');
  const kid = useKidSignIn();
  const adult = useAdultSignIn();
  const setPendingSignUp = useAuthFlowStore((s) => s.setPendingSignUp);
  const notice = useAuthFlowStore((s) => s.notice);
  const handoverCode = useAuthFlowStore((s) => s.handoverCode);
  const setHandoverCode = useAuthFlowStore((s) => s.setHandoverCode);
  const captcha = useCaptcha();
  useEarlyPass(captcha);
  const whatsappOn = useWhatsappSignIn();
  const active = who === 'kid' ? kid : adult;
  // A pass works once: after a refusal the next one is fetched while the person types again.
  const onSettled = (_: unknown, error: unknown) => {
    captcha.renew();
    if (error) captcha.warm();
  };
  const signInKid = (code: string) =>
    captcha.withPass((captchaToken) => kid.mutate({ code, captchaToken }, { onSettled }));

  // "Use on this phone" from the parent's app: sign the child in at once.
  useEffect(() => {
    if (!handoverCode || kid.isPending) return;
    setHandoverCode(null);
    signInKid(handoverCode);
  });

  const changeWho = (next: Who) => {
    captcha.cancel();
    kid.reset();
    adult.reset();
    setWho(next);
  };
  return (
    <SignInView
      who={who}
      onWhoChange={changeWho}
      onKidSubmit={signInKid}
      onAdultSubmit={(values) =>
        captcha.withPass((captchaToken) =>
          adult.mutate(
            { ...values, captchaToken },
            {
              onSettled,
              onError: (error) => {
                if (authReason(error) !== 'email_not_confirmed') return;
                if (values.identifier.kind !== 'email') return;
                setPendingSignUp({ email: values.identifier.email, password: values.password });
                router.push(ROUTES.emailCode);
              },
            },
          ),
        )
      }
      submitting={active.isPending || captcha.waiting}
      error={active.error ? authMessage(active.error, who) : null}
      notice={notice ? NOTICES[notice] : null}
      onForgot={() => router.push(ROUTES.resetPassword)}
      onCreateAccount={() => router.replace(ROUTES.signUp)}
      onBack={router.canGoBack() ? () => router.back() : undefined}
      whatsappOn={whatsappOn}
      initial={handoverCode ? { code: handoverCode } : undefined}
      captcha={<CaptchaView captcha={captcha} />}
    />
  );
}

/** Why this device was signed out by itself. */
const NOTICES: Record<SignOutNotice, ErrorWords> = {
  kid_replaced: { message: strings.auth.signIn.replaced, code: displayCode('session_replaced') },
  parent_replaced: {
    message: strings.auth.signIn.parentReplaced,
    code: displayCode('session_replaced'),
  },
  ended: strings.auth.signIn.ended,
};

const styles = StyleSheet.create({
  form: { gap: space(5) },
});
