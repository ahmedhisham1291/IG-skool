// The child's signed-in device on their page: since when, or none, and "Sign out this device"
// with one confirmation. This answers a lost or shared device (adr 0025).
import { LogOut, Smartphone } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { formatDayTime } from '@/lib/format';
import { strings } from '@/strings';
import { Button, Notice, Row, Sheet, SkeletonRow, space, type ErrorWords } from '@/ui';
import { SectionHead } from './SectionHead';

const words = strings.family.kid.device;

export type KidDeviceState =
  | { status: 'loading' }
  | { status: 'error'; onRetry: () => void }
  | { status: 'ready'; startedAt: string | null };

export interface KidDeviceProps {
  name: string;
  state: KidDeviceState;
  onSignOut: () => void;
  signingOut: boolean;
  error: ErrorWords | null;
  /** Open the confirmation at once (gallery). */
  confirmOpen?: boolean;
}

function Status({ state }: { state: KidDeviceState }) {
  if (state.status === 'loading') return <SkeletonRow last />;
  if (state.status === 'error') {
    return (
      <View style={styles.actions}>
        <Notice tone="danger" message={words.failed} />
        <Button label={strings.kit.errorState.retry} variant="text" onPress={state.onRetry} />
      </View>
    );
  }
  return state.startedAt ? (
    <Row title={words.signedIn(formatDayTime(state.startedAt))} icon={Smartphone} />
  ) : (
    <Row title={words.none} subtitle={words.noneHint} icon={Smartphone} last />
  );
}

export function KidDevice(props: KidDeviceProps) {
  const [confirm, setConfirm] = useState(props.confirmOpen ?? false);
  const signedIn = props.state.status === 'ready' && props.state.startedAt !== null;
  return (
    <View>
      <SectionHead title={words.title} />
      <Status state={props.state} />
      {signedIn ? (
        <Row
          title={words.signOut}
          icon={LogOut}
          destructive
          last
          onPress={() => setConfirm(true)}
        />
      ) : null}
      <Sheet
        visible={confirm}
        onClose={() => setConfirm(false)}
        title={words.confirmTitle(props.name)}
        description={words.confirmBody(props.name)}
      >
        <View style={styles.actions}>
          {props.error ? <Notice tone="danger" message={props.error} /> : null}
          <Button
            label={words.signOut}
            destructive
            onPress={props.onSignOut}
            loading={props.signingOut}
          />
          <Button label={words.keep} variant="secondary" onPress={() => setConfirm(false)} />
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({ actions: { gap: space(3) } });
