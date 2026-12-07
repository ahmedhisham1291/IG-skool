// The bottom tab bar as Expo Router draws it with tabBarOptions: icon and label, hairline on top.
// Gallery only, so the tab bar can be checked in a picture next to docs/DESIGN.md.
import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { Text } from '../components/Text';
import { TabIcon, tabBarOptions } from '../components/TabIcon';
import { colors, space } from '../theme';

export function TabBarPreview({ tabs }: { tabs: { icon: LucideIcon; label: string }[] }) {
  return (
    <View style={styles.bar}>
      {tabs.map((tab, i) => (
        <View key={tab.label} style={styles.tab}>
          <TabIcon icon={tab.icon} focused={i === 0} />
          <Text
            style={[
              tabBarOptions.tabBarLabelStyle,
              { color: i === 0 ? tabBarOptions.tabBarActiveTintColor : colors.textMuted },
            ]}
          >
            {tab.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    ...tabBarOptions.tabBarStyle,
    flexDirection: 'row',
    paddingTop: space(1),
    paddingBottom: space(2),
  },
  tab: { flex: 1, alignItems: 'center', gap: space(0.5) },
});
