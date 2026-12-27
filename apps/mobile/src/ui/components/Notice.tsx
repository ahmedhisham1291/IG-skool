import { CircleAlert, CircleCheck, Info } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { colors, layout, radius, space, type ColorToken } from '../theme';
import { ErrorDetails, wordsOf, type ErrorWords } from './ErrorDetails';
import { Icon } from './Icon';
import { Text } from './Text';

export type NoticeTone = 'info' | 'success' | 'danger';

const LOOK: Record<NoticeTone, { bg: ColorToken; border: ColorToken; icon: ColorToken }> = {
  info: { bg: 'surface', border: 'line', icon: 'link' },
  success: { bg: 'successSoft', border: 'successSoft', icon: 'success' },
  danger: { bg: 'dangerSoft', border: 'dangerSoft', icon: 'danger' },
};

const ICON = { info: Info, success: CircleCheck, danger: CircleAlert } as const;

/** A message about the whole form or screen, such as a failed sign-in. Fields carry their own. */
export function Notice({ message, tone = 'info' }: { message: ErrorWords; tone?: NoticeTone }) {
  const look = LOOK[tone];
  return (
    <View
      style={[styles.box, { backgroundColor: colors[look.bg], borderColor: colors[look.border] }]}
      accessibilityRole={tone === 'danger' ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
    >
      <Icon icon={ICON[tone]} tone={look.icon} size={20} />
      <View style={styles.text}>
        <Text variant="body">{wordsOf(message)}</Text>
        <ErrorDetails error={message} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    gap: space(3),
    alignItems: 'flex-start',
    borderRadius: radius.control,
    borderWidth: layout.hairline,
    padding: space(4),
  },
  text: { flex: 1 },
});
