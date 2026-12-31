// "Your points" (docs/adr/0171): the points, the way to the promised gift, how to earn, and the gifts
// that were given.
import type { KidRewards } from '@ig-skool/shared';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useRefreshOnFocus } from '@/lib/refreshOnFocus';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { Arc, ErrorState, Row, Screen, Skeleton, SkeletonGroup, Text, space } from '@/ui';
import { Gift } from '@/ui/icons';
import { giftLine } from '../components/Points';
import { useRewards } from '../hooks/useRewards';
import { giftProgress } from '../model/gift';
import { rewardRoutes } from '../model/routes';

const words = strings.rewards.points;

export interface PointsViewProps {
  state: ViewState<KidRewards>;
  onRetry: () => void;
  onBack: () => void;
}

/** The gifts given so far, for points and for streaks, the newest first. */
function givenGifts({ given, given_streak }: KidRewards) {
  return [
    ...given.map((one) => ({ ...one, line: words.total(one.points) })),
    ...given_streak.map((one) => ({ ...one, line: strings.rewards.streak.days(one.days) })),
  ].sort((a, b) => b.given_at.localeCompare(a.given_at));
}

function Points({ rewards }: { rewards: KidRewards }) {
  const { points, gift } = rewards;
  const given = givenGifts(rewards);
  return (
    <>
      <View style={styles.lead}>
        <Arc
          progress={gift ? (gift.reached_at ? 1 : giftProgress(points, gift.points)) : 0}
          size={140}
          animate
          accessibilityLabel={words.arc}
          accessibilityValueText={words.total(points)}
        >
          <Text variant="title" tabular>
            {String(points)}
          </Text>
        </Arc>
        <Text variant="heading" align="center">
          {giftLine(rewards) ?? words.noGift}
        </Text>
      </View>
      <View>
        <Text variant="label">{words.howTitle}</Text>
        {words.how.map(([what, earns], i) => (
          <Row
            key={what}
            title={what}
            trailing={
              <Text variant="body" tone="textMuted" tabular>
                {earns}
              </Text>
            }
            last={i === words.how.length - 1}
          />
        ))}
        <Text variant="caption" tone="textMuted">
          {words.limits}
        </Text>
      </View>
      {given.length > 0 ? (
        <View>
          <Text variant="label">{words.givenTitle}</Text>
          {given.map((one, i) => (
            <Row
              key={one.id}
              icon={Gift}
              title={one.title}
              subtitle={one.line}
              last={i === given.length - 1}
            />
          ))}
        </View>
      ) : null}
    </>
  );
}

export function PointsView({ state, onRetry, onBack }: PointsViewProps) {
  return (
    <Screen title={words.title} onBack={onBack} testID="points-screen">
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <View style={styles.lead}>
            <Skeleton width={140} height={140} round />
          </View>
          <Skeleton height={160} />
        </SkeletonGroup>
      ) : null}
      {state.status === 'error' ? (
        <ErrorState
          message={state.offline ? undefined : state.message}
          offline={state.offline}
          onRetry={onRetry}
          retrying={state.retrying}
        />
      ) : null}
      {state.status === 'ready' ? <Points rewards={state.data} /> : null}
    </Screen>
  );
}

export function PointsScreen() {
  const router = useRouter();
  useRefreshOnFocus();
  const rewards = useRewards();
  return (
    <PointsView
      state={toViewState(rewards)}
      onRetry={() => void rewards.refetch()}
      onBack={() => (router.canGoBack() ? router.back() : router.replace(rewardRoutes.home))}
    />
  );
}

const styles = StyleSheet.create({
  lead: { alignItems: 'center', gap: space(3), paddingVertical: space(4) },
});
