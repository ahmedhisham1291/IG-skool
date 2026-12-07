// The top bar of the quiz and exam players: leave on the left, the arc on the right.
import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Icon, Text, layout, radius, space } from '@/ui';

export interface PlayerHeaderProps {
  title: string;
  onClose: () => void;
  trailing?: ReactNode;
}

export function PlayerHeader({ title, onClose, trailing }: PlayerHeaderProps) {
  return (
    <View style={styles.bar}>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={strings.assessments.close}
        hitSlop={4}
        style={({ pressed }) => [styles.close, pressed && styles.pressed]}
      >
        <Icon icon={X} />
      </Pressable>
      <Text variant="heading" numberOfLines={1} style={styles.title}>
        {title}
      </Text>
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: space(2), minHeight: 56 },
  close: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    marginLeft: -space(2.5),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
  },
  pressed: { opacity: 0.6 },
  title: { flex: 1 },
});
