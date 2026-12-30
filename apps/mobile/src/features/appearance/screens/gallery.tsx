// The appearance setting in the development gallery.
import type { GalleryEntry } from '@/ui';
import { Screen } from '@/ui';
import { strings } from '@/strings';
import { AppearanceView } from '../components/AppearanceSection';
import { currentAppearance } from '../hooks/useAppearance';

export const appearanceGallery: GalleryEntry[] = [
  {
    id: 'appearance',
    group: 'Settings',
    title: 'Appearance',
    render: () => (
      <Screen title={strings.home.tabs.me}>
        <AppearanceView value={currentAppearance} onChange={() => undefined} failed={false} />
      </Screen>
    ),
  },
];
