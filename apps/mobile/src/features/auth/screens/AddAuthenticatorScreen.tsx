import { useEffect, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SvgXml } from 'react-native-svg';
import { strings } from '@/strings';
import {
  Button,
  Card,
  ErrorState,
  Notice,
  Screen,
  Sheet,
  Skeleton,
  SkeletonGroup,
  Text,
  colors,
  layout,
  radius,
  space,
  toast,
  type ErrorWords,
} from '@/ui';
import type { TotpSetup } from '../api/mfa';
import { CodeStep } from '../components/CodeStep';
import { useConfirmTotp, useStartTotp } from '../hooks/useAuthActions';
import { useSessionGate } from '../hooks/useSessionGate';
import { stepMessage } from '../model/messages';
import { ROUTES } from '../model/route';
import { whatsappOffered } from '../model/whatsapp';
import { groupKey, isOtpauthUri } from '../model/totp';

export type SetupState =
  | { status: 'loading' }
  | { status: 'error'; message: ErrorWords }
  | { status: 'ready'; setup: TotpSetup };

export interface AddAuthenticatorViewProps {
  state: SetupState;
  onRetry: () => void;
  onOpenApp: () => void;
  onVerify: (code: string) => void;
  verifying: boolean;
  error: ErrorWords | null;
  /** Shown when WhatsApp is offered. */
  onUseWhatsapp?: () => void;
  /** Open the QR sheet at once (gallery). */
  qrOpen?: boolean;
  /** A back control, when opened from the Security screen. */
  onBack?: () => void;
}

function SetupKey({ setup, onOpenApp }: { setup: TotpSetup; onOpenApp: () => void }) {
  const words = strings.auth.authenticator;
  const [qr, setQr] = useState(false);
  return (
    <Card>
      <Text variant="label">{words.stepOne}</Text>
      <Button label={words.open} variant="secondary" onPress={onOpenApp} />
      <View style={styles.key} accessible accessibilityLabel={`${words.keyLabel}: ${setup.secret}`}>
        <Text variant="caption" tone="textMuted">
          {words.keyLabel}
        </Text>
        <Text variant="bodyLarge" tabular selectable>
          {groupKey(setup.secret)}
        </Text>
      </View>
      <Text variant="caption" tone="textMuted">
        {words.keyHint}
      </Text>
      <Button label={words.showQr} variant="text" onPress={() => setQr(true)} />
      <QrSheet visible={qr} svg={setup.qrSvg} onClose={() => setQr(false)} />
    </Card>
  );
}

function QrSheet({
  visible,
  svg,
  onClose,
}: {
  visible: boolean;
  svg: string;
  onClose: () => void;
}) {
  const words = strings.auth.authenticator;
  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={words.qrTitle}
      description={words.qrDescription}
    >
      <View
        style={styles.qr}
        accessible
        accessibilityRole="image"
        accessibilityLabel={words.qrLabel}
      >
        <SvgXml xml={svg} width={200} height={200} />
      </View>
      <Button label={strings.kit.close} variant="secondary" onPress={onClose} />
    </Sheet>
  );
}

export function AddAuthenticatorView(props: AddAuthenticatorViewProps) {
  const words = strings.auth.authenticator;
  const { state } = props;
  return (
    <Screen
      testID="add-authenticator"
      title={words.title}
      subtitle={words.subtitle}
      onBack={props.onBack}
      footer={
        props.onUseWhatsapp ? (
          <Button label={words.useWhatsapp} variant="text" onPress={props.onUseWhatsapp} />
        ) : undefined
      }
    >
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <Skeleton height={232} radius={radius.card} />
          <Skeleton width="50%" height={14} />
          <Skeleton height={60} radius={radius.control} />
        </SkeletonGroup>
      ) : null}
      {state.status === 'error' ? (
        <ErrorState message={state.message} onRetry={props.onRetry} />
      ) : null}
      {state.status === 'ready' ? (
        <>
          <SetupKey setup={state.setup} onOpenApp={props.onOpenApp} />
          {props.qrOpen ? (
            <QrSheet visible svg={state.setup.qrSvg} onClose={() => undefined} />
          ) : null}
          {props.error ? <Notice tone="danger" message={props.error} /> : null}
          <View style={styles.step}>
            <Text variant="label">{words.stepTwo}</Text>
            <CodeStep
              label={words.code}
              submitLabel={words.submit}
              onSubmit={props.onVerify}
              submitting={props.verifying}
              autoFocus={false}
            />
          </View>
        </>
      ) : null}
    </Screen>
  );
}

export function AddAuthenticatorScreen() {
  const router = useRouter();
  const enroll = useStartTotp();
  const verify = useConfirmTotp();
  const { gate } = useSessionGate();
  const whatsapp = whatsappOffered(gate);
  const { mutate } = enroll;
  useEffect(() => {
    mutate();
  }, [mutate]);

  const state: SetupState = enroll.data
    ? { status: 'ready', setup: enroll.data }
    : enroll.error
      ? { status: 'error', message: stepMessage(enroll.error) }
      : { status: 'loading' };
  const setup = enroll.data;
  return (
    <AddAuthenticatorView
      state={state}
      onRetry={() => mutate()}
      onOpenApp={() => {
        if (setup && isOtpauthUri(setup.uri)) {
          Linking.openURL(setup.uri).catch(() => toast.show(strings.auth.authenticator.keyHint));
        }
      }}
      onVerify={(code) =>
        setup &&
        verify.mutate(code, {
          onSuccess: () => toast.show(strings.auth.authenticator.done, 'success'),
        })
      }
      verifying={verify.isPending}
      error={verify.error ? stepMessage(verify.error) : null}
      onUseWhatsapp={whatsapp ? () => router.replace(ROUTES.verifyWhatsapp) : undefined}
    />
  );
}

const styles = StyleSheet.create({
  key: {
    gap: space(1),
    padding: space(4),
    borderRadius: radius.control,
    backgroundColor: colors.paper,
    borderWidth: layout.hairline,
    borderColor: colors.line,
  },
  qr: {
    alignSelf: 'center',
    padding: space(4),
    backgroundColor: colors.surface,
    borderRadius: radius.control,
    borderWidth: layout.hairline,
    borderColor: colors.line,
  },
  step: { gap: space(3) },
});
