// Points and the parent's gift (docs/adr/0171): the answer of kid_rewards() and the limits of
// set_gift() in SQL.
import { z } from 'zod';

export const REWARDS_RPC = {
  read: 'kid_rewards',
  setGift: 'set_gift',
  removeGift: 'remove_gift',
  giveGift: 'give_gift',
} as const;

/** Same limits as the checks of the `gifts` table. */
export const GIFT_TITLE_MAX = 60;
export const GIFT_POINTS_MIN = 50;
export const GIFT_POINTS_MAX = 20_000;

export const kidRewardsSchema = z.object({
  /** Earned and not yet spent on a given gift. */
  points: z.number().int(),
  gift: z
    .object({ title: z.string(), points: z.number().int(), reached_at: z.string().nullable() })
    .nullable(),
  given: z.array(
    z.object({
      id: z.uuid(),
      title: z.string(),
      points: z.number().int(),
      given_at: z.string(),
    }),
  ),
});
export type KidRewards = z.infer<typeof kidRewardsSchema>;

/**
 * What a daily streak pays when it reaches a number of days (docs/adr/0179): the numbers of
 * points_for_streak() in SQL.
 */
export const STREAK_REWARDS = [
  { days: 3, points: 20 },
  { days: 7, points: 50 },
  { days: 14, points: 100 },
  { days: 30, points: 250 },
  { days: 60, points: 500 },
  { days: 100, points: 1000 },
] as const;
export type StreakDays = (typeof STREAK_REWARDS)[number]['days'];
