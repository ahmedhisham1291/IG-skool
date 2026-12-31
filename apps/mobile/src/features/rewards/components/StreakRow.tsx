// The daily streak as one line: on the kid's home and on the child's page of a parent.
import { useRouter } from 'expo-router';
import { strings } from '@/strings';
import { Row } from '@/ui';
import { Flame } from '@/ui/icons';
import { useStreak } from '../hooks/useStreak';
import { rewardRoutes } from '../model/routes';
import type { StreakState } from '../model/streak';

const words = strings.rewards.streak;

export function StreakRowView({ state, onOpen }: { state: StreakState; onOpen?: () => void }) {
  const today = state.studiedToday ? words.doneToday : words.howToday;
  return (
    <Row
      icon={Flame}
      title={state.days > 0 ? words.days(state.days) : words.start}
      subtitle={today}
      onPress={onOpen}
      last
      testID="streak-row"
    />
  );
}

/** The kid's own line. It waits for the days, so it never shows a wrong nought. */
export function StreakRow() {
  const router = useRouter();
  const { data } = useStreak();
  if (!data) return null;
  return <StreakRowView state={data} onOpen={() => router.push(rewardRoutes.streak)} />;
}

/** For a parent: the streak of a child, once there is one. */
export function KidStreakRow({ kidId }: { kidId: string }) {
  const { data } = useStreak(kidId);
  if (!data || data.days === 0) return null;
  return (
    <Row
      icon={Flame}
      title={words.days(data.days)}
      subtitle={data.studiedToday ? words.kidToday : words.kidNotToday}
      last
      testID="kid-streak"
    />
  );
}
