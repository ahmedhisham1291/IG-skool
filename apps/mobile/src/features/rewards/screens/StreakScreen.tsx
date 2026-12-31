// "Your streak" (docs/adr/0170): the days in a row, this week, and the rule in three lines.
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useRefreshOnFocus } from '@/lib/refreshOnFocus';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  Arc,
  ErrorState,
  HighlightCard,
  Icon,
  Screen,
  Skeleton,
  SkeletonGroup,
  Text,
  space,
} from '@/ui';
import { Flame, Gift } from '@/ui/icons';
import { StreakRewards, nextReward } from '../components/StreakRewards';
import { WeekDays } from '../components/WeekDays';
import { useRewards } from '../hooks/useRewards';
import { useStreak } from '../hooks/useStreak';
import { giftProgress, openGift, type OpenGift } from '../model/gift';
import { rewardRoutes } from '../model/routes';
import type { StreakState } from '../model/streak';

const words = strings.rewards.streak;

export interface StreakViewProps {
  state: ViewState<StreakState>;
  /** The gift a parent promised for the streak. */
  gift?: OpenGift | null;
  onRetry: () => void;
  onBack: () => void;
}

/** What is left to the gift; once reached it stays reached, also when the streak has ended. */
function StreakGift({ gift, days }: { gift: OpenGift; days: number }) {
  return (
    <HighlightCard
      icon={Gift}
      tone="brass"
      title={words.giftTitle}
      subtitle={
        gift.reached
          ? strings.rewards.points.reached(gift.title)
          : words.gift(gift.target - days, gift.title)
      }
      trailing={
        <Arc
          progress={gift.reached ? 1 : giftProgress(days, gift.target)}
          size={36}
          accessibilityLabel={words.arc}
        />
      }
      testID="streak-gift"
    />
  );
}

function Streak({ state, gift }: { state: StreakState; gift: OpenGift | null }) {
  const next = nextReward(state.days);
  return (
    <>
      <View style={styles.lead}>
        <Icon icon={Flame} tone="brassText" size={44} />
        <Text variant="title" align="center">
          {state.days > 0 ? words.days(state.days) : words.start}
        </Text>
        <Text variant="body" tone="textMuted" align="center">
          {state.studiedToday ? words.doneToday : words.howToday}
        </Text>
        {next ? (
          <Text variant="label" tone="brassText" align="center">
            {words.nextReward(next.days - state.days, next.points)}
          </Text>
        ) : null}
        {state.best > state.days ? (
          <Text variant="body" tone="textMuted" align="center">
            {words.best(state.best)}
          </Text>
        ) : null}
      </View>
      {gift ? <StreakGift gift={gift} days={state.days} /> : null}
      <View style={styles.week}>
        <Text variant="label">{words.thisWeek}</Text>
        <WeekDays week={state.week} />
        <Text variant="body">{words.restLeft(state.restLeft)}</Text>
      </View>
      <StreakRewards best={state.best} />
      <View style={styles.rules}>
        <Text variant="label">{words.rulesTitle}</Text>
        {words.rules.map((rule) => (
          <Text key={rule} variant="body" tone="textMuted">
            {rule}
          </Text>
        ))}
      </View>
    </>
  );
}

export function StreakView({ state, gift = null, onRetry, onBack }: StreakViewProps) {
  return (
    <Screen title={words.title} onBack={onBack} testID="streak-screen">
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <Skeleton height={120} />
          <Skeleton height={64} />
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
      {state.status === 'ready' ? <Streak state={state.data} gift={gift} /> : null}
    </Screen>
  );
}

export function StreakScreen() {
  const router = useRouter();
  useRefreshOnFocus();
  const streak = useStreak();
  const { data: rewards } = useRewards();
  return (
    <StreakView
      state={toViewState(streak)}
      gift={rewards ? openGift(rewards, 'streak') : null}
      onRetry={() => void streak.refetch()}
      onBack={() => (router.canGoBack() ? router.back() : router.replace(rewardRoutes.home))}
    />
  );
}

const styles = StyleSheet.create({
  lead: { alignItems: 'center', gap: space(2), paddingVertical: space(4) },
  week: { gap: space(3) },
  rules: { gap: space(2) },
});
