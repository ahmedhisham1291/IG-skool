// The top bar of the quiz and exam players: leave on the left, the arc on the right.
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { HeaderButton, Text, space } from '@/ui';

export interface PlayerHeaderProps {
  title: string;
  onClose: () => void;
  trailing?: ReactNode;
}

export function PlayerHeader({ title, onClose, trailing }: PlayerHeaderProps) {
  return (
    <View style={styles.bar}>
      <HeaderButton kind="close" onPress={onClose} accessibilityLabel={strings.assessments.close} />
      <Text variant="heading" numberOfLines={1} style={styles.title}>
        {title}
      </Text>
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: space(2), minHeight: 56 },
  title: { flex: 1 },
});
