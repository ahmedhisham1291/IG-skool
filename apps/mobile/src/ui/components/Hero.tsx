import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, layout, radius, space } from '../theme';
import { ConstructionLines } from './ConstructionLines';

export interface HeroProps {
  children: ReactNode;
}

/** The ink block that leads a screen (welcome, sign-in, results), with construction lines. */
export function Hero({ children }: HeroProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.hero, { paddingTop: insets.top + space(10) }]}>
      <ConstructionLines />
      <View style={styles.inner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.ink,
    paddingBottom: space(8),
    paddingHorizontal: layout.screenPadding,
    borderBottomLeftRadius: radius.sheet,
    borderBottomRightRadius: radius.sheet,
    overflow: 'hidden',
  },
  inner: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    gap: space(3),
  },
});
