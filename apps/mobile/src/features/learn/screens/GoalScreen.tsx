// "This week" (docs/adr/0163): the week's lessons as an arc, the weeks in a row, and the goal to choose.
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { showError } from '@/lib/errors';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  Arc,
  ErrorState,
  Notice,
  Screen,
  Segmented,
  Skeleton,
  SkeletonGroup,
  Text,
  space,
  type ErrorWords,
} from '@/ui';
import { streakLine } from '../components/GoalCell';
import { useGoalState, useSaveGoal, useWeeklyGoal } from '../hooks/useGoal';
import { useOutline } from '../hooks/useLearn';
import { GOALS, type GoalState } from '../model/goal';
import { learnRoutes } from '../model/routes';

const words = strings.learn.goal;

export interface GoalViewProps {
  state: ViewState<GoalState>;
  error: ErrorWords | null;
  onGoal: (goal: number) => void;
  onRetry: () => void;
  onBack: () => void;
}

function Week({ state, onGoal }: { state: GoalState; onGoal: (goal: number) => void }) {
  const streak = streakLine(state);
  return (
    <>
      <View style={styles.week}>
        <Arc
          progress={state.done / state.goal}
          size={140}
          animate
          accessibilityLabel={words.arc}
          accessibilityValueText={words.done(state.done, state.goal)}
        >
          <Text variant="title" tabular>
            {words.count(state.done, state.goal)}
          </Text>
        </Arc>
        <Text variant="heading" align="center">
          {state.reached ? words.reached : words.done(state.done, state.goal)}
        </Text>
        {streak ? (
          <Text variant="body" tone="textMuted" align="center">
            {streak}
          </Text>
        ) : null}
      </View>
      <View style={styles.choice}>
        <Text variant="label">{words.choose}</Text>
        <Segmented
          options={GOALS.map((n) => ({ value: String(n), label: String(n) }))}
          value={String(state.goal)}
          onChange={(value) => onGoal(Number(value))}
          accessibilityLabel={words.choose}
        />
        <Text variant="caption" tone="textMuted">
          {words.hint}
        </Text>
      </View>
    </>
  );
}

export function GoalView({ state, error, onGoal, onRetry, onBack }: GoalViewProps) {
  return (
    <Screen title={words.title} onBack={onBack} testID="goal-screen">
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <View style={styles.week}>
            <Skeleton width={140} height={140} round />
          </View>
          <Skeleton height={44} />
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
      {state.status === 'ready' ? <Week state={state.data} onGoal={onGoal} /> : null}
      {error ? <Notice tone="danger" message={error} /> : null}
    </Screen>
  );
}

export function GoalScreen() {
  const router = useRouter();
  const outline = useOutline();
  const goal = useWeeklyGoal();
  const week = useGoalState(outline.data);
  const save = useSaveGoal();
  return (
    <GoalView
      state={toViewState({
        data: week ?? undefined,
        error: outline.error ?? goal.error,
        isFetching: outline.isFetching || goal.isFetching,
      })}
      error={save.error ? showError(save.error) : null}
      onGoal={(n) => save.mutate(n)}
      onRetry={() => {
        void outline.refetch();
        void goal.refetch();
      }}
      onBack={() => (router.canGoBack() ? router.back() : router.replace(learnRoutes.home))}
    />
  );
}

const styles = StyleSheet.create({
  week: { alignItems: 'center', gap: space(3), paddingVertical: space(4) },
  choice: { gap: space(2) },
});
