// The study reminder in the development gallery, with mock data only.
import type { GalleryEntry } from '@/ui';
import { Screen } from '@/ui';
import { ReminderRowView } from '../components/ReminderRow';
import { ReminderSheet } from '../components/ReminderSheet';

const noop = () => undefined;
const reminder = { days: [0, 2, 4], minute: 18 * 60 };

export const reminderGallery: GalleryEntry[] = [
  {
    id: 'reminder-sheet',
    group: 'Parent',
    title: 'Study reminder',
    render: () => (
      <Screen title="Laila">
        <ReminderRowView reminder={reminder} onPress={noop} />
        <ReminderSheet
          visible
          name="Laila"
          reminder={reminder}
          onSave={noop}
          saving={false}
          error={null}
          onClose={noop}
        />
      </Screen>
    ),
  },
];
