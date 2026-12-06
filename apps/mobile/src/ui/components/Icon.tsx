import type { LucideIcon } from 'lucide-react-native';
import { colors, icon, type ColorToken } from '../theme';

export interface IconProps {
  icon: LucideIcon;
  tone?: ColorToken;
  size?: number;
}

/** A Lucide icon at the kit's size and stroke. Decorative: the control around it is labelled. */
export function Icon({ icon: Glyph, tone = 'text', size = icon.size }: IconProps) {
  return (
    <Glyph
      size={size}
      color={colors[tone]}
      strokeWidth={icon.stroke}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
