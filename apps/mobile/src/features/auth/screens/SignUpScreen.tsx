import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import { Platform, StyleSheet, View } from 'react-native';
import { env } from '@/lib/env';
import { legalPages, openLegalPage, type LegalPage } from '@/lib/legal';
import { strings } from '@/strings';
import { Button, Input, Notice, PasswordInput, Screen, Text, space } from '@/ui';
import { CaptchaView } from '../components/CaptchaView';
import { OrDivider } from '../components/OrDivider';
import { useZodForm } from '../components/useZodForm';
import { useAuthFlowStore } from '../hooks/sessionStore';
import { useCaptcha } from '../hooks/useCaptcha';
import { useOAuthSignIn, useSignUp } from '../hooks/useAuthActions';
import { authMessage } from '../model/messages';
import type { OAuthProvider } from '../api/oauth';
import { meterLevel } from '../model/password';
import { offeredProviders } from '../model/providers';
import { ROUTES } from '../model/route';
import { signUpSchema, type SignUpValues } from '../model/schemas';

export interface SignUpViewProps {
  onSubmit: (values: SignUpValues) => void;
  onProvider: (provider: OAuthProvider) => void;
  submitting: boolean;
  /** Which provider button is busy. */
  providerBusy: OAuthProvider | null;
  error: string | null;
  onSignIn: () => void;
  onBack?: () => void;
  /** Apple and Google sign-in, shown only where they are offered (model/providers.ts). */
  showApple?: boolean;
  showGoogle?: boolean;
  initial?: Partial<SignUpValues>;
  validateOnMount?: boolean;
  /** The Turnstile widget while Turnstile is on (W24). */
  captcha?: ReactNode;
  captchaReady?: boolean;
  /** The privacy policy and terms on the web panel; none while its address is not set. */
  legalPages?: readonly LegalPage[];
  onLegal?: (page: LegalPage) => void;
}

export function SignUpView(props: SignUpViewProps) {
  const words = strings.auth.signUp;
  const form = useZodForm(
    signUpSchema,
    { email: props.initial?.email ?? '', password: props.initial?.password ?? '' },
    props.validateOnMount,
  );
  const errors = form.formState.errors;
  const [email, password] = useWatch({ control: form.control, name: ['email', 'password'] });
  const submit = () => void form.handleSubmit(props.onSubmit)();
  const busy = props.submitting || props.providerBusy !== null;
  return (
    <Screen
      testID="sign-up"
      title={words.title}
      subtitle={words.subtitle}
      onBack={props.onBack}
      footer={<Button label={words.haveAccount} variant="text" onPress={props.onSignIn} />}
    >
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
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
              error={errors.email?.message}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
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
              purpose="new"
              hint={words.passwordHint}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.password?.message}
              strength={meterLevel(password ?? '', { email })}
              returnKeyType="go"
              onSubmitEditing={submit}
            />
          )}
        />
        {props.captcha}
        <Button
          label={words.submit}
          onPress={submit}
          loading={props.submitting}
          disabled={busy || props.captchaReady === false}
        />
      </View>
      {props.showApple || props.showGoogle ? (
        <>
          <OrDivider label={words.or} />
          <View style={styles.providers}>
            {props.showApple ? (
              <Button
                label={words.apple}
                variant="secondary"
                onPress={() => props.onProvider('apple')}
                loading={props.providerBusy === 'apple'}
                disabled={busy}
              />
            ) : null}
            {props.showGoogle ? (
              <Button
                label={words.google}
                variant="secondary"
                onPress={() => props.onProvider('google')}
                loading={props.providerBusy === 'google'}
                disabled={busy}
              />
            ) : null}
          </View>
        </>
      ) : null}
      <Text variant="caption" tone="textMuted">
        {words.terms}
      </Text>
      {props.legalPages?.length ? (
        <View style={styles.legal}>
          {props.legalPages.map((page) => (
            <Button
              key={page}
              label={words.legal[page]}
              variant="text"
              onPress={() => props.onLegal?.(page)}
            />
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

export function SignUpScreen() {
  const router = useRouter();
  const signUp = useSignUp();
  const oauth = useOAuthSignIn();
  const setPendingEmail = useAuthFlowStore((s) => s.setPendingEmail);
  const error = signUp.error ?? oauth.error;
  const captcha = useCaptcha();
  return (
    <SignUpView
      onSubmit={(values) =>
        signUp.mutate(
          { ...values, captchaToken: captcha.token },
          {
            onSettled: captcha.renew,
            onSuccess: () => {
              setPendingEmail(values.email);
              router.push(ROUTES.emailCode);
            },
          },
        )
      }
      onProvider={(provider) => {
        signUp.reset();
        oauth.mutate(provider);
      }}
      submitting={signUp.isPending}
      providerBusy={oauth.isPending ? (oauth.variables ?? null) : null}
      error={error ? authMessage(error) : null}
      onSignIn={() => router.replace(ROUTES.signIn)}
      onBack={router.canGoBack() ? () => router.back() : undefined}
      {...offeredProviders(env.signInProviders, Platform.OS)}
      captcha={<CaptchaView captcha={captcha} />}
      captchaReady={captcha.ready}
      legalPages={legalPages()}
      onLegal={openLegalPage}
    />
  );
}

const styles = StyleSheet.create({
  form: { gap: space(5) },
  providers: { gap: space(3) },
  legal: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space(4) },
});
