// A few figures side by side in one card, each a button to its own screen: streak, points, week.
import type { LucideIcon } from 'lucide-react-native';
import { Children, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, layout, radius, space } from '../theme';
import { Icon } from './Icon';
import { Text } from './Text';

export function StatStrip({ children }: { children: ReactNode }) {
  const cells = Children.toArray(children);
  if (cells.length === 0) return null;
  return <View style={styles.strip}>{cells}</View>;
}

export interface StatCellProps {
  icon?: LucideIcon;
  /** Drawn instead of the icon: a small Arc. */
  mark?: ReactNode;
  value: string;
  label: string;
  /** The whole meaning in one sentence, spoken instead of the figure and its label. */
  accessibilityLabel: string;
  onPress: () => void;
  testID?: string;
}

export function StatCell(props: StatCellProps) {
  return (
    <Pressable
      onPress={props.onPress}
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel}
      style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
      testID={props.testID}
    >
      <View style={styles.mark}>
        {props.mark ?? (props.icon ? <Icon icon={props.icon} tone="brassText" /> : null)}
      </View>
      <Text variant="heading" accessibilityRole="text" tabular numberOfLines={1}>
        {props.value}
      </Text>
      <Text variant="caption" tone="textMuted" align="center">
        {props.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    borderRadius: radius.card,
    borderWidth: layout.hairline,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: space(4),
    paddingHorizontal: space(2),
  },
  mark: { height: 28, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
});
