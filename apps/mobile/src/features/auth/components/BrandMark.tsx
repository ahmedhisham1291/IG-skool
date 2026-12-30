import { BRAND_MARK } from '@ig-skool/shared';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Text, colors } from '@/ui';
import { strings } from '@/strings';

const SIZE = 40;

/** The app's mark on ink (docs/DESIGN.md, "The mark"): the cut integral sign and the name. */
export function BrandMark() {
  return (
    <View style={styles.row} accessible accessibilityLabel={strings.appName}>
      <Svg width={SIZE} height={SIZE} viewBox={BRAND_MARK.viewBox}>
        <Path d={BRAND_MARK.blade} fill={colors.brass} />
        <Path d={BRAND_MARK.facet} fill={colors.markFacet} />
        <Path d={BRAND_MARK.orbit} fill={colors.brass} />
        <Circle {...BRAND_MARK.pearl} fill={colors.onInk} />
      </Svg>
      <Text variant="heading" tone="onInk" accessibilityRole="text">
        {strings.appName}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
