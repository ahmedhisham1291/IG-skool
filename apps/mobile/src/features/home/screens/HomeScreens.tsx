import { Inbox, Presentation, Users } from 'lucide-react-native';
import { useCurrentName } from '@/features/auth';
import { strings } from '@/strings';
import { PlaceholderView } from './PlaceholderScreen';

const soon = strings.home.soon;
const tabs = strings.home.tabs;

function greeting(name: string | null): string {
  return strings.home.greeting(name, new Date().getHours());
}

export function InboxScreen() {
  return (
    <PlaceholderView
      title={tabs.inbox}
      icon={Inbox}
      emptyTitle={soon.inbox.title}
      emptyBody={soon.inbox.body}
    />
  );
}

export function ParentFamilyScreen() {
  const name = useCurrentName();
  return (
    <PlaceholderView
      title={greeting(name)}
      icon={Users}
      emptyTitle={soon.family.title}
      emptyBody={soon.family.body}
    />
  );
}

export function TeacherClassesScreen() {
  const name = useCurrentName();
  return (
    <PlaceholderView
      title={greeting(name)}
      icon={Presentation}
      emptyTitle={soon.classes.title}
      emptyBody={soon.classes.body}
    />
  );
}
