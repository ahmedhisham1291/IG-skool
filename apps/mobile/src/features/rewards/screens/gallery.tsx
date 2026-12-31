// The rewards in the development gallery, with mock data only.
import { Screen, type GalleryEntry } from '@/ui';
import { GiftRowView } from '../components/GiftRow';
import { GiftSheet } from '../components/GiftSheet';
import { PointsRowView } from '../components/PointsRow';
import { StreakRowView } from '../components/StreakRow';
import { rewardSamples, streakSamples } from '../model/samples';
import { PointsView } from './PointsScreen';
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
  {
    id: 'points',
    group,
    title: 'Points on the way to a gift',
    render: () => (
      <PointsView
        state={{ status: 'ready', data: rewardSamples.onTheWay }}
        onRetry={noop}
        onBack={noop}
      />
    ),
  },
  {
    id: 'points-reached',
    group,
    title: 'Gift reached',
    render: () => (
      <PointsView
        state={{ status: 'ready', data: rewardSamples.reached }}
        onRetry={noop}
        onBack={noop}
      />
    ),
  },
  {
    id: 'points-no-gift',
    group,
    title: 'Points without a gift',
    render: () => (
      <PointsView
        state={{ status: 'ready', data: rewardSamples.noGift }}
        onRetry={noop}
        onBack={noop}
      />
    ),
  },
  {
    id: 'points-loading',
    group,
    title: 'Points loading',
    render: () => <PointsView state={{ status: 'loading' }} onRetry={noop} onBack={noop} />,
  },
  {
    id: 'gift-sheet',
    group,
    title: 'The parent changes a gift',
    render: () => (
      <Screen title="Omar">
        <PointsRowView rewards={rewardSamples.onTheWay} onOpen={noop} />
        <GiftRowView rewards={rewardSamples.onTheWay} onPress={noop} />
        <GiftSheet
          visible
          name="Omar"
          rewards={rewardSamples.onTheWay}
          onChange={noop}
          working={null}
          error={null}
          onClose={noop}
        />
      </Screen>
    ),
  },
  {
    id: 'gift-sheet-reached',
    group,
    title: 'The parent gives a gift',
    render: () => (
      <Screen title="Omar">
        <PointsRowView rewards={rewardSamples.reached} onOpen={noop} />
        <GiftRowView rewards={rewardSamples.reached} onPress={noop} />
        <GiftSheet
          visible
          name="Omar"
          rewards={rewardSamples.reached}
          onChange={noop}
          working={null}
          error={null}
          onClose={noop}
        />
      </Screen>
    ),
  },
];
