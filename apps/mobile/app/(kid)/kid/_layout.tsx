import { Tabs } from 'expo-router';
import { BookOpen, ChartLine, Inbox, UserRound } from '@/ui/icons';
import { useInboxTabOptions } from '@/features/inbox';
import { strings } from '@/strings';
import { TabIcon, tabBarOptions } from '@/ui';

const tabs = strings.home.tabs;

export default function KidTabs() {
  const inbox = useInboxTabOptions();
  return (
    <Tabs screenOptions={tabBarOptions}>
      <Tabs.Screen
        name="index"
        options={{
          title: tabs.learn,
          tabBarIcon: ({ focused }) => <TabIcon icon={BookOpen} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: tabs.progress,
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={ChartLine} focused={focused} tour="tab.progress" />
          ),
        }}
      />
      <Tabs.Screen
        name="inbox"
        options={{
          title: tabs.inbox,
          ...inbox,
          tabBarIcon: ({ focused }) => <TabIcon icon={Inbox} focused={focused} tour="tab.inbox" />,
        }}
      />
      <Tabs.Screen
        name="me"
        options={{
          title: tabs.me,
          tabBarIcon: ({ focused }) => <TabIcon icon={UserRound} focused={focused} tour="tab.me" />,
        }}
      />
    </Tabs>
  );
}
