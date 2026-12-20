// Reads of the family feature as TanStack queries.
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { fetchGuardianConsent } from '../api/consent';
import { familyKeys } from '../api/keys';
import { fetchKidDevice, fetchKidSchoolYear, fetchKids } from '../api/kids';
import {
  ATTEMPTS_PAGE,
  fetchAttempts,
  fetchComingSoon,
  fetchLessons,
  fetchPlacements,
  fetchUnitTests,
  fetchSections,
  fetchTimeSpent,
} from '../api/progress';

export function useKids() {
  return useQuery({ queryKey: familyKeys.kids(), queryFn: fetchKids });
}

/** The current guardian consent, read fresh each time a parent starts adding a child. */
export function useGuardianConsent() {
  return useQuery({
    queryKey: familyKeys.consent(),
    queryFn: fetchGuardianConsent,
    staleTime: 0,
    gcTime: 0,
  });
}

/** One kid's summary row from the list; `missing` once the list has loaded without them. */
export function useKid(kidId: string) {
  const kids = useKids();
  const kid = kids.data?.find((row) => row.kid_id === kidId);
  return { ...kids, kid, missing: kids.data !== undefined && kid === undefined };
}

export function useKidSchoolYear(kidId: string) {
  return useQuery({
    queryKey: familyKeys.schoolYear(kidId),
    queryFn: () => fetchKidSchoolYear(kidId),
  });
}

export function useKidSections(kidId: string) {
  return useQuery({ queryKey: familyKeys.sections(kidId), queryFn: () => fetchSections(kidId) });
}

export function useKidTimeSpent(kidId: string) {
  return useQuery({ queryKey: familyKeys.timeSpent(kidId), queryFn: () => fetchTimeSpent(kidId) });
}

export function useKidLessons(kidId: string) {
  return useQuery({ queryKey: familyKeys.lessons(kidId), queryFn: () => fetchLessons(kidId) });
}

/** The lessons shown as coming soon (docs/adr/0117); the same for every child. */
export function useComingSoon() {
  return useQuery({ queryKey: familyKeys.comingSoon(), queryFn: fetchComingSoon });
}

export function useKidPlacements(kidId: string) {
  return useQuery({
    queryKey: familyKeys.placements(kidId),
    queryFn: () => fetchPlacements(kidId),
  });
}

export function useKidUnitTests(kidId: string) {
  return useQuery({ queryKey: familyKeys.unitTests(kidId), queryFn: () => fetchUnitTests(kidId) });
}

export function useKidAttempts(kidId: string, enabled = true) {
  return useInfiniteQuery({
    queryKey: familyKeys.attempts(kidId),
    queryFn: ({ pageParam }) => fetchAttempts(kidId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) =>
      last.length < ATTEMPTS_PAGE ? undefined : last[last.length - 1]?.started_at,
    enabled,
  });
}

/** The child's signed-in device, if any. */
export function useKidDevice(kidId: string) {
  return useQuery({ queryKey: familyKeys.device(kidId), queryFn: () => fetchKidDevice(kidId) });
}
