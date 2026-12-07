// The lessons and the classes the "Add a file" form offers.
import { useQuery } from '@tanstack/react-query';
import { useCurrentUserId } from '@/features/auth';
import { attachmentKeys } from '../api/keys';
import { fetchLessonGroups, fetchTargetClasses } from '../api/options';

export function useAttachOptions() {
  const me = useCurrentUserId() ?? '';
  const lessons = useQuery({ queryKey: attachmentKeys.lessons, queryFn: fetchLessonGroups });
  const classes = useQuery({
    queryKey: attachmentKeys.targets(me),
    queryFn: () => fetchTargetClasses(me),
    enabled: me !== '',
  });
  return { lessons, classes };
}
