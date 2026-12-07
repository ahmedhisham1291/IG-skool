// A settings line whose control sits at its end. Unlike a plain Row it is not grouped for
// screen readers, so the control itself stays reachable, with the subtitle as its hint.
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, colors, layout, space } from '@/ui';

export function SettingRow({
  title,
  subtitle,
  control,
  last = false,
}: {
  title: string;
  subtitle?: string;
  control: ReactNode;
  last?: boolean;
}) {
  return (
    <View style={[styles.row, !last && styles.divider]}>
      <View
        style={styles.text}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        <Text variant="bodyLarge">{title}</Text>
        {subtitle ? (
          <Text variant="body" tone="textMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {control}
    </View>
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
});
