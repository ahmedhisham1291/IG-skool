// The practice screens in the development gallery, with mock data only.
import type { GalleryEntry } from '@/ui';
import { Screen } from '@/ui';
import { strings } from '@/strings';
import { PracticeRowView } from '../components/PracticeRow';
import { PracticeDoneView, PracticeEmptyView } from './PracticeScreen';

const noop = () => undefined;
const group = 'Practice';

export const practiceGallery: GalleryEntry[] = [
  {
    id: 'practice-row',
    group,
    title: 'Home line',
    render: () => (
      <Screen title={strings.home.greeting('Omar', 19)}>
        <PracticeRowView count={4} onOpen={noop} />
      </Screen>
    ),
  },
  {
    id: 'practice-done-some',
    group,
    title: 'Round finished, some left',
    render: () => <PracticeDoneView right={3} total={5} more onAnother={noop} onClose={noop} />,
  },
  {
    id: 'practice-done-all',
    group,
    title: 'Round finished, all put right',
    render: () => (
      <PracticeDoneView right={5} total={5} more={false} onAnother={noop} onClose={noop} />
    ),
  },
  {
    id: 'practice-empty',
    group,
    title: 'Nothing to put right',
    render: () => <PracticeEmptyView onClose={noop} />,
  },
];
