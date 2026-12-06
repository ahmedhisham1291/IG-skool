import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Input, Notice, PasswordInput, Screen, Segmented, Text, space } from '@/ui';
import { useZodForm } from '../components/useZodForm';
import { useAuthFlowStore } from '../hooks/sessionStore';
import { useAdultSignIn, useKidSignIn } from '../hooks/useAuthActions';
import { authMessage, authReason } from '../model/messages';
import { ROUTES } from '../model/route';
import {
  adultSignInSchema,
  kidSignInSchema,
  type AdultSignInValues,
  type KidSignInValues,
} from '../model/schemas';

export type Who = 'kid' | 'adult';

export interface SignInViewProps {
  who: Who;
  onWhoChange: (who: Who) => void;
  onKidSubmit: (values: KidSignInValues) => void;
  onAdultSubmit: (values: AdultSignInValues) => void;
  submitting: boolean;
  error: string | null;
  onForgot: () => void;
  onCreateAccount: () => void;
  onBack?: () => void;
  initial?: { username?: string; email?: string };
  validateOnMount?: boolean;
}

function KidForm({
  onSubmit,
  submitting,
  initial,
  validateOnMount,
}: {
  onSubmit: SignInViewProps['onKidSubmit'];
  submitting: boolean;
  initial?: string;
  validateOnMount?: boolean;
}) {
  const words = strings.auth.signIn;
  const form = useZodForm(
    kidSignInSchema,
    { username: initial ?? '', password: '' },
    validateOnMount,
  );
  const errors = form.formState.errors;
  const submit = () => void form.handleSubmit(onSubmit)();
  return (
    <View style={styles.form}>
      <Controller
        control={form.control}
        name="username"
        render={({ field }) => (
          <Input
            label={words.username}
            hint={words.usernameHint}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.username?.message}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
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
      <Text variant="body" tone="textMuted">
        {words.kidForgot}
      </Text>
      <Button label={words.submit} onPress={submit} loading={submitting} />
    </View>
  );
}

function AdultForm({
  onSubmit,
  submitting,
  onForgot,
  initial,
  validateOnMount,
}: {
  onSubmit: SignInViewProps['onAdultSubmit'];
  submitting: boolean;
  onForgot: () => void;
  initial?: string;
  validateOnMount?: boolean;
}) {
  const words = strings.auth.signIn;
  const form = useZodForm(
    adultSignInSchema,
    { email: initial ?? '', password: '' },
    validateOnMount,
  );
  const errors = form.formState.errors;
  const submit = () => void form.handleSubmit(onSubmit)();
  return (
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
      <Button label={words.submit} onPress={submit} loading={submitting} />
    </View>
  );
}

export function SignInView(props: SignInViewProps) {
  const words = strings.auth.signIn;
  const { who } = props;
  return (
    <Screen
      testID="sign-in"
      title={words.title}
      onBack={props.onBack}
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
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      {who === 'kid' ? (
        <KidForm
          key="kid"
          onSubmit={props.onKidSubmit}
          submitting={props.submitting}
          initial={props.initial?.username}
          validateOnMount={props.validateOnMount}
        />
      ) : (
        <AdultForm
          key="adult"
          onSubmit={props.onAdultSubmit}
          submitting={props.submitting}
          onForgot={props.onForgot}
          initial={props.initial?.email}
          validateOnMount={props.validateOnMount}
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
  const setPendingEmail = useAuthFlowStore((s) => s.setPendingEmail);
  const active = who === 'kid' ? kid : adult;
  const changeWho = (next: Who) => {
    kid.reset();
    adult.reset();
    setWho(next);
  };
  return (
    <SignInView
      who={who}
      onWhoChange={changeWho}
      onKidSubmit={(values) => kid.mutate(values)}
      onAdultSubmit={(values) =>
        adult.mutate(values, {
          onError: (error) => {
            if (authReason(error) !== 'email_not_confirmed') return;
            setPendingEmail(values.email);
            router.push(ROUTES.emailCode);
          },
        })
      }
      submitting={active.isPending}
      error={active.error ? authMessage(active.error, who) : null}
      onForgot={() => router.push(ROUTES.resetPassword)}
      onCreateAccount={() => router.replace(ROUTES.signUp)}
      onBack={router.canGoBack() ? () => router.back() : undefined}
    />
  );
}

const styles = StyleSheet.create({
  form: { gap: space(5) },
});
