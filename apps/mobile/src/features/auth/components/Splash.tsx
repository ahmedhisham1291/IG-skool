import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { ConstructionLines, colors } from '@/ui';
import { BrandMark } from './BrandMark';

/** Shown for the moment it takes to read the stored session: ink, the mark, nothing moving. */
export function Splash() {
  return (
    <View
      style={styles.root}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={strings.kit.loading}
    >
      <StatusBar style="light" />
      <ConstructionLines />
      <BrandMark />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
