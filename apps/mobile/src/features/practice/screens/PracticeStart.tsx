// The first page of "Master My Mistakes" (docs/adr/0195): what it is, then every mistake at once or the
// chapters to choose from.
import { isAppError, type ChapterMistakesRow } from '@ig-skool/shared';
import { PlayerError, PlayerHeader, PlayerLoading } from '@/features/assessments';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';
import { EmptyState, HighlightCard, Screen, Text } from '@/ui';
import { CircleCheck, RotateCcw } from '@/ui/icons';
import { MistakeChapters } from '../components/MistakeChapters';
import { useMistakeChapters } from '../hooks/usePractice';
import { countMistakes } from '../model/chapters';

const words = strings.practice;

export function PracticeEmptyView({ onClose }: { onClose: () => void }) {
  return (
    <Screen testID="practice-empty">
      <PlayerHeader title={words.title} onClose={onClose} />
      <EmptyState
        icon={CircleCheck}
        title={words.empty.title}
        body={words.empty.body}
        actionLabel={words.empty.back}
        onAction={onClose}
      />
    </Screen>
  );
}

export interface PracticeStartProps {
  /** A chapter, or null for the mistakes of every chapter. */
  onBegin: (sectionId: string | null) => void;
  onClose: () => void;
}

export function PracticeStartView({
  rows,
  onBegin,
  onClose,
}: PracticeStartProps & { rows: readonly ChapterMistakesRow[] }) {
  const { start } = words;
  return (
    <Screen testID="practice-start">
      <PlayerHeader title={words.title} onClose={onClose} />
      <Text variant="heading">{start.what}</Text>
      <Text variant="body">{start.intro}</Text>
      <Text variant="body" tone="textMuted">
        {start.calm}
      </Text>
      <HighlightCard
        icon={RotateCcw}
        tone="brass"
        title={start.all}
        subtitle={words.waiting(countMistakes(rows))}
        onPress={() => onBegin(null)}
        testID="practice-all"
      />
      <Text variant="heading">{start.choose}</Text>
      <MistakeChapters rows={rows} onOpen={onBegin} />
    </Screen>
  );
}

export function PracticeStart(props: PracticeStartProps) {
  const chapters = useMistakeChapters();
  if (chapters.error && !chapters.data) {
    return (
      <PlayerError
        title={words.title}
        onClose={props.onClose}
        message={showError(chapters.error)}
        offline={isAppError(chapters.error) && chapters.error.code === 'network'}
        onRetry={() => void chapters.refetch()}
        retrying={chapters.isFetching}
      />
    );
  }
  if (!chapters.data) return <PlayerLoading title={words.title} onClose={props.onClose} />;
  if (chapters.data.length === 0) return <PracticeEmptyView onClose={props.onClose} />;
  return <PracticeStartView rows={chapters.data} {...props} />;
}
