import { useRouter } from 'expo-router';
import { KeyRound, LogOut, Mail, MessageCircle, Smartphone } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Controller } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import type { PasswordContext } from '@ig-skool/shared';
import { strings } from '@/strings';
import {
  Button,
  ErrorState,
  Notice,
  PasswordInput,
  Row,
  Screen,
  Sheet,
  SkeletonGroup,
  SkeletonRow,
  Text,
  space,
  type ErrorWords,
} from '@/ui';
import { NewPasswordFields } from '../components/NewPasswordFields';
import { useZodForm } from '../components/useZodForm';
import {
  useChangePassword,
  useMethods,
  useRemoveMethod,
  useSignOutEverywhere,
} from '../hooks/useAuthActions';
import { useSessionGate } from '../hooks/useSessionGate';
import { authMessage } from '../model/messages';
import { SECURITY_ROUTES } from '../model/route';
import {
  canRemove,
  changePasswordSchema,
  hasMethod,
  type ChangePasswordValues,
  type Method,
} from '../model/security';
import { whatsappOffered } from '../model/whatsapp';

export type MethodsState =
  | { status: 'loading' }
  | { status: 'error'; message: ErrorWords }
  | { status: 'ready'; methods: Method[] };

type Confirm = null | 'everywhere' | Method;

export interface SecurityViewProps {
  methods: MethodsState;
  /** False for a parent while parents have no second step (docs/adr/0132): nothing names one. */
  secondStep?: boolean;
  whatsappOn: boolean;
  /** The authenticator app is offered by the server (SECOND_STEP_KEY is set); default on. */
  totpOn?: boolean;
  context: PasswordContext;
  onChangePassword: (values: ChangePasswordValues, done: () => void) => void;
  changing: boolean;
  passwordError: ErrorWords | null;
  passwordSaved: boolean;
  onAddTotp: () => void;
  /** Offered to parents while WhatsApp is (docs/adr/0131). */
  onChangeEmail?: () => void;
  onWhatsapp: () => void;
  onRemove: (method: Method, done: () => void) => void;
  removing: boolean;
  removeError: ErrorWords | null;
  onRetry: () => void;
  onSignOutEverywhere: () => void;
  signingOut: boolean;
  onBack?: () => void;
  /** Open a confirmation at once (gallery). */
  initialConfirm?: Confirm;
  initial?: Partial<ChangePasswordValues>;
}

function PasswordSection(props: SecurityViewProps) {
  const words = strings.security.password;
  const schema = useMemo(() => changePasswordSchema(props.context), [props.context]);
  const form = useZodForm(schema, {
    current: props.initial?.current ?? '',
    password: props.initial?.password ?? '',
    confirm: props.initial?.confirm ?? '',
  });
  const errors = form.formState.errors;
  const submit = () =>
    void form.handleSubmit((values) => props.onChangePassword(values, () => form.reset()))();
  return (
    <View style={styles.section}>
      <Text variant="heading">{words.title}</Text>
      <Text variant="body" tone="textMuted">
        {words.body}
      </Text>
      {props.passwordError ? <Notice tone="danger" message={props.passwordError} /> : null}
      {props.passwordSaved ? <Notice tone="success" message={words.saved} /> : null}
      <Controller
        control={form.control}
        name="current"
        render={({ field }) => (
          <PasswordInput
            label={words.current}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.current?.message}
            returnKeyType="next"
          />
        )}
      />
      <NewPasswordFields
        control={form.control}
        label={words.next}
        context={props.context}
        errors={errors}
        onSubmit={submit}
      />
      <Button label={words.submit} variant="secondary" onPress={submit} loading={props.changing} />
    </View>
  );
}

