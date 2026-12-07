import { router } from 'expo-router';
import { assessmentRoutes } from '../model/routes';

/** Back to where the player was opened from (the lesson), or to Learn. */
export function leave() {
  if (router.canGoBack()) router.back();
  else router.replace(assessmentRoutes.home);
}
