// Changes to the family as TanStack mutations. Screens call these; none touches Supabase.
import type { CreateKidRequest } from '@ig-skool/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { familyKeys } from '../api/keys';
import { createKid, deleteKid, requestDeviceCode, signOutKidDevice, updateKid } from '../api/kids';
import type { IssuedCode } from '../model/deviceCode';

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

export function useRenameKid(kidId: string) {
  const refresh = useRefreshKids();
  return useMutation({
    mutationFn: (firstName: string) => updateKid({ kid_id: kidId, first_name: firstName }),
    onSuccess: refresh,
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

export function useDeviceCode(kidId: string) {
  return useMutation({
    mutationFn: async (): Promise<IssuedCode> => {
      const answer = await requestDeviceCode(kidId);
      return { code: answer.code, expiresAt: answer.expires_at, issuedAt: Date.now() };
    },
  });
}
