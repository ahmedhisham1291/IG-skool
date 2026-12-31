import { REWARDS_RPC, kidRewardsSchema, type KidRewards } from '@ig-skool/shared';
import { db, dbError, parseResult } from '@/lib/db';
import type { GiftDraft, GiftGoal } from '../model/gift';

export async function fetchRewards(kidId: string): Promise<KidRewards> {
  const result = await db().rpc(REWARDS_RPC.read, { p_kid: kidId });
  return parseResult(kidRewardsSchema, result, 'kid rewards');
}

export async function saveGift(kidId: string, goal: GiftGoal, gift: GiftDraft): Promise<void> {
  const who = { p_kid: kidId, p_title: gift.title };
  const { error } =
    goal === 'points'
      ? await db().rpc(REWARDS_RPC.setGift, { ...who, p_points: gift.target })
      : await db().rpc(REWARDS_RPC.setStreakGift, { ...who, p_days: gift.target });
  if (error) throw dbError(error, 'set gift');
}

export async function removeGift(kidId: string, goal: GiftGoal): Promise<void> {
  const { error } = await db().rpc(REWARDS_RPC.removeGift, {
    p_kid: kidId,
    p_streak: goal === 'streak',
  });
  if (error) throw dbError(error, 'remove gift');
}

export async function giveGift(kidId: string, goal: GiftGoal): Promise<void> {
  const { error } = await db().rpc(REWARDS_RPC.giveGift, {
    p_kid: kidId,
    p_streak: goal === 'streak',
  });
  if (error) throw dbError(error, 'give gift');
}
