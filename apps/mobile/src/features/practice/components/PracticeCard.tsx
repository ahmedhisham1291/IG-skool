// The highlighted card on the kid's home that opens a round (docs/adr/0168). Without a mistake, or
// before the count is known, there is no card: it is an offer, never a reproach.
import { useRouter } from 'expo-router';
import { strings } from '@/strings';
import { HighlightCard, TourTarget } from '@/ui';
import { RotateCcw } from '@/ui/icons';
import { useMistakes } from '../hooks/usePractice';
import { practiceRoutes } from '../model/routes';

export function PracticeCardView({ count, onOpen }: { count: number; onOpen: () => void }) {
  if (count === 0) return null;
  const words = strings.practice;
  return (
    <TourTarget id="learn.mistakes">
      <HighlightCard
        icon={RotateCcw}
        tone="brass"
        title={words.title}
        subtitle={words.waiting(count)}
        onPress={onOpen}
        testID="practice-card"
      />
    </TourTarget>
  );
}

export function PracticeCard() {
  const router = useRouter();
  const mistakes = useMistakes();
  const count = (mistakes.data ?? []).reduce((sum, row) => sum + row.mistakes, 0);
  return <PracticeCardView count={count} onOpen={() => router.push(practiceRoutes.round)} />;
}
