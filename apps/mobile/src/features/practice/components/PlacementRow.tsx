// "Find your starting point": on the home while a kid is new, and always on the progress tab.
import type { PlacementChapterRow } from '@ig-skool/shared';
import { useRouter } from 'expo-router';
import { strings } from '@/strings';
import { Row, TourTarget } from '@/ui';
import { Compass } from '@/ui/icons';
import { usePlacement } from '../hooks/usePlacement';
import { placementState } from '../model/placement';
import { practiceRoutes } from '../model/routes';

const words = strings.placement;

export interface PlacementRowProps {
  newOnly?: boolean;
  available?: boolean;
}

export function PlacementRowView({
  rows,
  onOpen,
}: {
  rows: readonly PlacementChapterRow[];
  onOpen: () => void;
}) {
  const state = placementState(rows);
  const line =
    state.status === 'none'
      ? words.offer
      : state.status === 'open'
        ? words.goOn(state.answered, state.total)
        : words.seeResult;
  return (
    <TourTarget id="learn.placement">
      <Row
        icon={Compass}
        title={words.title}
        subtitle={line}
        onPress={onOpen}
        last
        testID="placement-row"
      />
    </TourTarget>
  );
}

/**
 * With `newOnly`, the line goes once the test is finished. Without a book to test (`available`), only
 * a test begun or finished earlier is there to open.
 */
export function PlacementRow({ newOnly = false, available = true }: PlacementRowProps) {
  const router = useRouter();
  const { data } = usePlacement();
  if (!data || (newOnly && placementState(data).status === 'done')) return null;
  if (!available && data.length === 0) return null;
  return <PlacementRowView rows={data} onOpen={() => router.push(practiceRoutes.placement)} />;
}
