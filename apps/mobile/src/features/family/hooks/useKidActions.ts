// Changes to the family as TanStack mutations. Screens call these; none touches Supabase.
import type { CreateKidRequest, SchoolYear } from '@ig-skool/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deviceTime } from '@/lib/deviceTime';
import { familyKeys } from '../api/keys';
import { createKid, deleteKid, requestDeviceCode, signOutKidDevice, updateKid } from '../api/kids';
import { toIssuedCode, type IssuedCode } from '../model/deviceCode';

function useRefreshKids() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: familyKeys.kids() });
}

export function useCreateKid() {
  const refresh = useRefreshKids();
  return useMutation({
    mutationFn: (body: CreateKidRequest) => createKid(body),
    onSuccess: refresh,
  });
}

/** A new first name and school year; a new year changes which lessons count (adr 0033). */
export function useUpdateKid(kidId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: { firstName: string; schoolYear: SchoolYear }) =>
      updateKid({ kid_id: kidId, first_name: values.firstName, school_year: values.schoolYear }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: familyKeys.kid(kidId) });
      await queryClient.invalidateQueries({ queryKey: familyKeys.kids() });
    },
  });
}

/** Signs the child's device out (a lost or shared device); the child needs a new code. */
export function useSignOutKidDevice(kidId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => signOutKidDevice(kidId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: familyKeys.device(kidId) }),
  });
}

export function useRemoveKid(kidId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => deleteKid(kidId),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: familyKeys.kid(kidId) });
      await queryClient.invalidateQueries({ queryKey: familyKeys.kids() });
    },
  });
}

/** Makes a code and puts it on show for useKidCode. */
export function useDeviceCode(kidId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (): Promise<IssuedCode> => {
      const answer = await requestDeviceCode(kidId);
      return toIssuedCode(answer, deviceTime());
    },
    onSuccess: (issued) => queryClient.setQueryData(familyKeys.code(kidId), issued),
  });
}
