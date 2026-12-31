import type { LucideIcon } from 'lucide-react-native';
import { ChevronRight } from '@/ui/icons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, layout, space } from '../theme';
import { Icon } from './Icon';
import { Text } from './Text';

export interface RowProps {
  title: string;
  /** One muted line, or a few short ones. Use lines, not a chain joined with middle dots. */
  subtitle?: string | readonly string[];
  /** Short text at the end, such as "7 of 12". Tabular figures. */
  value?: string;
  /** Anything at the end: an Arc, a Badge, a switch. */
  trailing?: ReactNode;
  icon?: LucideIcon;
  /** A chip under the title, such as "Important". Say it in `accessibilityLabel` too. */
  badge?: ReactNode;
  onPress?: () => void;
  /** Rows are separated by hairlines; the last row of a list has none. */
  last?: boolean;
  destructive?: boolean;
  /** A quieter title, for an item that is not ready yet (a lesson coming soon). */
  quiet?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

/** One line of a list. Lists are rows separated by hairlines, not grids of cards. */
export function Row({
  title,
  subtitle,
  value,
  trailing,
  icon,
  badge,
  onPress,
  last = false,
  destructive = false,
  quiet = false,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: RowProps) {
  const lines = (typeof subtitle === 'string' ? [subtitle] : (subtitle ?? [])).filter(Boolean);
  const content = (
    <>
      {icon ? <Icon icon={icon} tone={destructive ? 'danger' : 'textMuted'} /> : null}
      <View style={styles.text}>
        <Text variant="bodyLarge" tone={destructive ? 'danger' : quiet ? 'textMuted' : 'text'}>
          {title}
        </Text>
        {badge}
        {lines.map((line) => (
          <Text key={line} variant="body" tone="textMuted">
            {line}
          </Text>
        ))}
      </View>
      {value ? (
        <Text variant="body" tone="textMuted" tabular>
          {value}
        </Text>
      ) : null}
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
      {onPress && !destructive ? <Icon icon={ChevronRight} tone="textMuted" size={20} /> : null}
    </>
  );
  const label = accessibilityLabel ?? [title, ...lines, value].filter(Boolean).join(', ');
  const rowStyle = [styles.row, !last && styles.divider];
  if (!onPress) {
    return (
      <View testID={testID} style={rowStyle} accessible accessibilityLabel={label}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [rowStyle, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    paddingVertical: layout.rowPadding,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
  },
  divider: { borderBottomWidth: layout.hairline, borderBottomColor: colors.line },
  text: { flex: 1, gap: space(0.5) },
  trailing: { alignSelf: 'center' },
  pressed: { opacity: 0.6 },
});
