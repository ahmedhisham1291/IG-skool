import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../components/Text';
import { space } from '../theme';

/** A labelled block on a kit gallery page. */
export function KitSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="label" tone="textMuted">
        {title}
      </Text>
      {children}
    </View>
  );
}

export function KitRow({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  section: { gap: space(3) },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space(3) },
});
