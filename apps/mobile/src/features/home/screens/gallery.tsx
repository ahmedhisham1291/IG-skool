// The account screen in the development gallery, with mock data only.
import { strings } from '@/strings';
import type { GalleryEntry } from '@/ui';
import { AccountView } from './AccountScreen';

const noop = () => undefined;
const g = 'Homes';

export const homeGallery: GalleryEntry[] = [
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
  {
    id: 'account-sign-out-kid',
    title: 'Me, kid sign out',
    group: g,
    render: () => (
      <AccountView
        title={strings.home.tabs.me}
        name="Omar"
        onSignOut={noop}
        signingOut={false}
        kid
        confirmOpen
      />
    ),
  },
];
