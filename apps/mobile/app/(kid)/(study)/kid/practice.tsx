import { useRouter } from 'expo-router';
import { learnRoutes } from '@/features/learn';
import { PracticeScreen } from '@/features/practice';

export default function PracticeRoute() {
  const router = useRouter();
  return <PracticeScreen onOpenLesson={(id) => router.push(learnRoutes.lesson(id))} />;
}
