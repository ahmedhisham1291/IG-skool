import { useRouter } from 'expo-router';
import { learnRoutes, placementBooks, useOutline } from '@/features/learn';
import { PlacementScreen } from '@/features/practice';

export default function PlacementRoute() {
  const router = useRouter();
  const outline = useOutline();
  return (
    <PlacementScreen
      books={outline.data ? placementBooks(outline.data) : null}
      onOpenChapter={(id) => router.push(learnRoutes.section(id))}
    />
  );
}
