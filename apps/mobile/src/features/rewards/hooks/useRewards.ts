import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCurrentUserId } from '@/features/auth';
import { rewardKeys } from '../api/keys';
import { fetchRewards, giveGift, removeGift, saveGift } from '../api/rewards';
import type { GiftDraft } from '../model/gift';

/** The points and the gift of the signed-in kid, or of `kid` for a parent. */
export function useRewards(kid?: string) {
  const me = useCurrentUserId();
  const kidId = kid ?? me ?? '';
  return useQuery({
    queryKey: rewardKeys.points(kidId),
    queryFn: () => fetchRewards(kidId),
    enabled: kidId !== '',
  });
}

export type GiftChange = { do: 'save'; gift: GiftDraft } | { do: 'remove' } | { do: 'give' };

export function useChangeGift(kidId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (change: GiftChange) => {
      if (change.do === 'save') return saveGift(kidId, change.gift);
      return change.do === 'give' ? giveGift(kidId) : removeGift(kidId);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: rewardKeys.points(kidId) }),
  });
}
