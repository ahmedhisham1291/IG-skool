import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { colors, layout, radius, space } from '../theme';
import { ConstructionLines } from './ConstructionLines';

export interface CardProps {
  children: ReactNode;
  /** `ink` leads a screen and carries construction lines; `surface` is the quiet default. */
  variant?: 'surface' | 'ink';
  style?: ViewStyle;
  accessibilityLabel?: string;
  testID?: string;
}

/** A card: a hairline and no shadow. The ink card is for the one thing a screen leads with. */
export function Card({
  children,
  variant = 'surface',
  style,
  accessibilityLabel,
  testID,
}: CardProps) {
  const ink = variant === 'ink';
  return (
    <View
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      style={[styles.base, ink ? styles.ink : styles.surface, style]}
    >
      {ink ? <ConstructionLines /> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.card, overflow: 'hidden', gap: space(3) },
  surface: {
    backgroundColor: colors.surface,
    borderWidth: layout.hairline,
    borderColor: colors.line,
    padding: space(5),
  },
  ink: { backgroundColor: colors.ink, padding: space(6) },
});
