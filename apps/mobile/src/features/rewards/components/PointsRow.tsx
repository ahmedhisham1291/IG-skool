// The kid's points as one line of the home, with what is left to the promised gift.
import type { KidRewards } from '@ig-skool/shared';
import { useRouter } from 'expo-router';
import { strings } from '@/strings';
import { Arc, Row } from '@/ui';
import { Gift } from '@/ui/icons';
import { useRewards } from '../hooks/useRewards';
import { giftProgress } from '../model/gift';
import { rewardRoutes } from '../model/routes';

const words = strings.rewards.points;

/** "160 more for “Football”", or that it is reached; null without a gift. */
export function giftLine({ points, gift }: KidRewards): string | null {
  if (!gift) return null;
  return gift.reached_at ? words.reached(gift.title) : words.toGo(gift.points - points, gift.title);
}

export function PointsRowView({ rewards, onOpen }: { rewards: KidRewards; onOpen: () => void }) {
  const { points, gift } = rewards;
  return (
    <Row
      icon={Gift}
      title={words.total(points)}
      subtitle={giftLine(rewards) ?? words.earn}
      trailing={
        gift ? (
          <Arc
            progress={gift.reached_at ? 1 : giftProgress(points, gift.points)}
            size={32}
            accessibilityLabel={words.arc}
          />
        ) : null
      }
      onPress={onOpen}
      last
      testID="points-row"
    />
  );
}

export function PointsRow() {
  const router = useRouter();
  const { data } = useRewards();
  if (!data) return null;
  return <PointsRowView rewards={data} onOpen={() => router.push(rewardRoutes.points)} />;
}
