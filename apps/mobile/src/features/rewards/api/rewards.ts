import { REWARDS_RPC, kidRewardsSchema, type KidRewards } from '@ig-skool/shared';
import { db, dbError, parseResult } from '@/lib/db';
import type { GiftDraft } from '../model/gift';

export async function fetchRewards(kidId: string): Promise<KidRewards> {
  const result = await db().rpc(REWARDS_RPC.read, { p_kid: kidId });
  return parseResult(kidRewardsSchema, result, 'kid rewards');
}

export async function saveGift(kidId: string, gift: GiftDraft): Promise<void> {
  const { error } = await db().rpc(REWARDS_RPC.setGift, {
    p_kid: kidId,
    p_title: gift.title,
    p_points: gift.points,
  });
  if (error) throw dbError(error, 'set gift');
}

export async function removeGift(kidId: string): Promise<void> {
  const { error } = await db().rpc(REWARDS_RPC.removeGift, { p_kid: kidId });
  if (error) throw dbError(error, 'remove gift');
}

export async function giveGift(kidId: string): Promise<void> {
  const { error } = await db().rpc(REWARDS_RPC.giveGift, { p_kid: kidId });
  if (error) throw dbError(error, 'give gift');
}
