import { StyleSheet, View } from 'react-native';
import { Arc, Text } from '@/ui';
import { strings } from '@/strings';

/** The app's mark on ink: a three-quarter brass arc and the name. */
export function BrandMark() {
  return (
    <View style={styles.row} accessible accessibilityLabel={strings.appName}>
      <Arc progress={0.75} size={32} onInk accessibilityLabel={strings.appName} />
      <Text variant="heading" tone="onInk" accessibilityRole="text">
        {strings.appName}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
