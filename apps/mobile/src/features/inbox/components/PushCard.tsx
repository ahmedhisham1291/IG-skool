// The offer inside the inbox, for anyone who said "Not now" or turned push off in the phone.
import { BellRing } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Card, Icon, Text, space } from '@/ui';
import type { PushPermission } from '../model/permission';
import type { InboxRole } from '../model/types';

const words = strings.inbox.push;

export interface PushCardProps {
  role: InboxRole;
  permission: PushPermission;
  onTurnOn: () => void;
  onOpenSettings: () => void;
  turningOn: boolean;
}

/** Shown while push can still be turned on; nothing when it is on or not available. */
export function PushCard({ role, permission, onTurnOn, onOpenSettings, turningOn }: PushCardProps) {
  if (permission === 'granted' || permission === 'unsupported') return null;
  const blocked = permission === 'blocked';
  return (
    <Card testID="push-card">
      <View style={styles.head}>
        <Icon icon={BellRing} tone="brassText" />
        <Text variant="heading" style={styles.flex}>
          {words.askTitle}
        </Text>
      </View>
      <Text variant="body" tone="textMuted">
        {blocked ? words.blocked : words.ask[role]}
      </Text>
      <Button
        label={blocked ? words.openSettings : words.turnOn}
        variant="secondary"
        onPress={blocked ? onOpenSettings : onTurnOn}
        loading={turningOn}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space(3) },
  flex: { flex: 1 },
});
