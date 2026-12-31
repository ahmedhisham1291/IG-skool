// The rewards in the development gallery, with mock data only.
import { Screen, StatStrip, type GalleryEntry } from '@/ui';
import { CertificateView } from '../components/CertificateSheet';
import { GiftRowView } from '../components/GiftRow';
import { GiftSheet } from '../components/GiftSheet';
import { PointsCellView } from '../components/Points';
import { StreakCellView } from '../components/Streak';
import { openGift, type GiftGoal } from '../model/gift';
import { certificateSample, rewardSamples, streakSamples } from '../model/samples';
import { PointsView } from './PointsScreen';
import { StreakView } from './StreakScreen';

const noop = () => undefined;
const group = 'Rewards';
const giftOf = (sample: keyof typeof rewardSamples, goal: GiftGoal) => ({
  goal,
  have: goal === 'points' ? rewardSamples[sample].points : streakSamples.running.days,
  gift: openGift(rewardSamples[sample], goal),
});

export const rewardsGallery: GalleryEntry[] = [
  {
    id: 'streak',
    group,
    title: 'Streak running',
    render: () => (
      <StreakView
        state={{ status: 'ready', data: streakSamples.running }}
        gift={openGift(rewardSamples.onTheWay, 'streak')}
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
    id: 'home-figures',
    group,
    title: 'Figures of the home',
    render: () => (
      <Screen title="Hello, Omar">
        <StatStrip>
          <StreakCellView state={streakSamples.running} onOpen={noop} />
          <PointsCellView rewards={rewardSamples.onTheWay} onOpen={noop} />
        </StatStrip>
        <StatStrip>
          <StreakCellView state={streakSamples.none} onOpen={noop} />
          <PointsCellView rewards={rewardSamples.noGift} onOpen={noop} />
        </StatStrip>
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
        <GiftRowView {...giftOf('onTheWay', 'points')} onPress={noop} />
        <GiftRowView {...giftOf('onTheWay', 'streak')} onPress={noop} />
        <GiftSheet
          visible
          name="Omar"
          {...giftOf('onTheWay', 'points')}
          onChange={noop}
          working={null}
          error={null}
          onClose={noop}
        />
      </Screen>
    ),
  },
  {
    id: 'gift-sheet-streak',
    group,
    title: 'The parent promises a gift for a streak',
    render: () => (
      <Screen title="Omar">
        <GiftSheet
          visible
          name="Omar"
          {...giftOf('noGift', 'streak')}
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
        <GiftRowView {...giftOf('reached', 'points')} onPress={noop} />
        <GiftRowView {...giftOf('reached', 'streak')} onPress={noop} />
        <GiftSheet
          visible
          name="Omar"
          {...giftOf('reached', 'points')}
          onChange={noop}
          working={null}
          error={null}
          onClose={noop}
        />
      </Screen>
    ),
  },
  {
    id: 'certificate',
    group,
    title: 'Certificate, the parent shares it',
    render: () => (
      <Screen title="Omar">
        <CertificateView
          data={certificateSample}
          onClose={noop}
          share={{ onShare: noop, sharing: false, error: null }}
        />
      </Screen>
    ),
  },
];
