// Whether a quiz or exam draws new questions on each try (docs/adr/0115, D-25). One list for the
// whole app, cached like the outline. While it loads, after it failed, or when the assessment is
// not in it, the answer is false: the sentence is left out, never an error.
import { useQuery } from '@tanstack/react-query';
import { fetchFreshQuestions } from '../api/freshQuestions';
import { assessmentKeys } from '../api/keys';

export function useFreshQuestions(assessmentId: string | null | undefined): boolean {
  const list = useQuery({
    queryKey: assessmentKeys.freshQuestions(),
    queryFn: fetchFreshQuestions,
    enabled: Boolean(assessmentId),
    select: (ids: string[]) => (assessmentId ? ids.includes(assessmentId) : false),
  });
  return list.data === true;
}
