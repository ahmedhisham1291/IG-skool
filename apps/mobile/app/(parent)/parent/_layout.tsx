import { Tabs } from 'expo-router';
import { Inbox, Settings, Users } from 'lucide-react-native';
import { useInboxTabOptions } from '@/features/inbox';
import { strings } from '@/strings';
import { TabIcon, tabBarOptions } from '@/ui';

const tabs = strings.home.tabs;

export default function ParentTabs() {
  const inbox = useInboxTabOptions();
  return (
    <Tabs screenOptions={tabBarOptions}>
      <Tabs.Screen
        name="index"
        options={{
          title: tabs.family,
          tabBarIcon: ({ focused }) => <TabIcon icon={Users} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="inbox"
        options={{
          title: tabs.inbox,
          ...inbox,
          tabBarIcon: ({ focused }) => <TabIcon icon={Inbox} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: tabs.settings,
          tabBarIcon: ({ focused }) => <TabIcon icon={Settings} focused={focused} />,
        }}
      />
    </Tabs>
  );
}
