// "Code for a new device": device-code makes a one-time code that lets the child sign in on a
// new phone. The code is shown with the time it has left; it is never stored or logged.
import { KeyRound } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { formatClock } from '@/lib/format';
import { userMessage } from '@/lib/errors';
import { strings } from '@/strings';
import { Arc, Button, Card, EmptyState, Notice, Screen, Text, space } from '@/ui';
import { KidGate } from '../components/KidGate';
import { useBack } from '../hooks/useBack';
import { useKid } from '../hooks/useFamily';
import { useDeviceCode } from '../hooks/useKidActions';
import { useNow } from '../hooks/useNow';
import {
  groupCode,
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
  now: number;
  loading: boolean;
  error: string | null;
  onRequest: () => void;
  onBack: () => void;
}

function CodeCard({ issued, now }: { issued: IssuedCode; now: number }) {
  const left = secondsLeft(issued.expiresAt, now);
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
        {groupCode(issued.code)}
      </Text>
      <View style={styles.timer}>
        <Arc
          progress={shareLeft(issued, now)}
          size={28}
          tone={left <= LAST_MINUTE ? 'danger' : 'sky'}
          accessibilityLabel={words.arc}
          accessibilityValueText={words.left(time)}
        />
        <Text variant="body" tone="textMuted" tabular accessibilityLiveRegion="none">
          {words.left(time)}
        </Text>
      </View>
    </Card>
  );
}

export function DeviceCodeView({
  name,
  issued,
  now,
  loading,
  error,
  onRequest,
  onBack,
}: DeviceCodeViewProps) {
  const live = issued !== null && secondsLeft(issued.expiresAt, now) > 0;
  const expired = issued !== null && !live;
  return (
    <Screen
      testID="device-code-screen"
      title={words.title}
      subtitle={words.subtitle(name)}
      onBack={onBack}
      footer={
        <Button
          label={issued ? words.again : words.get}
          variant={live ? 'secondary' : 'primary'}
          onPress={onRequest}
          loading={loading}
        />
      }
    >
      {error ? <Notice tone="danger" message={error} /> : null}
      {expired && !error ? <Notice tone="danger" message={words.expired} /> : null}
      {live ? (
        <>
          <CodeCard issued={issued} now={now} />
          <Text variant="body" tone="textMuted">
            {words.private}
          </Text>
        </>
      ) : null}
      {!issued ? <EmptyState icon={KeyRound} title={words.idle} body={words.private} /> : null}
    </Screen>
  );
}

export function DeviceCodeScreen({ kidId }: { kidId: string }) {
  const back = useBack(familyRoutes.kid(kidId));
  const query = useKid(kidId);
  const code = useDeviceCode(kidId);
  const now = useNow(code.data !== undefined);
  return (
    <KidGate query={query} onBack={back}>
      {(kid) => (
        <DeviceCodeView
          name={kidName(kid)}
          issued={code.data ?? null}
          now={now}
          loading={code.isPending}
          error={code.error ? userMessage(code.error) : null}
          onRequest={() => code.mutate()}
          onBack={back}
        />
      )}
    </KidGate>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', paddingVertical: space(8), gap: space(4) },
  timer: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
});
