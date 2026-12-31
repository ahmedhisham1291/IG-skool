// The kid's own exam reports. A report opens in the review screen of the assessments feature.
import { useRouter } from 'expo-router';
import { assessmentRoutes } from '@/features/assessments';
import { progressRoutes } from '../model/routes';
import { ReportsScreen } from './ReportsScreen';

export function KidReportsRoute() {
  const router = useRouter();
  return (
    <ReportsScreen
      onOpen={(attemptId) => router.push(assessmentRoutes.review(attemptId))}
      onBack={() => (router.canGoBack() ? router.back() : router.replace(progressRoutes.home))}
    />
  );
}
