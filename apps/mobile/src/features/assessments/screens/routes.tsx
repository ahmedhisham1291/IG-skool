// Route entries: read and check the id in the address, then show the screen for it.
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useCurrentName } from '@/features/auth';
import { assessmentRoutes, idParam } from '../model/routes';
import { ExamScreen } from './ExamScreen';
import { QuizScreen } from './QuizScreen';
import { ResultsScreen } from './ResultsScreen';
import { ReviewScreen } from './ReviewScreen';

function useId(name: 'assessmentId' | 'attemptId'): string | null {
  const params = useLocalSearchParams<Record<string, string>>();
  return idParam(params[name]);
}

export function QuizRoute() {
  const id = useId('assessmentId');
  return id ? <QuizScreen key={id} assessmentId={id} /> : <Redirect href={assessmentRoutes.home} />;
}

export function ExamRoute() {
  const id = useId('assessmentId');
  return id ? <ExamScreen key={id} assessmentId={id} /> : <Redirect href={assessmentRoutes.home} />;
}

export function ResultsRoute() {
  const id = useId('attemptId');
  return id ? <ResultsScreen key={id} attemptId={id} /> : <Redirect href={assessmentRoutes.home} />;
}

export function ReviewRoute() {
  const id = useId('attemptId');
  const name = useCurrentName();
  return id ? (
    <ReviewScreen key={id} attemptId={id} canTryAgain student={name ?? undefined} />
  ) : (
    <Redirect href={assessmentRoutes.home} />
  );
}
