// A heading over a group of rows or cards, with an optional text action at its end.
import { StyleSheet, View } from 'react-native';
import { Button, Text, space } from '@/ui';

export function SectionHead({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.row}>
      <Text variant="heading" style={styles.title}>
        {title}
      </Text>
      {action && onAction ? <Button label={action} variant="text" onPress={onAction} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: space(3) },
  title: { flex: 1 },
});
