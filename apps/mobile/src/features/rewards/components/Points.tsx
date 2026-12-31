// The kid's points as a figure of the home, and what is left to the promised gift.
import type { KidRewards } from '@ig-skool/shared';
import { useRouter } from 'expo-router';
import { strings } from '@/strings';
import { Arc, StatCell } from '@/ui';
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

export function PointsCellView({ rewards, onOpen }: { rewards: KidRewards; onOpen: () => void }) {
  const { points, gift } = rewards;
  return (
    <StatCell
      icon={Gift}
      // With a gift ahead, the arc fills on the way to it.
      mark={
        gift ? (
          <Arc
            progress={gift.reached_at ? 1 : giftProgress(points, gift.points)}
            size={26}
            accessibilityLabel={words.arc}
          />
        ) : undefined
      }
      value={String(points)}
      label={words.cell(points)}
      accessibilityLabel={`${words.total(points)}. ${giftLine(rewards) ?? words.earn}`}
      onPress={onOpen}
      testID="points-cell"
    />
  );
}

export function PointsCell() {
  const router = useRouter();
  const { data } = useRewards();
  if (!data) return null;
  return <PointsCellView rewards={data} onOpen={() => router.push(rewardRoutes.points)} />;
}