function MethodsSection(props: SecurityViewProps & { onAskRemove: (m: Method) => void }) {
  const words = strings.security.methods;
  const { methods } = props;
  return (
    <View style={styles.section}>
      <Text variant="heading">{words.title}</Text>
      <Text variant="body" tone="textMuted">
        {words.body}
      </Text>
      {methods.status === 'loading' ? (
        <SkeletonGroup>
          <SkeletonRow />
          <SkeletonRow last />
        </SkeletonGroup>
      ) : null}
      {methods.status === 'error' ? (
        <ErrorState message={methods.message} onRetry={props.onRetry} />
      ) : null}
      {methods.status === 'ready' ? (
        <View>
          {methods.methods.map((method, index) => {
            const totp = method.kind === 'totp';
            const removable = canRemove(methods.methods, method.kind);
            return (
              <Row
                key={method.kind}
                icon={totp ? Smartphone : MessageCircle}
                title={totp ? words.totp : words.whatsapp}
                subtitle={totp ? undefined : (method.maskedPhone ?? undefined)}
                value={removable ? words.remove : undefined}
                onPress={removable ? () => props.onAskRemove(method) : undefined}
                accessibilityHint={removable ? words.removeHint : undefined}
                last={index === methods.methods.length - 1}
              />
            );
          })}
          {hasMethod(methods.methods, 'totp') || props.totpOn === false ? null : (
            <Row icon={KeyRound} title={words.addTotp} onPress={props.onAddTotp} last />
          )}
          {props.whatsappOn ? (
            <Button
              label={hasMethod(methods.methods, 'whatsapp') ? words.change : words.addWhatsapp}
              variant="text"
              onPress={props.onWhatsapp}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export function SecurityView(props: SecurityViewProps) {
  const words = strings.security;
  const secondStep = props.secondStep !== false;
  const [confirm, setConfirm] = useState<Confirm>(props.initialConfirm ?? null);
  const removing = confirm && confirm !== 'everywhere' ? confirm : null;
  return (
    <Screen
      testID="security"
      title={words.title}
      subtitle={secondStep ? words.subtitle : words.subtitlePassword}
      onBack={props.onBack}
    >
      <PasswordSection {...props} />
      {props.onChangeEmail ? (
        <View style={styles.section}>
          <Text variant="heading">{words.email.title}</Text>
          <Text variant="body" tone="textMuted">
            {words.email.body}
          </Text>
          <Row icon={Mail} title={words.email.change} onPress={props.onChangeEmail} last />
        </View>
      ) : null}
      {secondStep ? <MethodsSection {...props} onAskRemove={setConfirm} /> : null}
      <View style={styles.section}>
        <Text variant="heading">{words.sessions.title}</Text>
        <Text variant="body" tone="textMuted">
          {words.sessions.body}
        </Text>
        <Row
          icon={LogOut}
          title={words.sessions.everywhere}
          destructive
          last
          onPress={() => setConfirm('everywhere')}
        />
      </View>
      <Sheet
        visible={confirm === 'everywhere'}
        onClose={() => setConfirm(null)}
        title={words.sessions.confirmTitle}
        description={words.sessions.confirmBody}
      >
        <View style={styles.actions}>
          <Button
            label={words.sessions.everywhere}
            destructive
            onPress={props.onSignOutEverywhere}
            loading={props.signingOut}
          />
          <Button label={words.cancel} variant="secondary" onPress={() => setConfirm(null)} />
        </View>
      </Sheet>
      <Sheet
        visible={removing !== null}
        onClose={() => setConfirm(null)}
        title={
          removing?.kind === 'totp'
            ? words.methods.removeTotpTitle
            : words.methods.removeWhatsappTitle
        }
        description={words.methods.removeBody}
      >
        <View style={styles.actions}>
          {props.removeError ? <Notice tone="danger" message={props.removeError} /> : null}
          <Button
            label={words.methods.remove}
            destructive
            loading={props.removing}
            onPress={() => removing && props.onRemove(removing, () => setConfirm(null))}
          />
          <Button label={words.cancel} variant="secondary" onPress={() => setConfirm(null)} />
        </View>
      </Sheet>
    </Screen>
  );
}

export function SecurityScreen() {
  const router = useRouter();
  const { gate, displayName } = useSessionGate();
  const methods = useMethods();
  const change = useChangePassword();
  const remove = useRemoveMethod();
  const everywhere = useSignOutEverywhere();
  const whatsappOn = whatsappOffered(gate);
  const totpOn = gate.status === 'signedIn' && gate.secondStep.totpAvailable;
  const state: MethodsState = methods.data
    ? { status: 'ready', methods: methods.data }
    : methods.error
      ? { status: 'error', message: authMessage(methods.error) }
      : { status: 'loading' };
  return (
    <SecurityView
      methods={state}
      secondStep={gate.status !== 'signedIn' || gate.secondStep.required}
      whatsappOn={whatsappOn}
      totpOn={totpOn}
      context={{ firstName: displayName ?? undefined }}
      onChangePassword={(values, done) => change.mutate(values, { onSuccess: done })}
      changing={change.isPending}
      passwordError={change.error ? authMessage(change.error) : null}
      passwordSaved={change.isSuccess}
      onChangeEmail={
        whatsappOn && gate.status === 'signedIn' && gate.role === 'parent'
          ? () => router.push(SECURITY_ROUTES.email)
          : undefined
      }
      onAddTotp={() => router.push(SECURITY_ROUTES.addAuthenticator)}
      onWhatsapp={() => router.push(SECURITY_ROUTES.whatsapp)}
      onRemove={(method, done) => remove.mutate(method.kind, { onSuccess: done })}
      removing={remove.isPending}
      removeError={remove.error ? authMessage(remove.error) : null}
      onRetry={() => void methods.refetch()}
      onSignOutEverywhere={() => everywhere.mutate()}
      signingOut={everywhere.isPending}
      onBack={router.canGoBack() ? () => router.back() : undefined}
    />
  );
}

const styles = StyleSheet.create({
  section: { gap: space(3), marginBottom: space(8) },
  actions: { gap: space(3) },
});
