// "Code for a new device": device-code makes a one-time code, the only thing the child types to
// sign in (adr 0025). The code is shown with the time it has left; it is never stored or logged.
// The parent shares it, or uses it on this phone, which signs the parent out here first.
import { formatKidCode } from '@ig-skool/shared';
import { KeyRound } from '@/ui/icons';
import { useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { useHandOverToKid } from '@/features/auth';
import type { DeviceTime } from '@/lib/deviceTime';
import { formatClock } from '@/lib/format';
import { showError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { strings } from '@/strings';
import {
  Arc,
  Button,
  Card,
  EmptyState,
  Notice,
  Screen,
  Sheet,
  Text,
  space,
  type ErrorWords,
} from '@/ui';
import { KidGate } from '../components/KidGate';
import { useBack } from '../hooks/useBack';
import { useKid } from '../hooks/useFamily';
import { useDeviceCode } from '../hooks/useKidActions';
import { useKidCode } from '../hooks/useKidCode';
import {
  codeState,
  secondsLeft,
  shareLeft,
  spokenCode,
  type IssuedCode,
} from '../model/deviceCode';
import { familyRoutes } from '../model/routes';
import { kidName } from '../model/summary';

const words = strings.family.device;
const LAST_MINUTE = 60;

export interface DeviceCodeViewProps {
  name: string;
  issued: IssuedCode | null;
  now: DeviceTime;
  loading: boolean;
  error: ErrorWords | null;
  onRequest: () => void;
  onShare: (code: string) => void;
  onUseHere: (code: string) => void;
  usingHere: boolean;
  onBack: () => void;
  /** Open the "Use on this phone" confirmation at once (gallery). */
  confirmOpen?: boolean;
}

function CodeCard({ issued, now, name }: { issued: IssuedCode; now: DeviceTime; name: string }) {
  const left = secondsLeft(issued, now);
  const time = formatClock(left);
  return (
    <Card style={styles.card} testID="device-code">
      <Text variant="label" tone="textMuted" align="center">
        {words.code}
      </Text>
      <Text
        variant="numeral"
        align="center"
        accessibilityLabel={`${words.code}: ${spokenCode(issued.code)}`}
        selectable
      >
        {formatKidCode(issued.code)}
      </Text>
      <Arc
        progress={shareLeft(issued, now)}
        size={120}
        tone={left <= LAST_MINUTE ? 'danger' : 'sky'}
        accessibilityLabel={words.arc}
        accessibilityValueText={words.left(time)}
      >
        <Text
          variant="title"
          tone={left <= LAST_MINUTE ? 'danger' : 'text'}
          tabular
          accessibilityLiveRegion="none"
        >
          {time}
        </Text>
      </Arc>
      <Text variant="body" tone="textMuted" align="center">
        {words.waiting(name)}
      </Text>
    </Card>
  );
}

function Actions(props: DeviceCodeViewProps & { live: IssuedCode | null }) {
  const { live } = props;
  if (props.issued?.used) {
    return (
      <View style={styles.actions}>
        <Button label={words.done} onPress={props.onBack} />
        <Button
          label={words.again}
          variant="text"
          onPress={props.onRequest}
          loading={props.loading}
        />
      </View>
    );
  }
  if (!live) {
    return (
      <Button
        label={props.issued ? words.again : words.get}
        onPress={props.onRequest}
        loading={props.loading}
      />
    );
  }
  return (
    <View style={styles.actions}>
      <Button label={words.share} onPress={() => props.onShare(live.code)} />
      <Button
        label={words.useHere}
        variant="secondary"
        onPress={() => props.onUseHere(live.code)}
      />
      <Button
        label={words.again}
        variant="text"
        onPress={props.onRequest}
        loading={props.loading}
      />
    </View>
  );
}

export function DeviceCodeView(props: DeviceCodeViewProps) {
  const { name, issued, now, error } = props;
  const [confirm, setConfirm] = useState(props.confirmOpen ?? false);
  const state = codeState(issued, now);
  const live = state === 'live' ? issued : null;
  return (
    <Screen
      testID="device-code-screen"
      title={words.title}
      subtitle={words.subtitle(name)}
      onBack={props.onBack}
      footer={<Actions {...props} live={live} onUseHere={() => setConfirm(true)} />}
    >
      {error ? <Notice tone="danger" message={error} /> : null}
      {state === 'expired' && !error ? (
        <Notice tone="danger" message={words.expired(name)} />
      ) : null}
      {state === 'used' ? <Notice tone="success" message={words.signedIn(name)} /> : null}
      {live ? (
        <>
          <CodeCard issued={live} now={now} name={name} />
          <Text variant="body" tone="textMuted">
            {words.rules(name)}
          </Text>
        </>
      ) : null}
      {!issued ? <EmptyState icon={KeyRound} title={words.idle} body={words.rules(name)} /> : null}
      <Sheet
        visible={confirm && live !== null}
        onClose={() => setConfirm(false)}
        title={words.useHereTitle}
        description={words.useHereBody(name)}
      >
        <View style={styles.actions}>
          <Button
            label={words.useHereConfirm(name)}
            onPress={() => live && props.onUseHere(live.code)}
            loading={props.usingHere}
          />
          <Button
            label={words.useHereCancel}
            variant="secondary"
            onPress={() => setConfirm(false)}
          />
        </View>
      </Sheet>
    </Screen>
  );
}

export function DeviceCodeScreen({ kidId }: { kidId: string }) {
  const back = useBack(familyRoutes.kid(kidId));
  const query = useKid(kidId);
  const code = useDeviceCode(kidId);
  const handOver = useHandOverToKid();
  const { issued, now } = useKidCode(kidId);
  const failure = code.error ?? handOver.error;
  return (
    <KidGate query={query} onBack={back}>
      {(kid) => (
        <DeviceCodeView
          name={kidName(kid)}
          issued={issued}
          now={now}
          loading={code.isPending}
          error={failure ? showError(failure) : null}
          onRequest={() => code.mutate()}
          onShare={(value) =>
            // The digits alone: the share sheet's Copy takes the whole message, and the child pastes it.
            Share.share({ message: value }).catch(() =>
              logger.error('device_code_share_failed', { where: 'DeviceCodeScreen' }),
            )
          }
          onUseHere={(value) => handOver.mutate(value)}
          usingHere={handOver.isPending}
          onBack={back}
        />
      )}
    </KidGate>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', paddingVertical: space(8), gap: space(4) },
  actions: { gap: space(3) },
});
