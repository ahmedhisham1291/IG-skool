import { StyleSheet, View } from 'react-native';
import { Text, colors, layout, space } from '@/ui';

/** A hairline with a word in the middle, between a form and the Apple and Google buttons. */
export function OrDivider({ label }: { label: string }) {
  return (
    <View style={styles.row} accessibilityRole="none">
      <View style={styles.line} />
      <Text variant="caption" tone="textMuted">
        {label}
      </Text>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space(3) },
  line: { flex: 1, height: layout.hairline, backgroundColor: colors.line },
});
