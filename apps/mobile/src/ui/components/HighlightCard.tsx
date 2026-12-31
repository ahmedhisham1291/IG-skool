// A card that stands out from the rows around it (docs/adr/0168, 0182): soft brass or soft sky with an
// edge and a disc of the full colour. Without `onPress` it is quiet: there, but nothing to open yet.
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronRight } from '../icons';
import { colors, layout, radius, space } from '../theme';
import { Icon, type IconProps } from './Icon';
import { Text } from './Text';

export interface HighlightCardProps {
  icon: IconProps['icon'];
  tone: 'brass' | 'sky';
  title: string;
  subtitle: string;
  /** Before the chevron: an arc or a badge. */
  trailing?: ReactNode;
  onPress?: () => void;
  testID?: string;
}

export function HighlightCard(props: HighlightCardProps) {
  const { icon, tone, title, subtitle, trailing, onPress, testID } = props;
  const label = `${title}, ${subtitle}`;
  const inner = (
    <>
      <View style={[styles.disc, tone === 'sky' ? styles.skyDisc : styles.brassDisc]}>
        <Icon icon={icon} tone="onLight" />
      </View>
      <View style={styles.text}>
        <Text variant="heading" accessibilityRole="text">
          {title}
        </Text>
        <Text variant="body">{subtitle}</Text>
      </View>
      {trailing}
      {onPress ? <Icon icon={ChevronRight} size={20} /> : null}
    </>
  );
  const card = [styles.card, tone === 'sky' ? styles.sky : styles.brass];
  if (!onPress)
    return (
      <View style={card} accessible accessibilityLabel={label} testID={testID}>
        {inner}
      </View>
    );
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [card, pressed && styles.pressed]}
      testID={testID}
    >
      {inner}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(4),
    padding: space(4),
    borderRadius: radius.card,
    borderWidth: layout.hairline,
  },
  brass: { borderColor: colors.highlightLine, backgroundColor: colors.highlightSurface },
  sky: { borderColor: colors.highlightSkyLine, backgroundColor: colors.highlightSkySurface },
  disc: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    borderRadius: radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brassDisc: { backgroundColor: colors.brass },
  skyDisc: { backgroundColor: colors.sky },
  text: { flex: 1, gap: space(0.5) },
  pressed: { opacity: 0.7 },
});
