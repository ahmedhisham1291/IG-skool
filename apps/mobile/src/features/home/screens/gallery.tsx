// Placeholder homes in the development gallery, with mock data only.
import { Users } from 'lucide-react-native';
import { strings } from '@/strings';
import type { GalleryEntry } from '@/ui';
import { AccountView } from './AccountScreen';
import { PlaceholderView } from './PlaceholderScreen';

const noop = () => undefined;
const soon = strings.home.soon;
const g = 'Homes';

export const homeGallery: GalleryEntry[] = [
  {
    id: 'parent-home',
    title: 'Parent, Family',
    group: g,
    render: () => (
      <PlaceholderView
        title={strings.home.greeting('Mona', 9)}
        icon={Users}
        emptyTitle={soon.family.title}
        emptyBody={soon.family.body}
      />
    ),
  },
  {
    id: 'account-sign-out',
    title: 'Me, sign out',
    group: g,
    render: () => (
      <AccountView
        title={strings.home.tabs.me}
        name="Omar"
        onSignOut={noop}
        signingOut={false}
        confirmOpen
      />
    ),
  },
];
