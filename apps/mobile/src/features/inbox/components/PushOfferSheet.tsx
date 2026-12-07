// The app's own offer before the system dialog: why, then "Turn on" or "Not now".
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Sheet, space } from '@/ui';
import type { PromptReason } from '../model/prompt';
import type { InboxRole } from '../model/types';

const words = strings.inbox.push;

export function offerText(role: InboxRole, reason: PromptReason): string {
  return reason.kind === 'kid_added' ? words.askAfterKid(reason.name) : words.ask[role];
}

export interface PushOfferSheetProps {
  role: InboxRole;
  reason: PromptReason | null;
  onTurnOn: () => void;
  onNotNow: () => void;
  turningOn: boolean;
}

export function PushOfferSheet({
  role,
  reason,
  onTurnOn,
  onNotNow,
  turningOn,
}: PushOfferSheetProps) {
  return (
    <Sheet
      visible={reason !== null}
      onClose={onNotNow}
      title={words.askTitle}
      description={reason ? offerText(role, reason) : undefined}
    >
      <View style={styles.actions}>
        <Button label={words.turnOn} onPress={onTurnOn} loading={turningOn} />
        <Button label={words.notNow} variant="secondary" onPress={onNotNow} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({ actions: { gap: space(3) } });
