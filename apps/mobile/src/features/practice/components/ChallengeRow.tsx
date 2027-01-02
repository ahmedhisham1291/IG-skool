// The daily challenge as a line of the kid's home. With too few finished lessons there is no line.
import type { ChallengeState } from '@ig-skool/shared';
import { useRouter } from 'expo-router';
import { strings } from '@/strings';
import { Row, TourTarget } from '@/ui';
import { CircleCheck, Hourglass } from '@/ui/icons';
import { useChallenge } from '../hooks/useChallenge';
import { practiceRoutes } from '../model/routes';

const words = strings.challenge;

export function ChallengeRowView({ state, onOpen }: { state: ChallengeState; onOpen: () => void }) {
  const { total, answered, right } = state;
  if (total === 0) return null;
  const done = answered === total;
  const line = done
    ? words.doneToday(right, total)
    : answered > 0
      ? words.goOn(answered, total)
      : words.offer;
  return (
    <TourTarget id="learn.challenge">
      <Row
        icon={done ? CircleCheck : Hourglass}
        title={words.title}
        subtitle={line}
        onPress={onOpen}
        last
        testID="challenge-row"
      />
    </TourTarget>
  );
}

export function ChallengeRow() {
  const router = useRouter();
  const { data } = useChallenge();
  if (!data) return null;
  return <ChallengeRowView state={data} onOpen={() => router.push(practiceRoutes.challenge)} />;
}
