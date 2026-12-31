import { useRouter } from 'expo-router';
import { booksToLearn, learnRoutes, useOutline } from '@/features/learn';
import { PlacementScreen } from '@/features/practice';

export default function PlacementRoute() {
  const router = useRouter();
  const outline = useOutline();
  return (
    <PlacementScreen
      books={outline.data ? booksToLearn(outline.data) : []}
      onOpenChapter={(id) => router.push(learnRoutes.section(id))}
    />
  );
}
