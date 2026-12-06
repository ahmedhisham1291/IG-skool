import { Text as RNText, type TextProps as RNTextProps, StyleSheet } from 'react-native';
import {
  colors,
  maxFontScale,
  type ColorToken,
  type TypeVariant,
  type as typeScale,
} from '../theme';

export interface TextProps extends RNTextProps {
  variant?: TypeVariant;
  /** A colour token; ink by default. */
  tone?: ColorToken;
  /** Tabular figures for grades, timers and columns. */
  tabular?: boolean;
  align?: 'left' | 'center' | 'right';
}

const HEADER_VARIANTS: readonly TypeVariant[] = ['display', 'title', 'heading'];

/** Every piece of text in the app. Follows the device size setting up to 200%. */
export function Text({
  variant = 'body',
  tone = 'text',
  tabular = false,
  align,
  style,
  accessibilityRole,
  ...rest
}: TextProps) {
  const role = accessibilityRole ?? (HEADER_VARIANTS.includes(variant) ? 'header' : undefined);
  return (
    <RNText
      maxFontSizeMultiplier={maxFontScale}
      accessibilityRole={role}
      style={[
        typeScale[variant],
        { color: colors[tone] },
        tabular && styles.tabular,
        align && { textAlign: align },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  tabular: { fontVariant: ['tabular-nums'] },
});
