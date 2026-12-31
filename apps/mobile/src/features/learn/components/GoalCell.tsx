// This week's goal on the kid's home (docs/adr/0163). It says what is done, never what was missed.
import { strings } from '@/strings';
import { Arc, StatCell } from '@/ui';
import type { GoalState } from '../model/goal';

const words = strings.learn.goal;

/** "3 weeks in a row", from the second week on. */
export function streakLine(state: GoalState): string | null {
  return state.streak >= 2 ? words.streak(state.streak) : null;
}

export function GoalCell({ state, onOpen }: { state: GoalState; onOpen: () => void }) {
  const line = state.reached ? words.reached : words.done(state.done, state.goal);
  return (
    <StatCell
      mark={<Arc progress={state.done / state.goal} size={26} accessibilityLabel={words.arc} />}
      value={words.count(state.done, state.goal)}
      label={words.cell}
      accessibilityLabel={[words.title, line, streakLine(state)].filter(Boolean).join('. ')}
      onPress={onOpen}
      testID="goal-cell"
    />
  );
}
