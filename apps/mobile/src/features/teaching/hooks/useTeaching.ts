// Server state of the teacher's screens.
import { useQuery } from '@tanstack/react-query';
import { useCurrentUserId } from '@/features/auth';
import { teachingKeys } from '../api/keys';
import { fetchClassDetail, fetchClassList, fetchKidProfile } from '../api/teaching';

export function useClassList() {
  const me = useCurrentUserId() ?? '';
  return useQuery({
    queryKey: teachingKeys.classes(me),
    queryFn: () => fetchClassList(me),
    enabled: me !== '',
  });
}

export function useClassDetail(classId: string) {
  const me = useCurrentUserId() ?? '';
  return useQuery({
    queryKey: teachingKeys.class(me, classId),
    queryFn: () => fetchClassDetail(classId),
    enabled: me !== '' && classId !== '',
  });
}

export function useKidProfile(kidId: string) {
  const me = useCurrentUserId() ?? '';
  return useQuery({
    queryKey: teachingKeys.kid(me, kidId),
    queryFn: () => fetchKidProfile(kidId),
    enabled: me !== '' && kidId !== '',
  });
}
