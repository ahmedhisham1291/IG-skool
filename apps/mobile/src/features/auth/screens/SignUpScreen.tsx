import { useRouter } from 'expo-router';
import { useMemo, type ReactNode } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import { Platform, StyleSheet, View } from 'react-native';
import { env } from '@/lib/env';
import { legalPages, openLegalPage, type LegalPage } from '@/lib/legal';
import { strings } from '@/strings';
import { Button, Input, Notice, Screen, Text, space, type ErrorWords } from '@/ui';
import { CaptchaView } from '../components/CaptchaView';
import { NewPasswordFields } from '../components/NewPasswordFields';
import { OrDivider } from '../components/OrDivider';
import { useZodForm } from '../components/useZodForm';
import { useAuthFlowStore } from '../hooks/sessionStore';
import { useCaptcha } from '../hooks/useCaptcha';
import { useOAuthSignIn, useSignUp, useWhatsappSignIn } from '../hooks/useAuthActions';
import { authMessage } from '../model/messages';
import type { OAuthProvider } from '../api/oauth';
import { offeredProviders } from '../model/providers';
import { ROUTES } from '../model/route';
import { signUpSchema, type SignUpValues } from '../model/schemas';

export interface SignUpViewProps {
  onSubmit: (values: SignUpValues) => void;
  onProvider: (provider: OAuthProvider) => void;
  submitting: boolean;
  /** Which provider button is busy. */
  providerBusy: OAuthProvider | null;
  error: ErrorWords | null;
  onSignIn: () => void;
  onBack?: () => void;
  /** Apple and Google sign-in, shown only where they are offered (model/providers.ts). */
  showApple?: boolean;
  showGoogle?: boolean;
  initial?: Partial<SignUpValues>;
  validateOnMount?: boolean;
  /** WhatsApp is offered: the number is asked here and verified after the email. */
  whatsappOn?: boolean;
  /** The Turnstile widget while Turnstile is on (W24). */
  captcha?: ReactNode;
  captchaReady?: boolean;
  /** The privacy policy and terms on the web panel; none while its address is not set. */
  legalPages?: readonly LegalPage[];
  onLegal?: (page: LegalPage) => void;
}

export function SignUpView(props: SignUpViewProps) {
  const words = strings.auth.signUp;
  const schema = useMemo(() => signUpSchema(props.whatsappOn ?? false), [props.whatsappOn]);
  const form = useZodForm(
    schema,
    {
      email: props.initial?.email ?? '',
      phone: props.initial?.phone ?? (props.whatsappOn ? '+20 ' : ''),
      password: props.initial?.password ?? '',
      confirm: props.initial?.confirm ?? '',
    },
    props.validateOnMount,
  );
  const errors = form.formState.errors;
  const email = useWatch({ control: form.control, name: 'email' });
  const busy = props.submitting || props.providerBusy !== null;
  const blocked = busy || props.captchaReady === false;
  // The keyboard's Go key submits too, and it knows nothing of a disabled button.
  const submit = () => void form.handleSubmit((values) => blocked || props.onSubmit(values))();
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
        {props.whatsappOn ? (
          <Controller
            control={form.control}
            name="phone"
            render={({ field }) => (
              <Input
                label={strings.auth.whatsapp.number}
                hint={strings.auth.whatsapp.numberHint}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={errors.phone?.message}
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
                returnKeyType="next"
              />
            )}
          />
        ) : null}
        <NewPasswordFields
          control={form.control}
          label={words.password}
          context={{ email }}
          errors={errors}
          onSubmit={submit}
        />
        {props.captcha}
        <Button
          label={words.submit}
          onPress={submit}
          loading={props.submitting}
          disabled={blocked}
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
  const setPendingSignUp = useAuthFlowStore((s) => s.setPendingSignUp);
  const error = signUp.error ?? oauth.error;
  const setPendingPhone = useAuthFlowStore((s) => s.setPendingPhone);
  const captcha = useCaptcha();
  const whatsappOn = useWhatsappSignIn();
  return (
    <SignUpView
      // The fields differ: a form begun before the answer came starts again only then.
      key={whatsappOn ? 'whatsapp' : 'email'}
      whatsappOn={whatsappOn}
      onSubmit={(values) =>
        signUp.mutate(
          { email: values.email, captchaToken: captcha.token },
          {
            onSettled: captcha.renew,
            onSuccess: () => {
              setPendingSignUp({ email: values.email, password: values.password });
              setPendingPhone(whatsappOn ? values.phone : null);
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
