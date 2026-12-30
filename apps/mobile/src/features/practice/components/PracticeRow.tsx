// The line on the kid's home that opens a round. Without a mistake, or before the count is known,
// there is no line: it is an offer, never a reproach.
import { useRouter } from 'expo-router';
import { RotateCcw } from '@/ui/icons';
import { strings } from '@/strings';
import { Row } from '@/ui';
import { useMistakes } from '../hooks/usePractice';
import { practiceRoutes } from '../model/routes';

export function PracticeRowView({ count, onOpen }: { count: number; onOpen: () => void }) {
  if (count === 0) return null;
  const words = strings.practice;
  return (
    <Row
      icon={RotateCcw}
      title={words.title}
      subtitle={words.waiting(count)}
      onPress={onOpen}
      last
      testID="practice-row"
    />
  );
}

export function PracticeRow() {
  const router = useRouter();
  const mistakes = useMistakes();
  const count = (mistakes.data ?? []).reduce((sum, row) => sum + row.mistakes, 0);
  return <PracticeRowView count={count} onOpen={() => router.push(practiceRoutes.round)} />;
}
