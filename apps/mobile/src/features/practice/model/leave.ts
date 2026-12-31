import { router } from 'expo-router';
import { assessmentRoutes } from '@/features/assessments';

/** Out of a round: back to where it was opened, or to the home. */
export function leave() {
  if (router.canGoBack()) router.back();
  else router.replace(assessmentRoutes.home);
}
