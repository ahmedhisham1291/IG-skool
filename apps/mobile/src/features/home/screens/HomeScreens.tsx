import { Presentation } from 'lucide-react-native';
import { useCurrentName } from '@/features/auth';
import { strings } from '@/strings';
import { PlaceholderView } from './PlaceholderScreen';

const soon = strings.home.soon;

export function TeacherClassesScreen() {
  const name = useCurrentName();
  return (
    <PlaceholderView
      title={strings.home.greeting(name, new Date().getHours())}
      icon={Presentation}
      emptyTitle={soon.classes.title}
      emptyBody={soon.classes.body}
    />
  );
}
