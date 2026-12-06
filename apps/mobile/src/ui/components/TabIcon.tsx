import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { colors, fonts, radius } from '../theme';
import { Icon } from './Icon';

/** The icon of a bottom tab; the active tab carries a short brass mark above it. */
export function TabIcon({ icon, focused }: { icon: LucideIcon; focused: boolean }) {
  return (
    <View style={styles.wrap}>
      <View style={[styles.mark, focused && styles.markOn]} />
      <Icon icon={icon} tone={focused ? 'text' : 'textMuted'} />
    </View>
  );
}

/** Options for an Expo Router `Tabs` layout: icon and label, hairline on top, no shadow. */
export const tabBarOptions = {
  headerShown: false,
  tabBarActiveTintColor: colors.text,
  tabBarInactiveTintColor: colors.textMuted,
  tabBarStyle: {
    backgroundColor: colors.surface,
    borderTopColor: colors.line,
    borderTopWidth: 1,
    elevation: 0,
    shadowOpacity: 0,
    minHeight: 64,
  },
  tabBarLabelStyle: { fontFamily: fonts.interMedium, fontSize: 12, lineHeight: 16 },
  tabBarAllowFontScaling: true,
} as const;

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 4, paddingTop: 2 },
  mark: { width: 20, height: 2, borderRadius: radius.round, backgroundColor: 'transparent' },
  markOn: { backgroundColor: colors.brass },
});
