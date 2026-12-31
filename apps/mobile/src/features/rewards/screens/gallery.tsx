// The rewards in the development gallery, with mock data only.
import { Screen, type GalleryEntry } from '@/ui';
import { StreakRowView } from '../components/StreakRow';
import { streakSamples } from '../model/samples';
import { StreakView } from './StreakScreen';

const noop = () => undefined;
const group = 'Rewards';

export const rewardsGallery: GalleryEntry[] = [
  {
    id: 'streak',
    group,
    title: 'Streak running',
    render: () => (
      <StreakView
        state={{ status: 'ready', data: streakSamples.running }}
        onRetry={noop}
        onBack={noop}
      />
    ),
  },
  {
    id: 'streak-none',
    group,
    title: 'No streak yet',
    render: () => (
      <StreakView
        state={{ status: 'ready', data: streakSamples.none }}
        onRetry={noop}
        onBack={noop}
      />
    ),
  },
  {
    id: 'streak-loading',
    group,
    title: 'Streak loading',
    render: () => <StreakView state={{ status: 'loading' }} onRetry={noop} onBack={noop} />,
  },
  {
    id: 'streak-row',
    group,
    title: 'Home line',
    render: () => (
      <Screen title="Hello, Omar">
        <StreakRowView state={streakSamples.running} onOpen={noop} />
        <StreakRowView state={streakSamples.none} onOpen={noop} />
      </Screen>
    ),
  },
];
