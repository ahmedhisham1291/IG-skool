// The review of one attempt, opened from a kid's page. The review itself is the kid's own screen
// (features/assessments); the server lets a teacher read it only for kids in their classes.
import { Redirect, useLocalSearchParams } from 'expo-router';
import { ReviewScreen } from '@/features/assessments';
import { idParam } from '@/lib/routeParams';
import { teachingRoutes } from '../model/routes';

export function TeacherReviewRoute() {
  const params = useLocalSearchParams<{ attemptId: string }>();
  const id = idParam(params.attemptId);
  return id ? <ReviewScreen key={id} attemptId={id} /> : <Redirect href={teachingRoutes.home} />;
}
