import { useRouter } from 'expo-router';
import { learnRoutes } from '@/features/learn';
import { ChallengeScreen } from '@/features/practice';

export default function ChallengeRoute() {
  const router = useRouter();
  return <ChallengeScreen onOpenLesson={(id) => router.push(learnRoutes.lesson(id))} />;
}
