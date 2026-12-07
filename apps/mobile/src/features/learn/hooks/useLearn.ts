// Server state of the learn screens: the outline and one lesson, both under the kid's id.
import { useQuery } from '@tanstack/react-query';
import { useCurrentUserId } from '@/features/auth';
import { learnKeys } from '../api/keys';
import { fetchLesson } from '../api/lesson';
import { fetchOutline } from '../api/outline';

export function useOutline() {
  const kidId = useCurrentUserId() ?? '';
  return useQuery({
    queryKey: learnKeys.outline(kidId),
    queryFn: () => fetchOutline(kidId),
    enabled: kidId !== '',
  });
}

export function useLesson(lessonId: string) {
  const kidId = useCurrentUserId() ?? '';
  return useQuery({
    queryKey: learnKeys.lesson(kidId, lessonId),
    queryFn: () => fetchLesson(kidId, lessonId),
    enabled: kidId !== '' && lessonId !== '',
  });
}
