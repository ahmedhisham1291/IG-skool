import { StyleSheet, View } from 'react-native';
import { colors, layout, radius, space, type ColorToken } from '../theme';
import { Text } from './Text';

export type BadgeTone = 'neutral' | 'brass' | 'success' | 'danger' | 'info';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

const LOOK: Record<BadgeTone, { bg: ColorToken; border: ColorToken; text: ColorToken }> = {
  neutral: { bg: 'paper', border: 'line', text: 'textMuted' },
  brass: { bg: 'surface', border: 'brass', text: 'brassText' },
  success: { bg: 'successSoft', border: 'successSoft', text: 'success' },
  danger: { bg: 'dangerSoft', border: 'dangerSoft', text: 'danger' },
  info: { bg: 'surface', border: 'line', text: 'link' },
};

/** A short status chip: "Done", "New", "2 attempts left". Fully round. */
export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const look = LOOK[tone];
  return (
    <View
      style={[styles.badge, { backgroundColor: colors[look.bg], borderColor: colors[look.border] }]}
    >
      <Text variant="label" tone={look.text}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.round,
    borderWidth: layout.hairline,
    paddingHorizontal: space(2.5),
    paddingVertical: space(0.5),
  },
});
